import uuid
from pathlib import Path
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..models.photo import Photo, PhotoType
from ..models.job_order import JobOrder
from ..schemas import PhotoOut
from ..config import get_job_photo_dir, get_photo_base_dir
from ..access import require_job_access

router = APIRouter(prefix="/photos", tags=["photos"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}
MAX_UPLOAD_BYTES = 25 * 1024 * 1024   # รูปมือถือ ~3-10MB, กันดิสก์เต็มจากไฟล์ใหญ่ผิดปกติ


def _photo_path(db: Session, photo: Photo) -> Path:
    """base_dir + relative path โดยห้ามหลุดออกนอก base_dir"""
    base = get_photo_base_dir(db).resolve()
    full = (base / photo.file_path).resolve()
    if not full.is_relative_to(base):
        raise HTTPException(status_code=400, detail="path รูปภาพไม่ถูกต้อง")
    return full


@router.get("/vehicle/{vehicle_id}", response_model=List[PhotoOut])
def list_vehicle_photos(vehicle_id: int, db: Session = Depends(get_db)):
    """รูปทั้งหมดของรถคันนี้ ข้ามทุก Job Order"""
    photos = (
        db.query(Photo)
        .join(JobOrder, Photo.job_order_id == JobOrder.id)
        .filter(JobOrder.vehicle_id == vehicle_id)
        .order_by(JobOrder.date_in.desc(), Photo.photo_type, Photo.sort_order)
        .all()
    )
    result = []
    for p in photos:
        out = PhotoOut.model_validate(p)
        out.url = f"/api/v1/photos/file/{p.id}"
        result.append(out)
    return result


@router.get("/job/{job_id}", response_model=List[PhotoOut])
def list_photos(job_id: int, photo_type: str = "", db: Session = Depends(get_db)):
    q = db.query(Photo).filter(Photo.job_order_id == job_id)
    if photo_type:
        q = q.filter(Photo.photo_type == photo_type)
    photos = q.order_by(Photo.photo_type, Photo.sort_order, Photo.taken_at).all()

    result = []
    for p in photos:
        out = PhotoOut.model_validate(p)
        out.url = f"/api/v1/photos/file/{p.id}"
        result.append(out)
    return result


@router.post("/upload", response_model=PhotoOut)
async def upload_photo(
    request:         Request,
    job_id:          int            = Form(...),
    photo_type:      str            = Form(...),
    caption:         Optional[str]  = Form(None),
    damage_location: Optional[str]  = Form(None),
    uploaded_by:     str            = Form("desktop"),
    file:            UploadFile     = File(...),
    db:              Session        = Depends(get_db),
):
    require_job_access(request, db, job_id)
    # ตรวจสอบ Job Order
    job = db.query(JobOrder).filter(JobOrder.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="ไม่พบ Job Order")

    # ตรวจสอบ photo_type
    try:
        p_type = PhotoType(photo_type)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"photo_type '{photo_type}' ไม่ถูกต้อง")

    # ตรวจสอบนามสกุลไฟล์
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"รองรับเฉพาะ {ALLOWED_EXTENSIONS}")

    # สร้างชื่อไฟล์ unique
    unique_name = f"{photo_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:6]}{suffix}"

    # บันทึกไฟล์ไปยัง absolute path
    photo_dir = get_job_photo_dir(db, job.job_no)
    abs_dest  = photo_dir / unique_name

    file_size = 0
    with abs_dest.open("wb") as f_out:
        while chunk := file.file.read(1024 * 1024):
            file_size += len(chunk)
            if file_size > MAX_UPLOAD_BYTES:
                break
            f_out.write(chunk)
    if file_size > MAX_UPLOAD_BYTES:
        abs_dest.unlink(missing_ok=True)
        raise HTTPException(status_code=413, detail="ไฟล์ใหญ่เกิน 25MB")

    # ✅ เก็บเป็น relative path: "JO-2024-0001/filename.jpg"
    relative_path = f"{job.job_no}/{unique_name}"

    count = db.query(Photo).filter(
        Photo.job_order_id == job_id,
        Photo.photo_type == p_type
    ).count()

    photo = Photo(
        job_order_id    = job_id,
        photo_type      = p_type,
        file_name       = unique_name,
        file_path       = relative_path,   # ← relative เท่านั้น
        file_size       = file_size,
        caption         = caption,
        damage_location = damage_location,
        sort_order      = count,
        uploaded_by     = uploaded_by,
    )
    db.add(photo)
    db.commit()
    db.refresh(photo)

    out = PhotoOut.model_validate(photo)
    out.url = f"/api/v1/photos/file/{photo.id}"
    return out


@router.get("/file/{photo_id}")
def get_photo_file(photo_id: int, db: Session = Depends(get_db)):
    photo = db.query(Photo).filter(Photo.id == photo_id).first()
    if not photo:
        raise HTTPException(status_code=404, detail="ไม่พบรูปภาพ")

    full_path = _photo_path(db, photo)
    if not full_path.exists():
        # ไม่ส่ง path จริงกลับไป — เปิดเผยโครงสร้างโฟลเดอร์/ชื่อผู้ใช้ในเครื่อง
        raise HTTPException(status_code=404, detail="ไม่พบไฟล์รูปภาพในระบบ")
    return FileResponse(str(full_path))


@router.put("/{photo_id}")
def update_photo_caption(
    photo_id:        int,
    caption:         Optional[str] = None,
    damage_location: Optional[str] = None,
    db:              Session       = Depends(get_db),
):
    photo = db.query(Photo).filter(Photo.id == photo_id).first()
    if not photo:
        raise HTTPException(status_code=404, detail="ไม่พบรูปภาพ")
    if caption is not None:
        photo.caption = caption
    if damage_location is not None:
        photo.damage_location = damage_location
    db.commit()
    return {"ok": True}


@router.delete("/{photo_id}")
def delete_photo(photo_id: int, db: Session = Depends(get_db)):
    photo = db.query(Photo).filter(Photo.id == photo_id).first()
    if not photo:
        raise HTTPException(status_code=404, detail="ไม่พบรูปภาพ")

    # ลบไฟล์จริงโดยใช้ base_dir + relative_path
    full_path = _photo_path(db, photo)
    if full_path.exists():
        full_path.unlink()

    db.delete(photo)
    db.commit()
    return {"ok": True}
