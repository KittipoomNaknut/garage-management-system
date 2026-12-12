"""
seed_data.py — เพิ่มข้อมูลตัวอย่างสำหรับทดสอบ Dashboard
รัน: python seed_data.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import engine, Base, SessionLocal
from app.models import *
from app.models.customer import Customer
from app.models.vehicle import Vehicle
from app.models.job_order import JobOrder, JobStatus
from app.models.technician import Technician
from app.config import init_config
from datetime import datetime, timedelta

Base.metadata.create_all(bind=engine)
db = SessionLocal()
init_config(db)

# ล้างข้อมูลเก่า (เฉพาะ demo)
db.query(JobOrder).delete()
db.query(Vehicle).delete()
db.query(Customer).delete()
db.query(Technician).delete()
db.commit()

# ─── ช่าง ───────────────────────────────────────────────────
techs = [
  Technician(code="T01", first_name="สมศักดิ์", last_name="มือดี",   phone="081-111-1111", specialty="ตัวถัง"),
  Technician(code="T02", first_name="วิชัย",    last_name="ช่างเก่ง", phone="082-222-2222", specialty="สี"),
]
db.add_all(techs)
db.commit()

# ─── ลูกค้า + รถ + Job Orders ────────────────────────────────
demo = [
  {
    "customer": dict(first_name="สมชาย",   last_name="ใจดี",     phone="081-234-5678", id_card_no="1100100001001"),
    "vehicle":  dict(license_plate="กข-1234", brand="Toyota",  model="Corolla",  year=2020, color="ขาว",    province_reg="กรุงเทพมหานคร"),
    "job":      dict(status=JobStatus.IN_PROGRESS,     insurance_company="ไทยวิวัฒน์",      claim_no="CLM-2024-001", date_in=datetime.now()-timedelta(days=3),  mileage_in=45000, fuel_level="3/4"),
  },
  {
    "customer": dict(first_name="วิภา",     last_name="สุขใส",    phone="089-876-5432", id_card_no="1100100002002"),
    "vehicle":  dict(license_plate="บค-5678", brand="Honda",   model="City",     year=2022, color="เทา",    province_reg="นนทบุรี"),
    "job":      dict(status=JobStatus.WAITING_PARTS,   insurance_company="วิริยะประกันภัย", claim_no="CLM-2024-002", date_in=datetime.now()-timedelta(days=5),  mileage_in=22000, fuel_level="1/2"),
  },
  {
    "customer": dict(first_name="ประสิทธิ์", last_name="มั่งมี",   phone="062-345-6789", id_card_no="1100100003003"),
    "vehicle":  dict(license_plate="งจ-9999", brand="Isuzu",   model="D-Max",    year=2019, color="ดำ",     province_reg="กรุงเทพมหานคร"),
    "job":      dict(status=JobStatus.WAITING_INSPECT, insurance_company="เมืองไทยประกัน", claim_no="CLM-2024-003", date_in=datetime.now()-timedelta(days=1),  mileage_in=88000, fuel_level="F"),
  },
  {
    "customer": dict(first_name="นิดา",     last_name="รักเรียน",  phone="091-555-7777", id_card_no="1100100004004"),
    "vehicle":  dict(license_plate="คง-2468", brand="Mazda",   model="CX-5",     year=2021, color="น้ำเงิน", province_reg="สมุทรปราการ"),
    "job":      dict(status=JobStatus.WAITING_PICKUP,  insurance_company="ทิพยประกันภัย",  claim_no="CLM-2024-004", date_in=datetime.now()-timedelta(days=8),  mileage_in=35000, fuel_level="1/2"),
  },
  {
    "customer": dict(first_name="ธนา",      last_name="เงินดี",   phone="083-777-9999", id_card_no="1100100005005"),
    "vehicle":  dict(license_plate="ดฉ-1357", brand="Mitsubishi", model="Pajero", year=2018, color="เงิน",   province_reg="กรุงเทพมหานคร"),
    "job":      dict(status=JobStatus.IN_PROGRESS,     insurance_company="ไทยวิวัฒน์",      claim_no="CLM-2024-005", date_in=datetime.now()-timedelta(days=10), mileage_in=67000, fuel_level="1/4"),
  },
  {
    "customer": dict(first_name="มาลี",     last_name="ดอกไม้",   phone="064-888-2222", id_card_no="1100100006006"),
    "vehicle":  dict(license_plate="ตถ-7531", brand="Toyota",  model="Fortuner", year=2023, color="ขาว",    province_reg="ปทุมธานี"),
    "job":      dict(status=JobStatus.WAITING_PARTS,   insurance_company="อาคเนย์ประกัน",   claim_no="CLM-2024-006", date_in=datetime.now()-timedelta(days=2),  mileage_in=12000, fuel_level="F"),
  },
]

for i, d in enumerate(demo):
  cust = Customer(**d["customer"])
  db.add(cust)
  db.flush()

  veh = Vehicle(customer_id=cust.id, **d["vehicle"])
  db.add(veh)
  db.flush()

  job_no = f"JO-2024-{i+1:04d}"
  job = JobOrder(
    job_no=job_no,
    vehicle_id=veh.id,
    technician_id=techs[i % 2].id,
    **d["job"]
  )
  db.add(job)

db.commit()

# สรุป
jobs = db.query(JobOrder).all()
print(f"\n✅ Seed complete!")
print(f"   Technicians : {len(techs)}")
print(f"   Job Orders  : {len(jobs)}")
for j in jobs:
  v = db.query(Vehicle).filter(Vehicle.id == j.vehicle_id).first()
  print(f"   {j.job_no}  {v.license_plate:10s}  {v.brand} {v.model:10s}  {j.status.value}")

db.close()
