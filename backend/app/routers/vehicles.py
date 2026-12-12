from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.vehicle import Vehicle
from ..schemas import VehicleCreate, VehicleUpdate, VehicleOut

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


@router.get("/", response_model=List[VehicleOut])
def list_vehicles(
    skip: int = 0, limit: int = 100,
    search: str = "", customer_id: int = 0,
    db: Session = Depends(get_db)
):
    q = db.query(Vehicle)
    if customer_id:
        q = q.filter(Vehicle.customer_id == customer_id)
    if search:
        q = q.filter(
            Vehicle.license_plate.contains(search) |
            Vehicle.brand.contains(search) |
            Vehicle.model.contains(search) |
            Vehicle.chassis_no.contains(search)
        )
    return q.offset(skip).limit(limit).all()


@router.get("/{vehicle_id}", response_model=VehicleOut)
def get_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลรถ")
    return vehicle


@router.get("/by-plate/{license_plate}", response_model=VehicleOut)
def get_vehicle_by_plate(license_plate: str, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(
        Vehicle.license_plate == license_plate.upper()
    ).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลรถ")
    return vehicle


@router.post("/", response_model=VehicleOut)
def create_vehicle(data: VehicleCreate, db: Session = Depends(get_db)):
    data_dict = data.model_dump()
    if data_dict.get("license_plate"):
        data_dict["license_plate"] = data_dict["license_plate"].upper()
    vehicle = Vehicle(**data_dict)
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle


@router.put("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(vehicle_id: int, data: VehicleUpdate, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="ไม่พบข้อมูลรถ")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(vehicle, k, v)
    db.commit()
    db.refresh(vehicle)
    return vehicle
