# Garage Management System — ระบบจัดการอู่ซ่อมรถยนต์

ระบบจัดการงานซ่อมสำหรับอู่รถยนต์และอู่เคลมประกัน
- ติดตั้งบน Windows เป็นโปรแกรม desktop (Electron) และไม่ต้องต่ออินเทอร์เน็ตตอนใช้งาน
- ช่างใช้มือถือในร้านถ่ายรูปรถผ่าน QR code ได้

> **License:** ใช้ฟรีเพื่อการเรียนรู้หรือใช้งานที่ไม่ใช่เชิงพาณิชย์ ภายใต้ [PolyForm Noncommercial 1.0.0](LICENSE.md)
> **ถ้าจะใช้ในธุรกิจหรือนำไปขายต่อ ต้องซื้อ license เชิงพาณิชย์** (ดู [การซื้อ license](#การซื้อ-license-เชิงพาณิชย์))

---

## ✨ ฟีเจอร์

| ส่วน | รายละเอียด |
|---|---|
| **Dashboard** | Kanban แสดงรถที่อยู่ในอู่ แยกตามสถานะ: รอตรวจ → รออะไหล่ → กำลังซ่อม → รอรับรถ |
| **ใบรับรถ (Job Order)** | ข้อมูลลูกค้า รถ เลขไมล์ ระดับน้ำมัน checklist ตรวจสภาพ และข้อมูลประกัน (บริษัท เลขเคลม กรมธรรม์) |
| **ลูกค้า / รถ / ช่าง** | จัดการข้อมูลและดูประวัติการซ่อมของรถแต่ละคัน |
| **รูปภาพ** | แยกประเภทรูป: ก่อนซ่อม จุดเสียหายตามเคลม รายการเพิ่มเติม ระหว่างซ่อม และหลังซ่อม |
| **อัปโหลดจากมือถือ** | สแกน QR แล้วถ่ายรูปส่งเข้างานได้ทันที โดยแต่ละลิงก์มี token เฉพาะงานนั้น |
| **ค่าแรง / อะไหล่** | คำนวณส่วนลด ค่าใช้จ่ายอื่น และ VAT อัตโนมัติ |
| **เอกสาร PDF** | ใบเสร็จรับเงินและใบรับรถออก ใช้ฟอนต์ไทย Noto Sans Thai |
| **ตั้งค่า** | ชื่อร้าน ที่อยู่ เลขภาษี อัตรา VAT และโฟลเดอร์เก็บรูป |

## 🧱 เทคโนโลยี

| ส่วน | เทคโนโลยี |
|---|---|
| Backend | Python 3.12+, FastAPI, SQLAlchemy, SQLite, ReportLab |
| Frontend | React, Vite, Tailwind CSS |
| Desktop | Electron และตัวติดตั้ง NSIS สำหรับ Windows (backend ถูก bundle ด้วย PyInstaller) |

ข้อมูลทั้งหมดเก็บในเครื่อง:
- ฐานข้อมูล: `%LOCALAPPDATA%\AutoRepairService\garage.db`
- รูปภาพ: `~/Pictures/AutoRepairService`

## 🚀 เริ่มใช้งาน (Development)

```bash
# Linux / macOS
./start-dev.sh

# Windows
start-dev.bat
```

- Backend รันที่ `http://localhost:8000` (เอกสาร API อยู่ที่ `/docs`)
- Frontend รันที่ `http://localhost:5173`
- ใส่ข้อมูลตัวอย่าง: `cd backend && python seed_data.py`
- รัน test: `cd backend && pip install pytest httpx && python -m pytest tests -q`

ขั้นตอนติดตั้งแบบละเอียดอยู่ใน [INSTALL.md](INSTALL.md) และการ build ตัวติดตั้ง `.exe` อยู่ใน [BUILD.md](BUILD.md)

## 🗄️ โครงสร้างข้อมูล

```
customers ──< vehicles ──< job_orders ──< photos
                                      ──< documents
                                      ──< parts_requisitions ──< parts_requisition_items
                                      ──< labor_items
                           technicians >──< job_orders
app_config  (key-value settings)
```

## 🔒 ความปลอดภัย

| ผู้ใช้ | สิทธิ์ |
|---|---|
| เครื่องที่ติดตั้งโปรแกรม (`localhost`) | เข้าถึงได้ทุกส่วน |
| อุปกรณ์อื่นใน LAN (มือถือ) | เรียกได้เฉพาะหน้าอัปโหลดรูป และต้องมี token ของงานนั้นจาก QR |

- **ไม่มีระบบ login:** ออกแบบให้ใช้ในเครื่องเดียวภายในร้าน **ห้ามเปิด port ของโปรแกรมออกอินเทอร์เน็ต**
- token ใน QR ไม่มีวันหมดอายุ ถ้าต้องการยกเลิก token ทั้งหมด ให้ลบแถว `mobile_token_secret` ในตาราง `app_config`

## 💼 การซื้อ license เชิงพาณิชย์

license เชิงพาณิชย์ให้สิทธิ์ดังนี้:
- ใช้งานในอู่หรือธุรกิจของคุณ
- แก้ไขโค้ดได้
- ติดตั้งให้ลูกค้าของคุณ

ติดต่อซื้อผ่าน GitHub: [@KittipoomNaknut](https://github.com/KittipoomNaknut)

---

Copyright © Kittipoom Naknut
ฟอนต์ Noto Sans Thai ใช้ภายใต้ [SIL Open Font License 1.1](backend/fonts/OFL.txt)
