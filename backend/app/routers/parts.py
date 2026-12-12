from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.parts_requisition import PartsRequisition, PartsRequisitionItem
from ..models.job_order import JobOrder
from ..totals import get_job_or_404, recalc_totals
from ..schemas import PartItemCreate, PartItemUpdate, PartItemOut

router = APIRouter(prefix="/parts", tags=["parts"])


def _get_or_create_requisition(job: JobOrder, db: Session) -> PartsRequisition:
    """ดึง requisition แรกของ job หรือสร้างใหม่ถ้ายังไม่มี"""
    if job.parts_requisitions:
        return job.parts_requisitions[0]
    req = PartsRequisition(job_order_id=job.id)
    db.add(req)
    db.flush()
    db.refresh(job)
    return req


# ─── List ──────────────────────────────────────────────────────────────────

@router.get("/job/{job_id}", response_model=List[PartItemOut])
def list_parts(job_id: int, db: Session = Depends(get_db)):
    get_job_or_404(job_id, db)
    reqs = db.query(PartsRequisition).filter(
        PartsRequisition.job_order_id == job_id
    ).all()
    items = []
    for req in reqs:
        items.extend(req.items)
    return sorted(items, key=lambda x: (x.id,))


# ─── Create ────────────────────────────────────────────────────────────────

@router.post("/job/{job_id}/items", response_model=PartItemOut, status_code=201)
def create_part(job_id: int, data: PartItemCreate, db: Session = Depends(get_db)):
    job = get_job_or_404(job_id, db)
    req = _get_or_create_requisition(job, db)
    item = PartsRequisitionItem(
        requisition_id=req.id,
        **data.model_dump()
    )
    db.add(item)
    recalc_totals(job, db)
    db.refresh(item)
    return item


# ─── Update ────────────────────────────────────────────────────────────────

@router.put("/items/{item_id}", response_model=PartItemOut)
def update_part(item_id: int, data: PartItemUpdate, db: Session = Depends(get_db)):
    item = db.query(PartsRequisitionItem).filter(
        PartsRequisitionItem.id == item_id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="ไม่พบรายการอะไหล่")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    recalc_totals(get_job_or_404(item.requisition.job_order_id, db), db)
    db.refresh(item)
    return item


# ─── Delete ────────────────────────────────────────────────────────────────

@router.delete("/items/{item_id}", status_code=204)
def delete_part(item_id: int, db: Session = Depends(get_db)):
    item = db.query(PartsRequisitionItem).filter(
        PartsRequisitionItem.id == item_id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="ไม่พบรายการอะไหล่")
    job_id = item.requisition.job_order_id
    db.delete(item)
    recalc_totals(get_job_or_404(job_id, db), db)
