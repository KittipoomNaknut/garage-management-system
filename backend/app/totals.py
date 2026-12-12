"""คำนวณยอดเงินของ Job Order — ที่เดียวทั้งระบบ (labor, parts, job update, PDF)"""
from fastapi import HTTPException
from sqlalchemy.orm import Session
from .models.job_order import JobOrder

DEFAULT_VAT_RATE = 7.0


def get_job_or_404(job_id: int, db: Session) -> JobOrder:
    job = db.query(JobOrder).filter(JobOrder.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="ไม่พบ Job Order")
    return job


def compute_totals(job: JobOrder) -> dict:
    """สูตรเดียวกับ calcSummary ใน frontend ReceiptSection.jsx"""
    labor = sum(i.garage_price or 0 for i in job.labor_items)
    parts = sum((i.unit_price or 0) * (i.qty or 0) for r in job.parts_requisitions for i in r.items)
    other = job.other_total or 0.0
    discount = job.discount or 0.0
    vat_rate = job.vat_rate if job.vat_rate is not None else DEFAULT_VAT_RATE
    subtotal = labor + parts + other - discount
    vat = round(subtotal * vat_rate / 100, 2)
    return {
        "labor": round(labor, 2), "parts": round(parts, 2), "other": other,
        "discount": discount, "vat_rate": vat_rate, "subtotal": round(subtotal, 2),
        "vat": vat, "grand": round(subtotal + vat, 2),
    }


def recalc_totals(job: JobOrder, db: Session) -> None:
    db.flush()
    db.refresh(job)
    t = compute_totals(job)
    job.labor_total, job.parts_total, job.grand_total = t["labor"], t["parts"], t["grand"]
    db.commit()
