from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc, or_, func
from typing import List
from datetime import datetime
from ..database import get_db
from ..models.job_order import JobOrder, JobStatus
from ..models.vehicle import Vehicle
from ..models.app_config import ConfigKey
from ..schemas import JobOrderCreate, JobOrderUpdate, JobOrderOut
from ..config import get_config
from ..access import job_token, require_job_access
from ..totals import DEFAULT_VAT_RATE, get_job_or_404, recalc_totals

MONEY_FIELDS = {"other_total", "discount", "vat_rate"}

router = APIRouter(prefix="/job-orders", tags=["job_orders"])


def generate_job_no(db: Session) -> str:
    """สร้างเลขที่ Job Order อัตโนมัติ เช่น JO-2024-0001"""
    prefix = get_config(db, ConfigKey.JOB_NO_PREFIX, "JO")
    head = f"{prefix}-{datetime.now().year}-"
    # ใช้เลขสูงสุด + 1 (ไม่ใช่ count) — count จะชนเลขเดิมถ้ามี job หายไปจากลำดับ
    last = db.query(func.max(JobOrder.job_no)).filter(JobOrder.job_no.startswith(head)).scalar()
    seq = int(last.rsplit("-", 1)[1]) + 1 if last else 1
    return f"{head}{seq:04d}"


@router.get("/", response_model=List[JobOrderOut])
def list_job_orders(
    skip: int = 0,
    limit: int = 100,
    status: str = "",
    search: str = "",
    vehicle_id: int = 0,
    db: Session = Depends(get_db)
):
    q = db.query(JobOrder).options(
        joinedload(JobOrder.vehicle).joinedload(Vehicle.customer)
    )
    if vehicle_id:
        q = q.filter(JobOrder.vehicle_id == vehicle_id)
    if status:
        q = q.filter(JobOrder.status == status)
    if search:
        plate_ids = db.query(Vehicle.id).filter(
            Vehicle.license_plate.ilike(f"%{search}%")
        ).scalar_subquery()
        q = q.filter(or_(
            JobOrder.job_no.ilike(f"%{search}%"),
            JobOrder.vehicle_id.in_(plate_ids),
        ))
    return q.order_by(desc(JobOrder.date_in)).offset(skip).limit(limit).all()


@router.get("/active", response_model=List[JobOrderOut])
def list_active_jobs(db: Session = Depends(get_db)):
    """รถที่ค้างอยู่ในอู่ — สำหรับ Dashboard"""
    active_statuses = [
        JobStatus.WAITING_INSPECT,
        JobStatus.WAITING_PARTS,
        JobStatus.IN_PROGRESS,
        JobStatus.WAITING_PICKUP,
    ]
    return (
        db.query(JobOrder)
        .options(joinedload(JobOrder.vehicle).joinedload(Vehicle.customer))
        .filter(JobOrder.status.in_(active_statuses))
        .order_by(desc(JobOrder.created_at))
        .all()
    )


@router.get("/{job_id}", response_model=JobOrderOut)
def get_job_order(job_id: int, request: Request, db: Session = Depends(get_db)):
    require_job_access(request, db, job_id)
    job = db.query(JobOrder).options(
        joinedload(JobOrder.vehicle),
        joinedload(JobOrder.photos),
        joinedload(JobOrder.documents),
    ).filter(JobOrder.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="ไม่พบ Job Order")
    return job


@router.get("/{job_id}/mobile-token")
def get_mobile_token(job_id: int, db: Session = Depends(get_db)):
    """token สำหรับ QR อัปโหลดรูปจากมือถือ (เรียกได้จากเครื่องตัวเองเท่านั้น — lan_guard)"""
    get_job_or_404(job_id, db)
    return {"token": job_token(db, job_id)}


@router.get("/by-no/{job_no}", response_model=JobOrderOut)
def get_job_by_no(job_no: str, db: Session = Depends(get_db)):
    job = db.query(JobOrder).options(
        joinedload(JobOrder.vehicle),
        joinedload(JobOrder.photos),
    ).filter(JobOrder.job_no == job_no).first()
    if not job:
        raise HTTPException(status_code=404, detail="ไม่พบ Job Order")
    return job


@router.post("/", response_model=JobOrderOut)
def create_job_order(data: JobOrderCreate, db: Session = Depends(get_db)):
    job_no = generate_job_no(db)
    try:
        vat_rate = float(get_config(db, ConfigKey.VAT_RATE) or DEFAULT_VAT_RATE)
    except ValueError:
        vat_rate = DEFAULT_VAT_RATE
    for attempt in range(3):
        job = JobOrder(
            job_no=job_no,
            vat_rate=vat_rate,   # ใช้ VAT จากหน้าตั้งค่า (เดิม hardcode 7%)
            date_in=data.date_in or datetime.now(),
            **data.model_dump(exclude={"date_in"})
        )
        db.add(job)
        try:
            db.commit()
            break
        except IntegrityError:
            # อีกเครื่องสร้างเลขเดียวกันไปก่อน — ขอเลขใหม่
            db.rollback()
            if attempt == 2:
                raise HTTPException(status_code=409, detail="สร้างเลข Job Order ไม่สำเร็จ ลองใหม่อีกครั้ง")
            job_no = generate_job_no(db)
    db.refresh(job)
    return job


@router.put("/{job_id}", response_model=JobOrderOut)
def update_job_order(job_id: int, data: JobOrderUpdate, db: Session = Depends(get_db)):
    job = get_job_or_404(job_id, db)
    changes = data.model_dump(exclude_unset=True)
    for k, v in changes.items():
        setattr(job, k, v)
    if MONEY_FIELDS & changes.keys():
        recalc_totals(job, db)   # เดิม grand_total ไม่อัปเดตเมื่อแก้ส่วนลด/ค่าอื่นๆ
    else:
        db.commit()
    db.refresh(job)
    return job


@router.patch("/{job_id}/status")
def update_status(job_id: int, status: str, db: Session = Depends(get_db)):
    job = get_job_or_404(job_id, db)
    try:
        job.status = JobStatus(status)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Status '{status}' ไม่ถูกต้อง")
    if status == JobStatus.COMPLETED and not job.date_out:
        job.date_out = datetime.now()
    db.commit()
    return {"job_no": job.job_no, "status": job.status}
