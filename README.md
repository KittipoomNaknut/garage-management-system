<div align="center">

<img src="docs/screenshots/banner.jpg" alt="Garage Management — ดูแลรถทุกคันในอู่ได้ง่ายในที่เดียว" width="100%">

# Garage Management

**ระบบจัดการอู่ซ่อมรถ ดูแลรถทุกคันในอู่ได้ง่ายในที่เดียว**<br>
รับรถ ติดตามงานซ่อม ถ่ายรูปจากมือถือ และออกใบเสร็จ จบในโปรแกรมเดียวบน Windows

<p>
  <img alt="Windows" src="https://img.shields.io/badge/Windows-desktop-202024?style=for-the-badge&logo=windows&logoColor=FFC81F">
  <img alt="Works offline" src="https://img.shields.io/badge/works-offline-202024?style=for-the-badge&labelColor=FFC81F">
  <img alt="License" src="https://img.shields.io/badge/license-PolyForm_Noncommercial-202024?style=for-the-badge">
</p>
<p>
  <img alt="React" src="https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61DAFB">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-0F172A?logo=tailwindcss&logoColor=38BDF8">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python_3.12-3776AB?logo=python&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-47848F?logo=electron&logoColor=white">
</p>

[ภาพหน้าจอ](#ภาพหน้าจอ) · [ฟีเจอร์](#ฟีเจอร์) · [เริ่มใช้งาน](#เริ่มใช้งาน) · [ความปลอดภัย](#ความปลอดภัย) · [ซื้อ license](#ซื้อ-license-เชิงพาณิชย์)

</div>

---

## ทำไมต้อง Garage Management

<table>
  <tr>
    <td width="50%" valign="top"><b>เห็นทุกคันในอู่ในหน้าเดียว</b><br>บอร์ดงานแยกตามขั้น รอตรวจ → รออะไหล่ → กำลังซ่อม → รอรับรถ กดส่งต่อได้ในคลิกเดียว รถที่ค้างเกิน 7 วันขึ้นสีแดงให้เห็นทันที</td>
    <td width="50%" valign="top"><b>ช่างถ่ายรูปจากมือถือได้เลย</b><br>สแกน QR ที่หน้างาน แล้วถ่ายรูปเข้างานนั้นทันที ไม่ต้องส่งไลน์หรือโอนไฟล์</td>
  </tr>
  <tr>
    <td valign="top"><b>3 โหมดสำหรับ 3 คนใช้</b><br>หน้าร้าน ช่าง และจอทีวีในอู่ ใช้โปรแกรมเดียวกัน แต่ละเครื่องจำโหมดของตัวเอง</td>
    <td valign="top"><b>ข้อมูลอยู่ในเครื่องร้าน</b><br>ไม่ต้องต่ออินเทอร์เน็ต ไม่มีเซิร์ฟเวอร์ภายนอก ข้อมูลลูกค้าไม่ออกจากร้าน</td>
  </tr>
</table>

## ภาพหน้าจอ

<table>
  <tr>
    <td colspan="2">
      <img src="docs/screenshots/dashboard.jpg" alt="บอร์ดงานซ่อม">
      <p align="center"><b>หน้าร้าน</b> · บอร์ดงานซ่อม สรุปจำนวนรถแต่ละขั้น และรถที่ค้างนาน</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/tech.jpg" alt="โหมดช่าง">
      <p align="center"><b>โหมดช่าง</b> · ปุ่มใหญ่ ส่งงานต่อในแตะเดียว</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/display.jpg" alt="จอในอู่">
      <p align="center"><b>จอในอู่</b> · บอร์ดเต็มจอสำหรับทีวี อัปเดตเองทุก 30 วินาที</p>
    </td>
  </tr>
  <tr>
    <td width="62%">
      <img src="docs/screenshots/modes.jpg" alt="เลือกโหมดการใช้งาน">
      <p align="center"><b>เลือกโหมด</b> · ตั้งครั้งเดียว เครื่องจำไว้ให้</p>
    </td>
    <td width="38%" align="center">
      <img src="docs/screenshots/mobile-upload.png" alt="อัปโหลดรูปจากมือถือ" width="72%">
      <p align="center"><b>มือถือ</b> · สแกน QR แล้วถ่ายรูปเข้างาน</p>
    </td>
  </tr>
</table>

<sub>ข้อมูลในภาพเป็นข้อมูลตัวอย่าง · หน้าแนะนำแบบเว็บหน้าเดียวอยู่ที่ [`showcase/`](showcase/)</sub>

## ฟีเจอร์

**งานซ่อม**
- ใบรับรถ: ข้อมูลลูกค้า รถ เลขไมล์ หน้าปัดระดับน้ำมัน และ checklist ตรวจสภาพ
- ข้อมูลประกัน: บริษัท เลขเคลม และกรมธรรม์ สำหรับอู่เคลมประกัน
- บอร์ดงานตามขั้นตอน พร้อมนับวันที่รถอยู่ในอู่

**รูปภาพ**
- แยกประเภท: ก่อนซ่อม จุดเสียหายตามเคลม รายการเพิ่มเติม ระหว่างซ่อม และหลังซ่อม
- อัปโหลดจากมือถือผ่าน QR โดยแต่ละงานมี token ของตัวเอง

**เงินและเอกสาร**
- ค่าแรงและอะไหล่ คำนวณส่วนลด ค่าใช้จ่ายอื่น และ VAT ให้อัตโนมัติ
- ใบเสร็จรับเงินและใบรับรถเป็น PDF ภาษาไทย

**ข้อมูล**
- ลูกค้า รถ และช่าง พร้อมประวัติการซ่อมของรถแต่ละคัน
- ตั้งค่าชื่อร้าน ที่อยู่ เลขภาษี อัตรา VAT และโฟลเดอร์เก็บรูป

## เริ่มใช้งาน

**ติดตั้งบน Windows:** build ตัวติดตั้ง `.exe` ตาม [BUILD.md](BUILD.md) แล้วติดตั้งได้เลย ครั้งแรกที่เปิด Windows Firewall จะถาม ให้กดอนุญาตสำหรับเครือข่าย Private เพื่อให้มือถือในร้านส่งรูปเข้ามาได้

**รันแบบ development:**

```bash
./start-dev.sh        # Linux / macOS
start-dev.bat         # Windows
```

| | |
|---|---|
| Frontend | http://localhost:5173 |
| Backend + เอกสาร API | http://localhost:8000/docs |
| ข้อมูลตัวอย่าง | `cd backend && python seed_data.py` |
| Test | `cd backend && pip install pytest httpx && python -m pytest tests -q` |

ขั้นตอนติดตั้งแบบละเอียดอยู่ใน [INSTALL.md](INSTALL.md)

<details>
<summary><b>เทคโนโลยีและโครงสร้างข้อมูล</b></summary>

<br>

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, ฟอนต์ Prompt (ฝังในแอป) |
| Backend | Python 3.12+, FastAPI, SQLAlchemy, SQLite, ReportLab |
| Desktop | Electron, ตัวติดตั้ง NSIS, backend bundle ด้วย PyInstaller |

ข้อมูลเก็บในเครื่องทั้งหมด:
- ฐานข้อมูล: `%LOCALAPPDATA%\AutoRepairService\garage.db`
- รูปภาพ: `~/Pictures/AutoRepairService`

```
customers ──< vehicles ──< job_orders ──< photos
                                      ──< documents
                                      ──< parts_requisitions ──< parts_requisition_items
                                      ──< labor_items
                           technicians >──< job_orders
app_config  (key-value settings)
```

</details>

## ความปลอดภัย

| ใคร | เข้าถึงอะไรได้ |
|---|---|
| เครื่องที่ติดตั้งโปรแกรม | ทุกส่วน |
| มือถือหรือเครื่องอื่นใน LAN | เฉพาะหน้าอัปโหลดรูป และต้องมี token ของงานนั้นจาก QR |

- **ไม่มีระบบ login** เพราะออกแบบให้ใช้ภายในร้าน **ห้ามเปิด port ของโปรแกรมออกอินเทอร์เน็ต**
- token ใน QR ไม่มีวันหมดอายุ ถ้าต้องการยกเลิกทั้งหมด ให้ลบแถว `mobile_token_secret` ในตาราง `app_config`
- แจ้งช่องโหว่ได้ตาม [SECURITY.md](SECURITY.md)

## ซื้อ license เชิงพาณิชย์

ใช้ฟรีเพื่อการเรียนรู้หรือใช้งานที่ไม่ใช่เชิงพาณิชย์ ภายใต้ [PolyForm Noncommercial 1.0.0](LICENSE.md)

**ถ้าจะใช้ในอู่ ในธุรกิจ หรือนำไปติดตั้งให้ลูกค้า ต้องซื้อ license เชิงพาณิชย์** ซึ่งให้สิทธิ์:
- ใช้งานในอู่หรือธุรกิจของคุณ
- แก้ไขโค้ดได้
- ติดตั้งให้ลูกค้าของคุณ

ติดต่อผ่าน GitHub: [@KittipoomNaknut](https://github.com/KittipoomNaknut)

---

<div align="center">
<sub>Copyright © Kittipoom Naknut · ฟอนต์ Noto Sans Thai, Prompt, Bai Jamjuree และ IBM Plex Mono ใช้ภายใต้ <a href="backend/fonts/OFL.txt">SIL Open Font License 1.1</a></sub>
</div>
