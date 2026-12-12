import enum
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class DocType(str, enum.Enum):
    RECEIPT             = "receipt"             # ใบเสร็จ
    INTAKE_FORM         = "intake_form"         # ใบรับรถเข้า
    CLAIM_FORM          = "claim_form"          # ใบเคลมถ่ายลง
    PARTS_ORDER         = "parts_order"         # ใบเบิกอะไหล่
    RELEASE_FORM        = "release_form"        # ใบรับรถออก
    ID_CARD             = "id_card"             # บัตรประชาชน (บปปช)
    HOUSE_REGISTRATION  = "house_registration"  # ทะเบียนบ้าน (บคข)
    VEHICLE_REGISTRATION= "vehicle_registration"# ทะเบียนรถ
    DLT_DOCUMENT        = "dlt_document"        # กรมการขนส่งทางบก
    REPAIR_AUTHORIZATION= "repair_authorization"# หนังสือจัดซ่อม
    CONSENT_FORM        = "consent_form"        # ใบยินยอมข้อมูลส่วนบุคคล
    OTHER               = "other"               # อื่นๆ


class Document(Base):
    __tablename__ = "documents"

    id              = Column(Integer, primary_key=True, index=True)
    job_order_id    = Column(Integer, ForeignKey("job_orders.id"), nullable=False)
    doc_type        = Column(Enum(DocType), nullable=False)
    file_name       = Column(String(255), nullable=False)
    file_path       = Column(Text, nullable=False)     # relative path จาก photo_base_dir
    file_size       = Column(Integer, nullable=True)   # bytes
    mime_type       = Column(String(100), nullable=True)
    note            = Column(Text, nullable=True)
    uploaded_at     = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    job_order       = relationship("JobOrder", back_populates="documents")
