from pathlib import Path
from sqlalchemy.orm import Session
from .models.app_config import AppConfig, ConfigKey


def get_default_photo_dir() -> Path:
    base = Path.home() / "Pictures" / "AutoRepairService"
    base.mkdir(parents=True, exist_ok=True)
    return base


DEFAULT_CONFIG = {
    # ข้อมูลร้านว่างไว้ ให้ผู้ใช้กรอกเองในหน้าตั้งค่า
    ConfigKey.SHOP_NAME:        "Auto Repair Service",
    ConfigKey.SHOP_ADDRESS:     "",
    ConfigKey.SHOP_PHONE:       "",
    ConfigKey.SHOP_EMAIL:       "",
    ConfigKey.SHOP_TAX_ID:      "",
    ConfigKey.VAT_RATE:         "7",
    ConfigKey.JOB_NO_PREFIX:    "JO",
    ConfigKey.WEB_PORT:         "8000",
    ConfigKey.PHOTO_BASE_DIR:   str(get_default_photo_dir()),
}


def init_config(db: Session):
    """สร้าง default config ถ้ายังไม่มี"""
    for key, value in DEFAULT_CONFIG.items():
        existing = db.query(AppConfig).filter(AppConfig.key == key).first()
        if not existing:
            db.add(AppConfig(key=key, value=value))
    db.commit()


def get_config(db: Session, key: str, default: str = "") -> str:
    row = db.query(AppConfig).filter(AppConfig.key == key).first()
    return row.value if row else default


def set_config(db: Session, key: str, value: str, description: str = None):
    row = db.query(AppConfig).filter(AppConfig.key == key).first()
    if row:
        row.value = value
        if description:
            row.description = description
    else:
        db.add(AppConfig(key=key, value=value, description=description))
    db.commit()


def get_photo_base_dir(db: Session) -> Path:
    path_str = get_config(db, ConfigKey.PHOTO_BASE_DIR)
    path = Path(path_str) if path_str else get_default_photo_dir()
    path.mkdir(parents=True, exist_ok=True)
    return path


def get_job_photo_dir(db: Session, job_no: str) -> Path:
    """โฟลเดอร์รูปของแต่ละ Job Order เช่น /photos/JO-2024-0001/"""
    base = get_photo_base_dir(db)
    job_dir = base / job_no
    job_dir.mkdir(parents=True, exist_ok=True)
    return job_dir
