"""
แยกสิทธิ์ เครื่องตัวเอง (desktop) vs เครื่องอื่นใน LAN (มือถือที่สแกน QR)
- เครื่องตัวเอง: เรียกได้ทุก endpoint
- LAN: เรียกได้เฉพาะ endpoint ที่หน้ามือถือใช้ และต้องมี token ของ job นั้น
"""
import hashlib
import hmac
import ipaddress
import re
import secrets

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from .config import get_config, set_config

SECRET_KEY = "mobile_token_secret"   # ไม่อยู่ใน ConfigKey จึงแก้ผ่าน /config ไม่ได้
TOKEN_HEADER = "X-Job-Token"

# (method, path regex) ที่ LAN เรียกได้ — นอกเหนือจากนี้ใต้ /api ตอบ 403
REMOTE_ALLOWED = [
    ("GET",  re.compile(r"/api/v1/config/shop/info")),
    ("GET",  re.compile(r"/api/v1/job-orders/\d+")),
    ("POST", re.compile(r"/api/v1/photos/upload")),
]


def _loopback(host: str) -> bool:
    try:
        ip = ipaddress.ip_address(host)
        # ::ffff:127.0.0.1 — Python 3.12 ไม่นับเป็น loopback เอง
        return (getattr(ip, "ipv4_mapped", None) or ip).is_loopback
    except ValueError:
        return host == "localhost"


def is_local(request: Request) -> bool:
    """XFF ใช้ลดสิทธิ์เท่านั้น (Vite proxy ส่งต่อ IP มือถือมา) ไม่เคยใช้เพิ่มสิทธิ์"""
    if not request.client or not _loopback(request.client.host):
        return False
    xff = request.headers.get("x-forwarded-for")
    return not xff or all(_loopback(h.strip()) for h in xff.split(","))


def _secret(db: Session) -> bytes:
    s = get_config(db, SECRET_KEY)
    if not s:
        s = secrets.token_hex(32)
        set_config(db, SECRET_KEY, s)
    return s.encode()


def job_token(db: Session, job_id: int) -> str:
    # shortcut: token ไม่หมดอายุ — ถ้าต้องยกเลิก ให้ลบ mobile_token_secret ใน app_config
    return hmac.new(_secret(db), str(job_id).encode(), hashlib.sha256).hexdigest()[:32]


def require_job_access(request: Request, db: Session, job_id: int) -> None:
    if is_local(request):
        return
    token = request.headers.get(TOKEN_HEADER, "")
    # เทียบเป็น bytes — str ที่มีอักขระนอก ASCII ทำให้ compare_digest โยน TypeError (500)
    if not hmac.compare_digest(token.encode(), job_token(db, job_id).encode()):
        raise HTTPException(status_code=403, detail="ลิงก์อัปโหลดไม่ถูกต้อง — สแกน QR ใหม่")


async def lan_guard(request: Request, call_next):
    path = request.url.path
    if path.startswith(("/api/", "/docs", "/redoc", "/openapi")):
        if not is_local(request) and not any(
            request.method == m and rx.fullmatch(path) for m, rx in REMOTE_ALLOWED
        ):
            return JSONResponse({"detail": "อนุญาตเฉพาะเครื่องที่ติดตั้งโปรแกรม"}, status_code=403)
    return await call_next(request)
