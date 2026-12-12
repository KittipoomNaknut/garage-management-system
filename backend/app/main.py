import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
from pathlib import Path


def _get_static_dir() -> Path:
    """หา frontend static dir — รองรับ dev และ PyInstaller bundle"""
    if getattr(sys, 'frozen', False):
        return Path(sys._MEIPASS) / "static"
    return Path(__file__).resolve().parent.parent / "static"

from .database import engine, SessionLocal, Base
from .config import init_config
from .access import lan_guard

# Import all models so SQLAlchemy can create tables
from .models import (
    Customer, Vehicle, JobOrder, Technician,
    Document, Photo, PartsRequisition, PartsRequisitionItem,
    LaborItem, AppConfig
)

from .routers import customers, vehicles, job_orders, photos, config, technicians, labor_items, parts, pdf


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: สร้าง tables และ default config
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        init_config(db)
    finally:
        db.close()
    yield
    # Shutdown (ถ้าต้องการ cleanup)


app = FastAPI(
    title="Auto Repair Service API",
    description="ระบบจัดการอู่รถยนต์",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — production เสิร์ฟ SPA จาก origin เดียวกัน, dev/mobile ผ่าน Vite proxy
# จึงอนุญาตแค่ Vite dev server: ห้ามใช้ "*" เพราะเว็บอื่นที่เปิดในเครื่องจะอ่านข้อมูลลูกค้าได้
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# จำกัดสิ่งที่เครื่องอื่นใน LAN เรียกได้ (ดู access.py)
app.middleware("http")(lan_guard)

# Routers
app.include_router(customers.router,   prefix="/api/v1")
app.include_router(vehicles.router,    prefix="/api/v1")
app.include_router(job_orders.router,  prefix="/api/v1")
app.include_router(photos.router,      prefix="/api/v1")
app.include_router(config.router,      prefix="/api/v1")
app.include_router(technicians.router,  prefix="/api/v1")
app.include_router(labor_items.router,  prefix="/api/v1")
app.include_router(parts.router,        prefix="/api/v1")
app.include_router(pdf.router,          prefix="/api/v1")


@app.get("/health")
def health():
    return {"status": "ok"}


# ── Serve React SPA (production build) ───────────────────────────────────────
# ต้องอยู่ท้ายสุด — ถ้า static/ มีอยู่ ให้ serve frontend แทน JSON root
_STATIC_DIR = _get_static_dir()
if _STATIC_DIR.exists():
    # /assets/ — JS, CSS bundles
    app.mount("/assets", StaticFiles(directory=str(_STATIC_DIR / "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        """
        React Router catch-all:
        1. ถ้าไฟล์มีอยู่ใน static/ จริง (favicon, vite.svg ฯลฯ) → serve ไฟล์
        2. ไม่มี → ส่ง index.html ให้ React Router จัดการ
        """
        target = (_STATIC_DIR / full_path).resolve()
        # กัน path traversal เช่น /..%2F..%2Fetc/passwd
        if target.is_relative_to(_STATIC_DIR.resolve()) and target.is_file():
            return FileResponse(str(target))
        return FileResponse(str(_STATIC_DIR / "index.html"))
else:
    @app.get("/")
    def root():
        return {"app": "Auto Repair Service", "version": "1.0.0", "status": "running", "docs": "/docs"}
