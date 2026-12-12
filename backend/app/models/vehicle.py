from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class Vehicle(Base):
    __tablename__ = "vehicles"

    id              = Column(Integer, primary_key=True, index=True)
    customer_id     = Column(Integer, ForeignKey("customers.id"), nullable=False)
    license_plate   = Column(String(20), nullable=False, index=True)  # ทะเบียนรถ
    brand           = Column(String(100), nullable=True)              # ยี่ห้อ
    model           = Column(String(100), nullable=True)              # รุ่น
    sub_model       = Column(String(100), nullable=True)              # รุ่นย่อย
    year            = Column(Integer, nullable=True)                  # ปีรถ
    color           = Column(String(50), nullable=True)               # สี
    chassis_no      = Column(String(50), nullable=True)               # เลขตัวถัง
    engine_no       = Column(String(50), nullable=True)               # เลขเครื่อง
    province_reg    = Column(String(100), nullable=True)              # จังหวัดที่จดทะเบียน
    note            = Column(Text, nullable=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    customer        = relationship("Customer", back_populates="vehicles")
    job_orders      = relationship("JobOrder", back_populates="vehicle")
