import enum
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float, Enum, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class JobStatus(str, enum.Enum):
    WAITING_INSPECT  = "waiting_inspect"   # รอตรวจสภาพ
    WAITING_PARTS    = "waiting_parts"     # รอชิ้นส่วน/อะไหล่
    IN_PROGRESS      = "in_progress"       # กำลังซ่อม
    WAITING_PICKUP   = "waiting_pickup"    # ซ่อมเสร็จ รอลูกค้ารับ
    COMPLETED        = "completed"         # เสร็จสิ้น ลูกค้ารับรถแล้ว
    CANCELLED        = "cancelled"         # ยกเลิก


class JobOrder(Base):
    __tablename__ = "job_orders"

    id                  = Column(Integer, primary_key=True, index=True)
    job_no              = Column(String(20), unique=True, nullable=False, index=True)  # เช่น JO-2024-0001
    vehicle_id          = Column(Integer, ForeignKey("vehicles.id"), nullable=False)
    technician_id       = Column(Integer, ForeignKey("technicians.id"), nullable=True)
    status              = Column(Enum(JobStatus), default=JobStatus.WAITING_INSPECT, nullable=False)

    # ข้อมูลรับรถ
    date_in             = Column(DateTime(timezone=True), nullable=True)   # วันที่รถเข้าซ่อม
    date_promised       = Column(Date, nullable=True)                      # วันนัดรับรถ
    date_out            = Column(DateTime(timezone=True), nullable=True)   # วันรับรถออก
    mileage_in          = Column(Integer, nullable=True)                   # เลขไมล์ตอนรับ
    fuel_level          = Column(String(10), nullable=True)                # ระดับน้ำมัน F/3/4/1/2/E

    # ข้อมูลประกัน
    insurance_company   = Column(String(150), nullable=True)               # บริษัทประกัน
    claim_no            = Column(String(100), nullable=True)               # เลขที่เคลม
    policy_no           = Column(String(100), nullable=True)               # เลขกรมธรรม์
    deductible          = Column(Float, default=0.0)                       # เงินไข้

    # ยอดเงิน
    labor_total         = Column(Float, default=0.0)                       # รวมค่าแรง
    parts_total         = Column(Float, default=0.0)                       # รวมค่าอะไหล่
    other_total         = Column(Float, default=0.0)                       # ค่าใช้จ่ายอื่น
    discount            = Column(Float, default=0.0)                       # ส่วนลด
    vat_rate            = Column(Float, default=7.0)                       # VAT %
    grand_total         = Column(Float, default=0.0)                       # ยอดสุทธิ

    # รายการตรวจสภาพ (JSON string)
    intake_checklist    = Column(Text, nullable=True)                      # checklist ใบรับรถ JSON

    # หมายเหตุ
    note                = Column(Text, nullable=True)
    internal_note       = Column(Text, nullable=True)

    created_at          = Column(DateTime(timezone=True), server_default=func.now())
    updated_at          = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    vehicle             = relationship("Vehicle", back_populates="job_orders")
    technician          = relationship("Technician", back_populates="job_orders")
    documents           = relationship("Document", back_populates="job_order", cascade="all, delete-orphan")
    photos              = relationship("Photo", back_populates="job_order", cascade="all, delete-orphan")
    parts_requisitions  = relationship("PartsRequisition", back_populates="job_order", cascade="all, delete-orphan")
    labor_items         = relationship("LaborItem", back_populates="job_order", cascade="all, delete-orphan")
