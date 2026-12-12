from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class Customer(Base):
    __tablename__ = "customers"

    id              = Column(Integer, primary_key=True, index=True)
    first_name      = Column(String(100), nullable=False)
    last_name       = Column(String(100), nullable=False)
    id_card_no      = Column(String(13), unique=True, nullable=True)   # เลขบัตรประชาชน
    phone           = Column(String(20), nullable=True)
    phone_alt       = Column(String(20), nullable=True)
    email           = Column(String(150), nullable=True)
    address         = Column(Text, nullable=True)
    sub_district    = Column(String(100), nullable=True)               # แขวง/ตำบล
    district        = Column(String(100), nullable=True)               # เขต/อำเภอ
    province        = Column(String(100), nullable=True)
    postal_code     = Column(String(10), nullable=True)
    note            = Column(Text, nullable=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    vehicles        = relationship("Vehicle", back_populates="customer")
