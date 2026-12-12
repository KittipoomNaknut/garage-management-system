from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class LaborItem(Base):
    """รายการค่าแรง"""
    __tablename__ = "labor_items"

    id                  = Column(Integer, primary_key=True, index=True)
    job_order_id        = Column(Integer, ForeignKey("job_orders.id"), nullable=False)
    description         = Column(String(255), nullable=False)   # รายการ เช่น กันชนหน้า
    list_price          = Column(Float, default=0.0)            # ราคาตั้ง
    garage_price        = Column(Float, default=0.0)            # ราคาอู่เสนอ
    insurance_price     = Column(Float, default=0.0)            # ราคาประกันจ่าย
    discount_pct        = Column(Float, default=0.0)            # ส่วนลด %
    damage_level        = Column(String(20), nullable=True)     # หนัก/กลาง/เบา/เปลี่ยน
    side                = Column(String(10), nullable=True)     # L/R/None
    sort_order          = Column(Integer, default=0)
    note                = Column(Text, nullable=True)
    created_at          = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    job_order           = relationship("JobOrder", back_populates="labor_items")
