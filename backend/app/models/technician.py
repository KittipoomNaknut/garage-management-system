from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class Technician(Base):
    __tablename__ = "technicians"

    id          = Column(Integer, primary_key=True, index=True)
    code        = Column(String(20), unique=True, nullable=False)   # รหัสช่าง
    first_name  = Column(String(100), nullable=False)
    last_name   = Column(String(100), nullable=False)
    phone       = Column(String(20), nullable=True)
    specialty   = Column(String(200), nullable=True)                # ความชำนาญ
    is_active   = Column(Boolean, default=True)
    note        = Column(Text, nullable=True)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    job_orders  = relationship("JobOrder", back_populates="technician")
