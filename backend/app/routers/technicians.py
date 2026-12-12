from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.technician import Technician
from ..schemas import TechnicianCreate, TechnicianUpdate, TechnicianOut

router = APIRouter(prefix="/technicians", tags=["technicians"])


@router.get("/", response_model=List[TechnicianOut])
def list_technicians(active_only: bool = True, db: Session = Depends(get_db)):
    q = db.query(Technician)
    if active_only:
        q = q.filter(Technician.is_active == True)
    return q.all()


@router.get("/{tech_id}", response_model=TechnicianOut)
def get_technician(tech_id: int, db: Session = Depends(get_db)):
    tech = db.query(Technician).filter(Technician.id == tech_id).first()
    if not tech:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลช่าง")
    return tech


@router.post("/", response_model=TechnicianOut)
def create_technician(data: TechnicianCreate, db: Session = Depends(get_db)):
    existing = db.query(Technician).filter(Technician.code == data.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="รหัสช่างนี้มีอยู่แล้ว")
    tech = Technician(**data.model_dump())
    db.add(tech)
    db.commit()
    db.refresh(tech)
    return tech


@router.put("/{tech_id}", response_model=TechnicianOut)
def update_technician(tech_id: int, data: TechnicianUpdate, db: Session = Depends(get_db)):
    tech = db.query(Technician).filter(Technician.id == tech_id).first()
    if not tech:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลช่าง")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(tech, k, v)
    db.commit()
    db.refresh(tech)
    return tech
