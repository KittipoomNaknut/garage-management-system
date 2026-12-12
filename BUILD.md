# Auto Repair Service — Windows Build Guide

> ระบบจัดการอู่รถยนต์  
> คู่มือ build สำหรับ Windows 10/11 → ได้ไฟล์ `.exe` installer

---

## สารบัญ

1. [โครงสร้างโปรเจกต์](#โครงสร้างโปรเจกต์)
2. [Tech Stack](#tech-stack)
3. [ขั้นตอน Build ทั้งหมด](#ขั้นตอน-build-ทั้งหมด)
4. [วิธีรัน build.bat](#วิธีรัน-buildbat)
5. [สิ่งที่ build.bat ทำในแต่ละขั้นตอน](#สิ่งที่-buildbat-ทำในแต่ละขั้นตอน)
6. [ไฟล์สำคัญที่ต้องรู้จัก](#ไฟล์สำคัญที่ต้องรู้จัก)
7. [PyInstaller Spec File อธิบาย](#pyinstaller-spec-file-อธิบาย)
8. [ปัญหาที่พบและวิธีแก้](#ปัญหาที่พบและวิธีแก้)
9. [วิธี Dev Mode (ไม่ต้อง build)](#วิธี-dev-mode-ไม่ต้อง-build)
10. [Output ที่ได้](#output-ที่ได้)

---

## โครงสร้างโปรเจกต์

```
garage-management-system/
├── frontend/               ← React + Vite (UI)
│   ├── src/
│   └── dist/               ← ผลลัพธ์หลัง build (ถูก copy ไป backend/static/)
│
├── backend/                ← Python FastAPI
│   ├── app/
│   │   ├── main.py         ← FastAPI app entry point
│   │   ├── database.py     ← SQLite via SQLAlchemy
│   │   ├── config.py       ← ตั้งค่าระบบ (ชื่ออู่, ที่อยู่ ฯลฯ)
│   │   ├── models/         ← ORM models (Customer, Vehicle, JobOrder ฯลฯ)
│   │   ├── routers/        ← API endpoints
│   │   └── schemas/        ← Pydantic schemas
│   ├── fonts/              ← NotoSansThai-Regular.ttf, NotoSansThai-Bold.ttf
│   ├── static/             ← React build (copy มาตอน build)
│   ├── run.py              ← Entry point สำหรับ PyInstaller
│   ├── auto_repair_service.spec  ← PyInstaller spec
│   ├── requirements.txt
│   └── venv/               ← Python virtual environment
│
├── electron/               ← Electron wrapper
│   ├── main.js             ← Electron main process
│   ├── preload.js
│   ├── assets/
│   │   ├── icon.ico        ← Icon สำหรับ Windows
│   │   └── icon.png
│   ├── dist/               ← ผลลัพธ์ electron-builder
│   │   └── Auto Repair Service Setup 1.0.0.exe  ← ไฟล์ installer สุดท้าย
│   └── package.json
│
├── build.bat               ← Build script สำหรับ Windows
├── build.sh                ← Build script สำหรับ Linux/Mac
└── start-dev.bat           ← รัน dev mode
```

---

## Tech Stack

| ส่วน | เทคโนโลยี | เวอร์ชัน |
|------|-----------|---------|
| Frontend | React + Vite | Node.js 24.x |
| Backend | Python FastAPI | Python 3.12 |
| Web Server | Uvicorn | 0.30.6 |
| Database | SQLite via SQLAlchemy | 2.0.35 |
| PDF | ReportLab + NotoSansThai | - |
| Desktop | Electron | 33.4.x |
| Installer | electron-builder + NSIS | 25.1.8 |
| Bundle Python | PyInstaller | 6.x |

---

## ขั้นตอน Build ทั้งหมด

```
[1] Build React frontend
        frontend/src/  →  frontend/dist/

[2] Copy static files
        frontend/dist/  →  backend/static/

[3] Bundle Python backend
        backend/  →  backend/dist/backend/backend.exe
        (ใช้ PyInstaller — รวม FastAPI + SQLite + ReportLab ทั้งหมดไว้ใน .exe เดียว)

[4] Install Electron dependencies
        electron/node_modules/

[5] Build Windows installer
        electron/ + backend/dist/backend/  →  electron/dist/Auto Repair Service Setup 1.0.0.exe
        (ใช้ electron-builder + NSIS)
```

---

## วิธีรัน build.bat

### Prerequisites

ก่อน build ต้องติดตั้งให้ครบ:

| โปรแกรม | Download |
|---------|----------|
| Node.js | https://nodejs.org (LTS) |
| Python 3.12+ | https://www.python.org — ✅ ติ๊ก "Add Python to PATH" |

### รัน

```bat
build.bat
```

ดับเบิ้ลคลิกที่ `build.bat` หรือเปิด Command Prompt แล้วรัน

ใช้เวลาประมาณ **5–10 นาที** (ส่วนใหญ่เป็น PyInstaller และ electron-builder)

### ผลลัพธ์

```
electron\dist\Auto Repair Service Setup 1.0.0.exe   (≈ 101 MB)
```

---

## สิ่งที่ build.bat ทำในแต่ละขั้นตอน

### Step 0 — ตรวจ prerequisites
ตรวจว่ามี `node`, `npm`, `python` อยู่ใน PATH ไหม ถ้าไม่มีจะหยุดพร้อมข้อความ error

### Step 1 — Build React frontend
```bat
cd frontend
npm install
npm run build          ← สร้าง frontend\dist\
```

### Step 2 — Copy static files
```bat
rmdir /s /q backend\static
xcopy /E /I /Y frontend\dist backend\static
```
FastAPI จะ serve React app จาก `backend/static/` ตอน production

### Step 3 — Build Python backend ด้วย PyInstaller
```bat
cd backend
python -m venv venv               ← สร้าง virtual environment (ครั้งแรกเท่านั้น)
venv\Scripts\activate.bat
pip install -r requirements.txt
pip install pyinstaller
pyinstaller auto_repair_service.spec --noconfirm --clean
```

ผลลัพธ์: `backend\dist\backend\backend.exe` + โฟลเดอร์ `_internal\` ที่มี dependencies ทั้งหมด

### Step 4 — Install Electron dependencies
```bat
cd electron
npm install            ← ติดตั้ง electron + electron-builder
```

### Step 5 — Build Windows installer
```bat
npm run dist:win       ← electron-builder --win --x64
```

**ก่อนรัน** — build.bat จะ pre-extract `winCodeSign` cache โดยอัตโนมัติ  
(ดูรายละเอียดที่ [ปัญหาที่ 3](#ปัญหาที่-3--windows-symlink-restriction))

---

## ไฟล์สำคัญที่ต้องรู้จัก

### `backend/run.py`
Entry point ที่ PyInstaller ใช้ bundle Python backend

```python
uvicorn.run(
    'app.main:app',        # string — ทำให้ PyInstaller ไม่เห็น import โดยตรง
    host='127.0.0.1',
    port=port,
)
```

> **สำคัญ:** เพราะ `app.main` ถูกโหลดผ่าน string ไม่ใช่ `import`  
> PyInstaller จะไม่เห็นโมดูล `app` เลย ถ้าไม่เพิ่ม `collect_submodules("app")` ใน spec file

### `backend/auto_repair_service.spec`
PyInstaller spec file — บอก PyInstaller ว่าต้อง bundle อะไรบ้าง

### `electron/main.js`
Electron main process — เมื่อ app เปิดขึ้นมาจะ:
1. หา port ว่าง (เริ่มจาก 8000)
2. แสดง loading window
3. spawn `resources/backend/backend.exe`
4. poll `/health` ทุก 500ms จนกว่า backend พร้อม
5. เปิด main window โหลด `http://127.0.0.1:{port}`

```javascript
// Path ของ backend.exe ใน packaged app
path.join(process.resourcesPath, 'backend', 'backend.exe')
```

### `electron/package.json` — extraResources
```json
"extraResources": [
  {
    "from": "../backend/dist/backend/",
    "to": "backend/",
    "filter": ["**/*"]
  }
]
```
คำสั่งนี้บอก electron-builder ให้ copy `backend/dist/backend/` ทั้งหมดไปไว้ที่ `resources/backend/` ใน installer

### `backend/app/main.py`
FastAPI app — serve ทั้ง REST API และ React SPA

```python
# Production: serve React build จาก static/
app.mount("/assets", StaticFiles(directory="static/assets"))

@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # React Router catch-all → ส่ง index.html เสมอ
```

---

## PyInstaller Spec File อธิบาย

ไฟล์: `backend/auto_repair_service.spec`

### Data files ที่ bundle เข้าไป

```python
# app/ package — copy โดยตรงเพราะ collect_submodules ใช้ไม่ได้กับ local package
datas.append((str(ROOT / "app"), "app"))

# Thai fonts สำหรับ PDF
datas.append((str(ROOT / "fonts"), "fonts"))

# React frontend build
datas.append((str(ROOT / "static"), "static"))
```

ใน bundle (`_internal/`) จะมีโฟลเดอร์ `app/`, `fonts/`, `static/` ครบ

### Hidden imports — ทำไมถึงต้องระบุ

PyInstaller วิเคราะห์ imports โดย static analysis ปัญหาคือ:

| กรณี | ปัญหา | วิธีแก้ |
|------|-------|---------|
| `uvicorn.run('app.main:app')` | โหลด app module ด้วย string | copy `app/` เป็น `datas` |
| FastAPI/Starlette internals | lazy load ด้วย `importlib` | ระบุใน `hiddenimports` |
| SQLAlchemy dialects | โหลดแบบ dynamic ตาม connection string | ระบุ `sqlalchemy.dialects.sqlite` |

```python
hidden_imports = [
    "uvicorn.lifespan.on",
    "sqlalchemy.dialects.sqlite",
    "sqlalchemy.dialects.sqlite.pysqlite",
    # ... (ดูรายการเต็มใน spec file)
]
```

> **หมายเหตุ:** `collect_submodules("app")` ดูเหมือนจะใช้ได้แต่จริงๆ **ใช้ไม่ได้**  
> เพราะ `app` เป็น local directory ไม่ได้ install ใน venv — ให้ใช้ `datas` แทนเสมอ

### Build mode: one-folder (ไม่ใช่ one-file)

```python
exe = EXE(..., exclude_binaries=True)   # แยก binaries ออกมา
coll = COLLECT(exe, a.binaries, ...)    # รวมทุกอย่างไว้ใน dist/backend/
```

เหตุผล: Electron extract ไฟล์ไปไว้ใน `resources/backend/` ทั้งโฟลเดอร์อยู่แล้ว  
one-file จะช้ากว่าเพราะต้อง extract ทุกครั้งที่เปิดโปรแกรม

### UPX ปิด
```python
upx=False   # UPX ไม่ได้ติดตั้งบนเครื่อง Windows
```

---

## ปัญหาที่พบและวิธีแก้

### ปัญหาที่ 1 — `auto_repair_service.spec` หายไป

**อาการ:** build ล้มเหลวที่ Step 3 ด้วย error ประมาณ:
```
pyinstaller: error: argument specfile/scriptfile: auto_repair_service.spec not found
```

**สาเหตุ:** `.gitignore` มี `*.spec` ทำให้ไฟล์ไม่ถูก commit เข้า git

**วิธีแก้:**
1. สร้าง `backend/auto_repair_service.spec` ใหม่ (ดูไฟล์จริงใน repo)
2. เพิ่ม exception ใน `.gitignore`:
   ```
   *.spec
   !backend/auto_repair_service.spec
   ```

---

### ปัญหาที่ 2 — electron `node_modules` เสียหาย

**อาการ:**
```
Error: Cannot find module '.../@electron/get/dist/cjs/index.js'
```

**สาเหตุ:** `node_modules` ถูก copy มาจาก Linux หรือ install ไม่สมบูรณ์ บน Windows

**วิธีแก้:**
```bat
cd electron
rmdir /s /q node_modules
npm install
```

---

### ปัญหาที่ 3 — Windows Symlink Restriction (สำคัญที่สุด)

**อาการ:**
```
ERROR: Cannot create symbolic link : A required privilege is not held by the client.
C:\...\winCodeSign\darwin\10.12\lib\libcrypto.dylib
```

**สาเหตุ:**  
electron-builder ดาวน์โหลด `winCodeSign-2.6.0.7z` (ชุดเครื่องมือ Windows code signing)  
แต่ภายใน `.7z` มี macOS symlinks (`libcrypto.dylib → libcrypto.1.1.dylib` ฯลฯ)  
Windows ต้องการสิทธิ์พิเศษ "Create Symbolic Links" ถึงจะสร้าง symlink ได้

**Root cause:** เป็น known bug ของ electron-builder บน Windows ที่ไม่มี Developer Mode

**วิธีแก้ถาวร (เลือกอย่างใดอย่างหนึ่ง):**

| วิธี | วิธีทำ |
|------|--------|
| ✅ Developer Mode | Settings → Privacy & security → For developers → Developer Mode **ON** |
| ✅ Run as Admin | คลิกขวา `build.bat` → Run as administrator |

**วิธีแก้ที่ build.bat ทำอัตโนมัติ:**  
Pre-extract `winCodeSign` โดยข้าม darwin symlinks (Windows ไม่ต้องใช้ macOS libs):

```bat
set "SEVENZIP=%ROOT%electron\node_modules\7zip-bin\win\x64\7za.exe"
set "WCSIGN_FINAL=%LOCALAPPDATA%\electron-builder\Cache\winCodeSign\winCodeSign-2.6.0"

:: Extract แบบข้าม darwin/ (macOS symlinks)
"%SEVENZIP%" x -bd -x"!darwin" "winCodeSign-2.6.0.7z" "-o%WCSIGN_FINAL%"
```

Cache ที่ได้จะอยู่ที่:
```
%LOCALAPPDATA%\electron-builder\Cache\winCodeSign\winCodeSign-2.6.0\
├── windows-10\        ← signtool.exe (Windows SDK)
├── windows-6\
├── rcedit-x64.exe
└── ...                ← ไม่มี darwin/ แต่ Windows ไม่ต้องการ
```

---

### ปัญหาที่ 4 — `app` package ไม่ถูก bundle ✅ แก้แล้ว

**อาการ:** ติดตั้ง app แล้วขึ้น popup "เริ่มต้นระบบไม่สำเร็จ ไม่สามารถเริ่มต้น Backend ได้"  
log ว่างเปล่า (0 bytes) เพราะ crash เกิดก่อน logging จะทำงาน  
รัน `backend.exe` ตรงๆ พบ:
```
ModuleNotFoundError: No module named 'app'
[PYI-XXXXX:ERROR] Failed to execute script 'run' due to unhandled exception!
```

**สาเหตุ (ซับซ้อน — บันทึกไว้เพื่อไม่ให้เจออีก):**

`run.py` เรียก uvicorn ด้วย **string** ไม่ใช่ import โดยตรง:
```python
uvicorn.run('app.main:app', ...)   # ← string!
```

PyInstaller ใช้ static analysis หา imports — มันตามได้แค่ `import xxx` จริงๆ  
เมื่อ uvicorn โหลด `app.main` ณ runtime ผ่าน `importlib` ทำให้ `app` package ไม่ถูก bundle เลย

**ความพยายามแรกที่ใช้ไม่ได้:**
```python
# ดูเหมือนจะใช้ได้ แต่จริงๆ return ค่าว่างเงียบๆ
hidden_imports = collect_submodules("app")
```
`collect_submodules` ใช้ไม่ได้กับ local package ที่ **ไม่ได้ install ใน venv** —  
มันหาแค่ package ใน `site-packages` เท่านั้น ไม่ใช่ source directory

**วิธีแก้ที่ถูกต้อง — copy `app/` เข้า bundle โดยตรง:**
```python
# ใน auto_repair_service.spec
datas.append((str(ROOT / "app"), "app"))
```

`app/` จะถูก copy ไปไว้ที่ `_MEIPASS/app/` ใน bundle  
และเพราะ `run.py` ทำ `sys.path.insert(0, sys._MEIPASS)` ตอน frozen  
Python จึงหา `app` เจอเป็น regular package directory

**ยืนยันผลลัพธ์ที่ถูกต้อง — `_internal/app/` ต้องมีครบ:**
```
backend/dist/backend/_internal/app/
├── __init__.py
├── main.py
├── database.py
├── config.py
├── models/
├── routers/
└── schemas/
```

**วิธี diagnose ครั้งหน้า:**  
อย่าดูแค่ log — ให้รัน `backend.exe` ตรงๆ จาก Command Prompt:
```bat
cd "C:\Program Files\Auto Repair Service\resources\backend"
backend.exe --port 8001
```
จะเห็น traceback ชัดเจนใน terminal

---

## วิธี Dev Mode (ไม่ต้อง build)

รันดับเบิ้ลคลิก `start-dev.bat` หรือ:

```bat
start-dev.bat
```

สิ่งที่เปิดขึ้นมา:
1. Python backend บน `http://localhost:8000`
2. Vite dev server (React) บน `http://localhost:5173`
3. Electron window โหลด Vite URL

> Dev mode ไม่ผ่าน PyInstaller — รัน Python ตรงๆ จึงเร็วกว่า และ hot-reload ได้

---

## Output ที่ได้

### ไฟล์ installer
```
electron\dist\Auto Repair Service Setup 1.0.0.exe   (101 MB)
```

### เมื่อผู้ใช้ติดตั้ง
- สามารถเลือก install directory ได้เอง
- สร้าง Desktop shortcut อัตโนมัติ
- สร้าง Start Menu shortcut อัตโนมัติ
- มี Uninstaller ในตัว

### ตำแหน่งข้อมูลผู้ใช้
```
%USERPROFILE%\Pictures\AutoRepairService\     ← รูปถ่ายรถ
%LOCALAPPDATA%\AutoRepairService\backend.log  ← log ถ้า backend crash
```

### Database
SQLite database อยู่ที่:
```
%LOCALAPPDATA%\AutoRepairService\garage.db
```
สร้างอัตโนมัติตอนเปิด app ครั้งแรก ไม่โดน overwrite เมื่ออัพเดตโปรแกรม  
(ดู `backend/app/database.py`)

---

## Troubleshooting เพิ่มเติม

### Build สำเร็จแต่เปิด app ไม่ขึ้น
ดู log ที่:
```
%LOCALAPPDATA%\AutoRepairService\backend.log
```

### PyInstaller ใช้เวลานานมาก
ปกติ 3–8 นาที ขึ้นกับ CPU เป็นเรื่องปกติ

### electron-builder ดาวน์โหลด nsis ทุกครั้ง
ครั้งแรกจะดาวน์โหลด nsis (~1.3MB) และ nsis-resources (~731KB)  
ครั้งต่อไปจะ cache ไว้ที่ `%LOCALAPPDATA%\electron-builder\Cache\nsis\`

### ต้อง rebuild หลัง code เปลี่ยน
- แก้ frontend อย่างเดียว → รัน Step 1–2–5 ใหม่
- แก้ backend อย่างเดียว → รัน Step 1–2–3–5 ใหม่ (PyInstaller ต้อง rebuild)
- แก้ทั้งคู่ → รัน `build.bat` ใหม่ทั้งหมด
