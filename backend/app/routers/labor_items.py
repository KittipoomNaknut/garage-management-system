from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.labor_item import LaborItem
from ..totals import get_job_or_404, recalc_totals
from ..schemas import LaborItemCreate, LaborItemUpdate, LaborItemOut

router = APIRouter(prefix="/labor", tags=["labor"])


# ─── List ──────────────────────────────────────────────────────────────────

@router.get("/job/{job_id}", response_model=List[LaborItemOut])
def list_labor(job_id: int, db: Session = Depends(get_db)):
    get_job_or_404(job_id, db)
    return db.query(LaborItem).filter(
        LaborItem.job_order_id == job_id
    ).order_by(LaborItem.sort_order, LaborItem.id).all()


# ─── Create ────────────────────────────────────────────────────────────────

@router.post("/", response_model=LaborItemOut, status_code=201)
def create_labor(data: LaborItemCreate, db: Session = Depends(get_db)):
    job = get_job_or_404(data.job_order_id, db)
    item = LaborItem(**data.model_dump())
    db.add(item)
    recalc_totals(job, db)
    db.refresh(item)
    return item


# ─── Update ────────────────────────────────────────────────────────────────

@router.put("/{item_id}", response_model=LaborItemOut)
def update_labor(item_id: int, data: LaborItemUpdate, db: Session = Depends(get_db)):
    item = db.query(LaborItem).filter(LaborItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="ไม่พบรายการค่าแรง")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    recalc_totals(get_job_or_404(item.job_order_id, db), db)
    db.refresh(item)
    return item


# ─── Delete ────────────────────────────────────────────────────────────────

@router.delete("/{item_id}", status_code=204)
def delete_labor(item_id: int, db: Session = Depends(get_db)):
    item = db.query(LaborItem).filter(LaborItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="ไม่พบรายการค่าแรง")
    job_id = item.job_order_id
    db.delete(item)
    recalc_totals(get_job_or_404(job_id, db), db)
