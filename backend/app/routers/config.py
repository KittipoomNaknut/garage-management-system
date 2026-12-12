import re
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.app_config import AppConfig, ConfigKey
from ..schemas import ConfigUpdate, ConfigOut
from ..config import get_config, set_config
from ..access import is_local

router = APIRouter(prefix="/config", tags=["config"])


@router.get("/", response_model=List[ConfigOut])
def list_config(db: Session = Depends(get_db)):
    return db.query(AppConfig).all()


@router.get("/{key}", response_model=ConfigOut)
def get_config_by_key(key: str, db: Session = Depends(get_db)):
    row = db.query(AppConfig).filter(AppConfig.key == key).first()
    if not row:
        raise HTTPException(status_code=404, detail=f"ไม่พบ config key: {key}")
    return row


ALLOWED_KEYS = {v for k, v in vars(ConfigKey).items() if not k.startswith("_")}


def _validate(key: str, value: str) -> None:
    """ตรวจค่าก่อนบันทึก — ใช้ทั้ง PUT และ bulk (เดิม bulk ข้ามการตรวจทั้งหมด)"""
    if key not in ALLOWED_KEYS:
        raise HTTPException(status_code=400, detail=f"ไม่รู้จัก config key: {key}")
    if key == ConfigKey.PHOTO_BASE_DIR and value:   # ว่าง = ใช้โฟลเดอร์ default
        p = Path(value)
        if not p.is_absolute():
            raise HTTPException(status_code=400, detail="Path ต้องเป็น absolute path")
        try:
            p.mkdir(parents=True, exist_ok=True)
        except OSError as e:
            raise HTTPException(status_code=400, detail=f"Path ไม่ถูกต้อง: {e}")
    elif key == ConfigKey.JOB_NO_PREFIX:
        # prefix กลายเป็นชื่อโฟลเดอร์รูป — ห้ามมี / หรือ .. ; job_no ยาวได้ 20 ตัว
        if not re.fullmatch(r"[A-Za-z0-9]{1,10}", value):
            raise HTTPException(status_code=400, detail="Prefix ใช้ได้เฉพาะ A-Z, 0-9 ไม่เกิน 10 ตัว")
    elif key == ConfigKey.VAT_RATE:
        try:
            ok = 0 <= float(value) <= 100
        except ValueError:
            ok = False
        if not ok:
            raise HTTPException(status_code=400, detail="VAT ต้องเป็นตัวเลข 0-100")


@router.put("/{key}")
def update_config(key: str, data: ConfigUpdate, db: Session = Depends(get_db)):
    _validate(key, data.value)
    set_config(db, key, data.value)
    return {"key": key, "value": data.value, "ok": True}


@router.post("/bulk")
def update_bulk_config(items: List[ConfigUpdate], db: Session = Depends(get_db)):
    for item in items:
        _validate(item.key, item.value)
    for item in items:
        set_config(db, item.key, item.value)
    return {"ok": True, "updated": len(items)}


@router.get("/shop/info")
def get_shop_info(request: Request, db: Session = Depends(get_db)):
    """ดึงข้อมูลร้านทั้งหมดในครั้งเดียว — มือถือได้แค่ชื่อร้าน (ไม่เปิดเผย path ในเครื่อง)"""
    if not is_local(request):
        return {ConfigKey.SHOP_NAME: get_config(db, ConfigKey.SHOP_NAME)}
    keys = [
        ConfigKey.SHOP_NAME, ConfigKey.SHOP_ADDRESS,
        ConfigKey.SHOP_PHONE, ConfigKey.SHOP_EMAIL,
        ConfigKey.SHOP_TAX_ID, ConfigKey.SHOP_LOGO_PATH,
        ConfigKey.VAT_RATE, ConfigKey.PHOTO_BASE_DIR,
        ConfigKey.WEB_PORT,
    ]
    return {k: get_config(db, k) for k in keys}
