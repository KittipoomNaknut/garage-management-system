#!/bin/bash
# start-dev.sh — รัน Backend + Frontend พร้อมกัน
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🔧 Auto Repair Service — Dev Server"
echo "======================================"

# ─── หา Python 3.12 หรือ 3.13 ───────────────────────────────
PYTHON=""
for candidate in python3.12 python3.13; do
  if command -v "$candidate" &>/dev/null; then
    VERSION=$("$candidate" -c "import sys; print(sys.version_info[:2])")
    if [[ "$VERSION" == "(3, 12)" || "$VERSION" == "(3, 13)" ]]; then
      PYTHON="$candidate"
      echo "  Using $PYTHON (version $VERSION)"
      break
    fi
  fi
done

if [ -z "$PYTHON" ]; then
  echo "❌ ไม่พบ Python 3.12 หรือ 3.13"
  echo "   กรุณาติดตั้งก่อน: sudo pacman -S python312"
  exit 1
fi

# ─── Backend ───────────────────────────────────────────────
echo "▶ Starting FastAPI backend on :8000 ..."
cd "$ROOT/backend"

VENV_DIR="$ROOT/backend/venv"
VENV_PIP="$VENV_DIR/bin/pip"
VENV_PYTHON="$VENV_DIR/bin/python"
VENV_UVICORN="$VENV_DIR/bin/uvicorn"

# ลบ venv ถ้า: ไม่มี python, เวอร์ชันผิด, หรือ path ใน shebang ไม่ตรง
NEED_RECREATE=0

if [ ! -f "$VENV_PYTHON" ]; then
  NEED_RECREATE=1
  echo "  venv ไม่พบ — สร้างใหม่"
else
  # เช็ค shebang ของ pip ว่าชี้ path ปัจจุบันไหม
  SHEBANG=$(head -1 "$VENV_PIP" 2>/dev/null || echo "")
  if [[ "$SHEBANG" != "#!$VENV_PYTHON"* ]]; then
    NEED_RECREATE=1
    echo "  ⚠ venv path ไม่ตรง (เกิดจากการย้ายโฟลเดอร์) — สร้างใหม่"
  else
    # เช็คเวอร์ชัน
    VENV_VER=$("$VENV_PYTHON" -c "import sys; print(sys.version_info[:2])" 2>/dev/null || echo "error")
    if [[ "$VENV_VER" != "(3, 12)" && "$VENV_VER" != "(3, 13)" ]]; then
      NEED_RECREATE=1
      echo "  ⚠ venv ใช้ Python $VENV_VER — สร้างใหม่ด้วย $PYTHON"
    fi
  fi
fi

if [ "$NEED_RECREATE" = "1" ]; then
  rm -rf "$VENV_DIR"
  echo "  Creating venv with $PYTHON ..."
  $PYTHON -m venv "$VENV_DIR"
fi

echo "  Installing/checking packages..."
"$VENV_PIP" install -r requirements.txt -q

# Seed ถ้า DB ว่าง
"$VENV_PYTHON" -c "
import sys
sys.path.insert(0, '.')
from app.database import SessionLocal
from app.models.job_order import JobOrder
db = SessionLocal()
count = db.query(JobOrder).count()
db.close()
if count == 0:
    print('Seeding demo data...')
    import subprocess
    subprocess.run([sys.executable, 'seed_data.py'])
else:
    print(f'DB has {count} job orders, skipping seed.')
"

"$VENV_UVICORN" app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
sleep 2

# ─── Frontend ──────────────────────────────────────────────
echo "▶ Starting React frontend on :5173 ..."
cd "$ROOT/frontend"

if [ ! -d "node_modules" ]; then
  echo "  Installing npm packages (ครั้งแรก อาจใช้เวลาสักครู่)..."
  npm install
fi

npm run dev &
FRONTEND_PID=$!

sleep 2
echo ""
echo "✅ Running!"
echo "   Browser UI : http://localhost:5173"
echo "   API Docs   : http://localhost:8000/docs"
echo ""
echo "── Electron dev ──────────────────────────────────"
echo "   เปิด Electron window: cd electron && npm run dev"
echo "──────────────────────────────────────────────────"
echo ""
echo "กด Ctrl+C เพื่อหยุดทั้งหมด"

trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait