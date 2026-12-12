from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.customer import Customer
from ..schemas import CustomerCreate, CustomerUpdate, CustomerOut

router = APIRouter(prefix="/customers", tags=["customers"])


@router.get("/", response_model=List[CustomerOut])
def list_customers(skip: int = 0, limit: int = 100, search: str = "", db: Session = Depends(get_db)):
    q = db.query(Customer)
    if search:
        q = q.filter(
            Customer.first_name.contains(search) |
            Customer.last_name.contains(search) |
            Customer.phone.contains(search) |
            Customer.id_card_no.contains(search)
        )
    return q.offset(skip).limit(limit).all()


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลลูกค้า")
    return customer


@router.post("/", response_model=CustomerOut)
def create_customer(data: CustomerCreate, db: Session = Depends(get_db)):
    customer = Customer(**data.model_dump())
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@router.put("/{customer_id}", response_model=CustomerOut)
def update_customer(customer_id: int, data: CustomerUpdate, db: Session = Depends(get_db)):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลลูกค้า")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(customer, k, v)
    db.commit()
    db.refresh(customer)
    return customer


@router.delete("/{customer_id}")
def delete_customer(customer_id: int, db: Session = Depends(get_db)):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลลูกค้า")
    # SQLite ไม่บังคับ FK — ถ้าลบตรงๆ รถและงานซ่อมจะกลายเป็นข้อมูลกำพร้า
    if customer.vehicles:
        raise HTTPException(status_code=409, detail="ลบไม่ได้: ลูกค้ายังมีรถในระบบ")
    db.delete(customer)
    db.commit()
    return {"ok": True}
