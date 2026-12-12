# คู่มือ Build และติดตั้ง Auto Repair Service

## ภาพรวม

```
Windows PC (สำหรับ build)
├── ติดตั้ง Prerequisites
├── รัน build.bat
└── ได้ไฟล์ "Auto Repair Service Setup 1.0.0.exe"
         ↓
นำ .exe ไปแจกจ่าย / ติดตั้งบนเครื่องอู่
```

---

## ส่วนที่ 1 — เตรียม Build Machine (ทำครั้งเดียว)

### 1.1 ติดตั้ง Python 3.12

1. ไปที่ https://www.python.org/downloads/
2. ดาวน์โหลด **Python 3.12.x** (Windows installer 64-bit)
3. รัน installer → **ติ๊ก "Add Python to PATH"** ก่อนกด Install
4. ตรวจสอบ: เปิด Command Prompt แล้วพิมพ์
   ```
   python --version
   ```
   ต้องขึ้น `Python 3.12.x`

### 1.2 ติดตั้ง Node.js

1. ไปที่ https://nodejs.org/
2. ดาวน์โหลด **LTS version** (Windows installer 64-bit)
3. รัน installer → กด Next ไปเรื่อยๆ (ค่า default ใช้ได้)
4. ตรวจสอบ:
   ```
   node --version
   npm --version
   ```

### 1.3 ติดตั้ง Git

1. ไปที่ https://git-scm.com/download/win
2. ดาวน์โหลดและรัน installer → กด Next ไปเรื่อยๆ

---

## ส่วนที่ 2 — เตรียม Source Code

### 2.1 Clone โปรเจ็ค

เปิด **Command Prompt** หรือ **Git Bash** แล้วรัน:

```bash
git clone https://github.com/KittipoomNaknut/garage-management-system.git
cd garage-management-system
```

> ถ้าไม่มี Git ให้ดาวน์โหลด ZIP จาก GitHub แล้วแตกไฟล์แทน

### 2.2 ตั้งค่า Git Line Endings (สำคัญมาก)

ทำ **ครั้งเดียวหลัง clone** — ป้องกัน `.bat` ไฟล์พังเพราะ line ending ผิด:

```bash
git config core.autocrlf true
```

จากนั้น checkout ใหม่ให้ git แปลงไฟล์:

```bash
git rm --cached -r .
git reset --hard
```

> **ทำไมต้องทำ:** โค้ดพัฒนาบน Linux (LF endings) แต่ Windows cmd.exe ต้องการ CRLF endings  
> ถ้าข้ามขั้นตอนนี้ `build.bat` จะดับทันทีหลังแสดง prerequisites โดยไม่มี error message

### 2.3 เตรียม App Icon (จำเป็น)

วางไฟล์ icon ใน `electron/assets/`:
- `icon.ico` — ขนาด 256×256 px (Windows)
- `icon.png` — ขนาด 512×512 px (optional)

> **สร้าง icon.ico ง่ายๆ:** ไปที่ https://convertio.co/png-ico/ → อัพโหลด PNG → ดาวน์โหลด ICO

> ถ้ายังไม่มี icon ให้ลบบรรทัด `"icon": "assets/icon.ico"` ออกจาก `electron/package.json` ก่อน แล้วค่อยเพิ่มทีหลัง

---

## ส่วนที่ 3 — Build

### 3.1 รัน build.bat

ดับเบิลคลิก **`build.bat`** ที่ root ของโปรเจ็ค

หรือเปิด Command Prompt แล้วรัน:
```
build.bat
```

สคริปต์จะทำทุกอย่างอัตโนมัติ 5 ขั้นตอน:

```
[1/5] Building React frontend...        ← npm run build
[2/5] Copying static files to backend...← copy dist/ → backend/static/
[3/5] Building Python backend...        ← pyinstaller (ใช้เวลา 3-5 นาที)
[4/5] Installing Electron dependencies...← npm install
[5/5] Building Windows installer...     ← electron-builder
```

> ⚠️ ครั้งแรกอาจใช้เวลา **10-20 นาที** (ดาวน์โหลด dependencies)
> ครั้งต่อไปเร็วกว่ามาก (~3-5 นาที)

### 3.2 ผลลัพธ์

เมื่อ build สำเร็จจะได้ไฟล์:
```
electron/dist/Auto Repair Service Setup 1.0.0.exe
```

---

## ส่วนที่ 4 — ติดตั้งบนเครื่องอู่

### 4.1 นำ .exe ไปติดตั้ง

1. copy ไฟล์ `Auto Repair Service Setup 1.0.0.exe` ไปยังเครื่องที่ต้องการ (USB / share folder)
2. ดับเบิลคลิก → Windows อาจถามว่า "Do you want to allow this app to make changes?" → กด **Yes**
3. กด **Next** → เลือก path ติดตั้ง (ค่า default: `C:\Program Files\Auto Repair Service`)
4. กด **Install** → รอสักครู่
5. กด **Finish**

### 4.2 เปิดใช้งาน

- ดับเบิลคลิก **shortcut บน Desktop** "Auto Repair Service"
- หรือ Start Menu → "Auto Repair Service"

ระบบจะเปิดหน้าต่างโหลด (**กำลังเริ่มต้นระบบ**) สัก 3-5 วินาที แล้วแอปจะเปิดขึ้นมา

### 4.3 ข้อมูลที่เก็บในเครื่อง

| ข้อมูล | ที่เก็บ |
|--------|--------|
| ฐานข้อมูล (garage.db) | `C:\Users\{ชื่อ}\AppData\Local\AutoRepairService\` |
| รูปภาพ | `C:\Users\{ชื่อ}\Pictures\AutoRepairService\` |
| Log ไฟล์ | `C:\Users\{ชื่อ}\AppData\Local\AutoRepairService\backend.log` |

> ✅ ข้อมูลจะ **ไม่หายไป** เมื่ออัพเดตหรือถอนติดตั้งแล้วติดตั้งใหม่

---

## ส่วนที่ 5 — อัพเดตโปรแกรม

เมื่อมีการแก้ไขโค้ด:

1. `git pull` (ดึงโค้ดใหม่)
2. รัน `build.bat` ใหม่
3. ได้ไฟล์ Setup .exe ใหม่ → นำไปติดตั้งทับเครื่องเดิมได้เลย
4. ข้อมูลใน AppData ยังอยู่ครบ

---

## แก้ปัญหาที่พบบ่อย

### `python` ไม่พบ
→ ติดตั้ง Python 3.12 ใหม่ และ**ติ๊ก "Add Python to PATH"**

### PyInstaller ล้มเหลว: `ModuleNotFoundError`
→ เปิด Command Prompt แล้วรัน:
```
cd backend
venv\Scripts\activate
pip install -r requirements.txt
pyinstaller auto_repair_service.spec --noconfirm --clean
```
ดู error message แล้วเพิ่ม package ที่ขาดใน `requirements.txt`

### Electron build ล้มเหลว: icon ไม่พบ
→ วาง `icon.ico` ใน `electron/assets/` หรือลบบรรทัด icon ออกจาก `package.json`

### แอปเปิดแล้วค้างที่ "กำลังเริ่มต้นระบบ"
→ ดู log ที่ `%APPDATA%\Local\AutoRepairService\backend.log`

### Windows Defender บล็อก installer
→ คลิก **"More info"** → **"Run anyway"**
(เกิดขึ้นเพราะ installer ไม่ได้ signed ด้วย code signing certificate)
