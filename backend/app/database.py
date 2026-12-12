from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# DB อยู่ใน AppData ของ Windows หรือ ~/.local/share บน Linux
def get_db_path() -> Path:
    import platform
    if platform.system() == "Windows":
        base = Path.home() / "AppData" / "Local" / "AutoRepairService"
    else:
        base = Path.home() / ".local" / "share" / "AutoRepairService"
    base.mkdir(parents=True, exist_ok=True)
    return base / "garage.db"


DB_PATH = get_db_path()
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # จำเป็นสำหรับ SQLite + FastAPI
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency สำหรับ inject database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
