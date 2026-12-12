"""
API regression tests สำหรับช่องโหว่/บั๊กที่แก้ใน REFACTOR_REPORT.md
รัน: cd backend && python -m pytest tests -q
"""
import os
import sys
import tempfile
from pathlib import Path

# ต้องตั้ง HOME ก่อน import app — DB และโฟลเดอร์รูปสร้างใต้ HOME ตอน import
_TMP = tempfile.mkdtemp()
os.environ["HOME"] = _TMP
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402



def _from(host):
    """ASGI wrapper ตั้ง IP ผู้เรียก — TestClient ของ starlette 0.38 กำหนดเองไม่ได้"""
    async def wrapped(scope, receive, send):
        if scope["type"] == "http":
            scope["client"] = (host, 50000)
        await app(scope, receive, send)
    return wrapped


client = TestClient(_from("127.0.0.1"))       # desktop บนเครื่องตัวเอง
client.__enter__()  # run lifespan: create tables + default config
phone = TestClient(_from("192.168.1.50"))     # มือถือใน LAN
API = "/api/v1"


def _job():
    c = client.post(f"{API}/customers/", json={"first_name": "A & B", "last_name": "<b>Test"}).json()
    v = client.post(f"{API}/vehicles/", json={"customer_id": c["id"], "license_plate": "kk-1"}).json()
    j = client.post(f"{API}/job-orders/", json={"vehicle_id": v["id"]}).json()
    return c, v, j


def test_no_former_client_data_in_defaults():
    info = client.get(f"{API}/config/shop/info").json()
    assert info["shop_name"] == "Auto Repair Service"
    assert info["shop_address"] == info["shop_phone"] == info["shop_email"] == ""


def test_cors_rejects_foreign_origin():
    r = client.get(f"{API}/customers/", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in r.headers


def test_job_no_sequence_and_vat_from_config():
    client.post(f"{API}/config/bulk", json=[{"key": "vat_rate", "value": "10"}])
    _, _, j1 = _job()
    _, _, j2 = _job()
    assert int(j2["job_no"][-4:]) == int(j1["job_no"][-4:]) + 1
    assert j2["vat_rate"] == 10
    client.post(f"{API}/config/bulk", json=[{"key": "vat_rate", "value": "7"}])


def test_grand_total_recalculated_on_discount():
    _, _, j = _job()
    client.post(f"{API}/labor/", json={"job_order_id": j["id"], "description": "x", "garage_price": 1000})
    client.post(f"{API}/parts/job/{j['id']}/items", json={"part_name": "p", "qty": 2, "unit_price": 50})
    r = client.put(f"{API}/job-orders/{j['id']}", json={"discount": 100}).json()
    # (1000 + 100 - 100) * 1.07
    assert r["labor_total"] == 1000 and r["parts_total"] == 100 and r["grand_total"] == 1070


def test_validation_rejects_bad_values():
    _, _, j = _job()
    assert client.post(f"{API}/labor/", json={"job_order_id": j["id"], "description": "x", "garage_price": -5}).status_code == 422
    assert client.post(f"{API}/parts/job/{j['id']}/items", json={"part_name": "p", "qty": 0}).status_code == 422
    assert client.put(f"{API}/job-orders/{j['id']}", json={"status": "bogus"}).status_code == 422
    assert client.put(f"{API}/config/job_no_prefix", json={"key": "job_no_prefix", "value": "../x"}).status_code == 400
    assert client.post(f"{API}/config/bulk", json=[{"key": "anything", "value": "1"}]).status_code == 400
    assert client.post(f"{API}/config/bulk", json=[{"key": "photo_base_dir", "value": "rel/path"}]).status_code == 400


def test_customer_with_vehicle_cannot_be_deleted():
    c, _, _ = _job()
    assert client.delete(f"{API}/customers/{c['id']}").status_code == 409


def test_pdf_handles_markup_characters():
    _, _, j = _job()
    for kind in ("receipt", "release"):
        r = client.get(f"{API}/pdf/{kind}/{j['id']}")
        assert r.status_code == 200 and r.content[:4] == b"%PDF"


def test_photo_upload_and_missing_file_hides_path():
    _, _, j = _job()
    r = client.post(f"{API}/photos/upload", data={"job_id": j["id"], "photo_type": "before_repair"},
                    files={"file": ("a.jpg", b"\xff\xd8data", "image/jpeg")})
    assert r.status_code == 200
    pid = r.json()["id"]
    assert client.get(f"{API}/photos/file/{pid}").content == b"\xff\xd8data"
    bad = client.post(f"{API}/photos/upload", data={"job_id": j["id"], "photo_type": "before_repair"},
                      files={"file": ("a.exe", b"x", "application/octet-stream")})
    assert bad.status_code == 400
    assert client.delete(f"{API}/photos/{pid}").status_code == 200


def test_lan_blocked_except_mobile_endpoints_with_token():
    c, _, j = _job()
    assert phone.get(f"{API}/customers/").status_code == 403
    assert phone.get(f"{API}/config/").status_code == 403
    assert phone.get("/openapi.json").status_code == 403
    assert phone.get(f"{API}/job-orders/{j['id']}/mobile-token").status_code == 403
    assert set(phone.get(f"{API}/config/shop/info").json()) == {"shop_name"}
    # ไม่มี token / token ผิด / token ของงานอื่น
    assert phone.get(f"{API}/job-orders/{j['id']}").status_code == 403
    assert phone.get(f"{API}/job-orders/{j['id']}", headers={"X-Job-Token": "ผิด".encode()}).status_code == 403
    _, _, other = _job()
    other_tok = client.get(f"{API}/job-orders/{other['id']}/mobile-token").json()["token"]
    assert phone.get(f"{API}/job-orders/{j['id']}", headers={"X-Job-Token": other_tok}).status_code == 403
    # token ถูก
    tok = {"X-Job-Token": client.get(f"{API}/job-orders/{j['id']}/mobile-token").json()["token"]}
    assert phone.get(f"{API}/job-orders/{j['id']}", headers=tok).status_code == 200
    r = phone.post(f"{API}/photos/upload", headers=tok, data={"job_id": j["id"], "photo_type": "damage_spot"},
                   files={"file": ("a.jpg", b"img", "image/jpeg")})
    assert r.status_code == 200
    # token ของงาน j ใช้อัปโหลดเข้างานอื่นไม่ได้
    r = phone.post(f"{API}/photos/upload", headers=tok, data={"job_id": other["id"], "photo_type": "damage_spot"},
                   files={"file": ("a.jpg", b"img", "image/jpeg")})
    assert r.status_code == 403


def test_proxied_lan_request_is_not_trusted():
    # Vite proxy: มาจาก 127.0.0.1 แต่ X-Forwarded-For เป็น IP มือถือ
    assert client.get(f"{API}/customers/", headers={"X-Forwarded-For": "192.168.1.50"}).status_code == 403
    assert client.get(f"{API}/customers/", headers={"X-Forwarded-For": "127.0.0.1"}).status_code == 200


def test_job_no_collision_retries(monkeypatch):
    from app.routers import job_orders
    _, v, j = _job()
    calls = iter([j["job_no"]])   # ครั้งแรกคืนเลขที่มีอยู่แล้ว ให้ชน
    real = job_orders.generate_job_no
    monkeypatch.setattr(job_orders, "generate_job_no", lambda db: next(calls, None) or real(db))
    r = client.post(f"{API}/job-orders/", json={"vehicle_id": v["id"]})
    assert r.status_code == 200 and r.json()["job_no"] != j["job_no"]
