from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field
from ..models.job_order import JobStatus

Money = Field(default=None, ge=0)


# ─── Customer ───────────────────────────────────────────────────────────────

class CustomerBase(BaseModel):
    first_name:     str
    last_name:      str
    id_card_no:     Optional[str] = None
    phone:          Optional[str] = None
    phone_alt:      Optional[str] = None
    email:          Optional[str] = None
    address:        Optional[str] = None
    sub_district:   Optional[str] = None
    district:       Optional[str] = None
    province:       Optional[str] = None
    postal_code:    Optional[str] = None
    note:           Optional[str] = None

class CustomerCreate(CustomerBase): pass

class CustomerUpdate(CustomerBase):
    first_name:     Optional[str] = None
    last_name:      Optional[str] = None

class CustomerOut(CustomerBase):
    id:         int
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


# ─── Vehicle ─────────────────────────────────────────────────────────────────

class VehicleBase(BaseModel):
    customer_id:    int
    license_plate:  str
    brand:          Optional[str] = None
    model:          Optional[str] = None
    sub_model:      Optional[str] = None
    year:           Optional[int] = None
    color:          Optional[str] = None
    chassis_no:     Optional[str] = None
    engine_no:      Optional[str] = None
    province_reg:   Optional[str] = None
    note:           Optional[str] = None

class VehicleCreate(VehicleBase): pass

class VehicleUpdate(VehicleBase):
    customer_id:    Optional[int] = None
    license_plate:  Optional[str] = None

class VehicleOut(VehicleBase):
    id:         int
    created_at: Optional[datetime] = None
    customer:   Optional[CustomerOut] = None
    model_config = ConfigDict(from_attributes=True)


# ─── Technician ──────────────────────────────────────────────────────────────

class TechnicianBase(BaseModel):
    code:       str
    first_name: str
    last_name:  str
    phone:      Optional[str] = None
    specialty:  Optional[str] = None
    is_active:  bool = True
    note:       Optional[str] = None

class TechnicianCreate(TechnicianBase): pass

class TechnicianUpdate(TechnicianBase):
    code:       Optional[str] = None
    first_name: Optional[str] = None
    last_name:  Optional[str] = None

class TechnicianOut(TechnicianBase):
    id:         int
    model_config = ConfigDict(from_attributes=True)


# ─── Job Order ───────────────────────────────────────────────────────────────

class JobOrderCreate(BaseModel):
    vehicle_id:         int
    technician_id:      Optional[int] = None
    date_in:            Optional[datetime] = None
    date_promised:      Optional[date] = None
    mileage_in:         Optional[int] = None
    fuel_level:         Optional[str] = None
    insurance_company:  Optional[str] = None
    claim_no:           Optional[str] = None
    policy_no:          Optional[str] = None
    deductible:         float = Field(default=0.0, ge=0)
    intake_checklist:   Optional[str] = None   # JSON string
    note:               Optional[str] = None

class JobOrderUpdate(BaseModel):
    technician_id:      Optional[int] = None
    status:             Optional[JobStatus] = None
    date_promised:      Optional[date] = None
    date_out:           Optional[datetime] = None
    mileage_in:         Optional[int] = None
    fuel_level:         Optional[str] = None
    insurance_company:  Optional[str] = None
    claim_no:           Optional[str] = None
    policy_no:          Optional[str] = None
    deductible:         Optional[float] = Money
    other_total:        Optional[float] = Money
    discount:           Optional[float] = Money
    vat_rate:           Optional[float] = Field(default=None, ge=0, le=100)
    intake_checklist:   Optional[str] = None
    note:               Optional[str] = None
    internal_note:      Optional[str] = None

class JobOrderOut(BaseModel):
    id:                 int
    job_no:             str
    vehicle_id:         int
    technician_id:      Optional[int] = None
    status:             str
    date_in:            Optional[datetime] = None
    date_promised:      Optional[date] = None
    date_out:           Optional[datetime] = None
    mileage_in:         Optional[int] = None
    fuel_level:         Optional[str] = None
    insurance_company:  Optional[str] = None
    claim_no:           Optional[str] = None
    policy_no:          Optional[str] = None
    deductible:         float = 0.0
    labor_total:        float = 0.0
    parts_total:        float = 0.0
    other_total:        float = 0.0
    discount:           float = 0.0
    vat_rate:           float = 7.0
    grand_total:        float = 0.0
    note:               Optional[str] = None
    created_at:         Optional[datetime] = None
    # Nested
    vehicle:            Optional[VehicleOut] = None
    model_config = ConfigDict(from_attributes=True)


# ─── Photo ───────────────────────────────────────────────────────────────────

class PhotoOut(BaseModel):
    id:             int
    job_order_id:   int
    photo_type:     str
    file_name:      str
    caption:        Optional[str] = None
    damage_location:Optional[str] = None
    sort_order:     int = 0
    taken_at:       Optional[datetime] = None
    uploaded_by:    Optional[str] = None
    url:            Optional[str] = None   # computed field
    model_config = ConfigDict(from_attributes=True)


# ─── LaborItem ───────────────────────────────────────────────────────────────

class LaborItemCreate(BaseModel):
    job_order_id:   int
    description:    str
    garage_price:   float = Field(default=0.0, ge=0)
    damage_level:   Optional[str] = None
    side:           Optional[str] = None
    sort_order:     int = 0
    note:           Optional[str] = None

class LaborItemUpdate(BaseModel):
    description:    Optional[str] = None
    garage_price:   Optional[float] = Money
    damage_level:   Optional[str] = None
    side:           Optional[str] = None
    sort_order:     Optional[int] = None
    note:           Optional[str] = None

class LaborItemOut(BaseModel):
    id:             int
    job_order_id:   int
    description:    str
    garage_price:   float = 0.0
    damage_level:   Optional[str] = None
    side:           Optional[str] = None
    sort_order:     int = 0
    note:           Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


# ─── Parts ───────────────────────────────────────────────────────────────────

class PartItemCreate(BaseModel):
    part_no:        Optional[str] = None
    part_name:      str
    qty:            int = Field(default=1, ge=1)
    unit:           Optional[str] = None
    unit_price:     float = Field(default=0.0, ge=0)
    damage_level:   Optional[str] = None
    side:           Optional[str] = None
    note:           Optional[str] = None

class PartItemUpdate(BaseModel):
    part_no:        Optional[str] = None
    part_name:      Optional[str] = None
    qty:            Optional[int] = Field(default=None, ge=1)
    unit:           Optional[str] = None
    unit_price:     Optional[float] = Money
    damage_level:   Optional[str] = None
    side:           Optional[str] = None
    note:           Optional[str] = None

class PartItemOut(BaseModel):
    id:             int
    requisition_id: int
    part_no:        Optional[str] = None
    part_name:      str
    qty:            int = 1
    unit:           Optional[str] = None
    unit_price:     float = 0.0
    damage_level:   Optional[str] = None
    side:           Optional[str] = None
    note:           Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


# ─── Config ──────────────────────────────────────────────────────────────────

class ConfigUpdate(BaseModel):
    key:    str
    value:  str

class ConfigOut(BaseModel):
    key:            str
    value:          Optional[str] = None
    description:    Optional[str] = None
    model_config = ConfigDict(from_attributes=True)
