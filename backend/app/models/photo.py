import enum
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class PhotoType(str, enum.Enum):
    BEFORE_REPAIR       = "before_repair"       # รูปรถก่อนซ่อม
    DAMAGE_SPOT         = "damage_spot"         # รูปแผลรถ ตามเคลม
    ADDITIONAL_CLAIM    = "additional_claim"    # รูปรายการเพิ่มเติม
    DURING_REPAIR       = "during_repair"       # รูประหว่างซ่อม
    AFTER_REPAIR        = "after_repair"        # รูปหลังซ่อม รูปรถเสร็จ


class Photo(Base):
    __tablename__ = "photos"

    id              = Column(Integer, primary_key=True, index=True)
    job_order_id    = Column(Integer, ForeignKey("job_orders.id"), nullable=False)
    photo_type      = Column(Enum(PhotoType), nullable=False)
    file_name       = Column(String(255), nullable=False)
    file_path       = Column(Text, nullable=False)      # relative path จาก photo_base_dir
    file_size       = Column(Integer, nullable=True)    # bytes
    caption         = Column(Text, nullable=True)       # คำอธิบายจุดเสียหาย
    damage_location = Column(String(200), nullable=True)# ตำแหน่งบนรถ เช่น "บังโคลนหน้าซ้าย"
    sort_order      = Column(Integer, default=0)
    taken_at        = Column(DateTime(timezone=True), server_default=func.now())
    uploaded_by     = Column(String(50), nullable=True) # "desktop" or "mobile"

    # Relationships
    job_order       = relationship("JobOrder", back_populates="photos")
