import enum
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class PartStatus(str, enum.Enum):
    PENDING     = "pending"     # รอเบิก
    ORDERED     = "ordered"     # สั่งแล้ว
    RECEIVED    = "received"    # ได้รับแล้ว
    INSTALLED   = "installed"   # ติดตั้งแล้ว
    RETURNED    = "returned"    # คืนแล้ว


class PartsRequisition(Base):
    """ใบเบิกอะไหล่ (1 Job Order มีได้หลายใบ)"""
    __tablename__ = "parts_requisitions"

    id              = Column(Integer, primary_key=True, index=True)
    job_order_id    = Column(Integer, ForeignKey("job_orders.id"), nullable=False)
    req_no          = Column(String(30), nullable=True)     # เลขที่ใบเบิก
    supplier_name   = Column(String(150), nullable=True)    # ชื่อร้านอะไหล่
    req_date        = Column(DateTime(timezone=True), server_default=func.now())
    note            = Column(Text, nullable=True)
    total_amount    = Column(Float, default=0.0)

    # Relationships
    job_order       = relationship("JobOrder", back_populates="parts_requisitions")
    items           = relationship("PartsRequisitionItem", back_populates="requisition",
                                   cascade="all, delete-orphan")


class PartsRequisitionItem(Base):
    """รายการอะไหล่แต่ละชิ้น"""
    __tablename__ = "parts_requisition_items"

    id                  = Column(Integer, primary_key=True, index=True)
    requisition_id      = Column(Integer, ForeignKey("parts_requisitions.id"), nullable=False)
    part_no             = Column(String(100), nullable=True)    # Part Number
    part_name           = Column(String(255), nullable=False)   # ชื่ออะไหล่
    qty                 = Column(Integer, default=1)
    unit                = Column(String(30), nullable=True)     # ชิ้น/ชุด/อัน
    list_price          = Column(Float, default=0.0)            # ราคาตั้ง
    unit_price          = Column(Float, default=0.0)            # ราคาต้นทุน
    insurance_price     = Column(Float, default=0.0)            # ราคาที่ประกันจ่าย
    discount_pct        = Column(Float, default=0.0)            # ส่วนลด %
    damage_level        = Column(String(20), nullable=True)     # หนัก/กลาง/เบา/เปลี่ยน
    side                = Column(String(10), nullable=True)     # L/R/None
    status              = Column(Enum(PartStatus), default=PartStatus.PENDING)
    note                = Column(Text, nullable=True)

    # Relationships
    requisition         = relationship("PartsRequisition", back_populates="items")
