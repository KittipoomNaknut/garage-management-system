from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from ..database import Base


class AppConfig(Base):
    """เก็บการตั้งค่าระบบ เช่น photo folder path"""
    __tablename__ = "app_config"

    id          = Column(Integer, primary_key=True, index=True)
    key         = Column(String(100), unique=True, nullable=False)
    value       = Column(Text, nullable=True)
    description = Column(String(255), nullable=True)
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


# Config Keys ที่ใช้ในระบบ
class ConfigKey:
    PHOTO_BASE_DIR      = "photo_base_dir"       # path โฟลเดอร์รูปภาพ
    SHOP_NAME           = "shop_name"            # ชื่อร้าน
    SHOP_ADDRESS        = "shop_address"         # ที่อยู่ร้าน
    SHOP_PHONE          = "shop_phone"           # เบอร์โทร
    SHOP_EMAIL          = "shop_email"           # อีเมล
    SHOP_TAX_ID         = "shop_tax_id"          # เลขภาษี
    SHOP_LOGO_PATH      = "shop_logo_path"       # path โลโก้
    VAT_RATE            = "vat_rate"             # อัตรา VAT (default 7)
    JOB_NO_PREFIX              = "job_no_prefix"              # prefix เลขที่ job order
    WEB_PORT                   = "web_port"                   # port สำหรับ web interface
    INTAKE_CHECKLIST_TEMPLATE  = "intake_checklist_template"  # JSON template รายการตรวจสอบรับรถ
