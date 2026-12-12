"""
PDF generation router — ใบเสร็จ & ใบรับรถออก
ใช้ reportlab + Noto Sans Thai (bundled กับระบบ)
"""
import io
from xml.sax.saxutils import escape
from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, joinedload

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Table, TableStyle,
    Spacer, HRFlowable, KeepTogether,
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from ..database import get_db
from ..models.job_order import JobOrder
from ..models.vehicle import Vehicle
from ..models.customer import Customer
from ..models.labor_item import LaborItem
from ..models.parts_requisition import PartsRequisition
from ..models.app_config import ConfigKey
from ..config import get_config
from ..totals import compute_totals

router = APIRouter(prefix="/pdf", tags=["pdf"])

# ─── Font Registration ────────────────────────────────────────────────────────

import sys as _sys

def _find_font(filename: str) -> Path:
    """หา font file — รองรับ dev, PyInstaller bundle, และ Windows"""
    # 1. PyInstaller bundle: fonts/ อยู่ใน _MEIPASS
    if getattr(_sys, 'frozen', False):
        return Path(_sys._MEIPASS) / "fonts" / filename

    # 2. fonts/ ใน backend directory (bundled with project)
    project_fonts = Path(__file__).resolve().parent.parent.parent / "fonts"
    if (project_fonts / filename).exists():
        return project_fonts / filename

    # 3. Linux system fonts fallback
    linux_path = Path("/usr/share/fonts/noto") / filename
    if linux_path.exists():
        return linux_path

    raise FileNotFoundError(f"ไม่พบ font: {filename}")

_fonts_registered = False

def register_fonts():
    global _fonts_registered
    if _fonts_registered:
        return
    # เดิมมี fallback TTFont("Thai", "Helvetica") ซึ่ง crash เองเพราะ Helvetica ไม่ใช่ไฟล์ .ttf
    # ให้ FileNotFoundError ขึ้นไปตรงๆ จะได้รู้ว่า font หาย
    pdfmetrics.registerFont(TTFont("Thai",     str(_find_font("NotoSansThai-Regular.ttf"))))
    pdfmetrics.registerFont(TTFont("ThaiBold", str(_find_font("NotoSansThai-Bold.ttf"))))
    _fonts_registered = True


# ─── Styles ───────────────────────────────────────────────────────────────────

RED   = colors.HexColor("#202024")   # charcoal accent (matches app theme)
GRAY  = colors.HexColor("#6b7280")
LGRAY = colors.HexColor("#f3f4f6")
BLACK = colors.black
WHITE = colors.white

def styles():
    register_fonts()
    return {
        "h1":    ParagraphStyle("h1",    fontName="ThaiBold", fontSize=18, textColor=BLACK, leading=22),
        "h2":    ParagraphStyle("h2",    fontName="ThaiBold", fontSize=13, textColor=BLACK, leading=18),
        "h3":    ParagraphStyle("h3",    fontName="ThaiBold", fontSize=10, textColor=GRAY,  leading=14),
        "body":  ParagraphStyle("body",  fontName="Thai",     fontSize=10, textColor=BLACK, leading=14),
        "small": ParagraphStyle("small", fontName="Thai",     fontSize=8.5, textColor=GRAY, leading=12),
        "bold":  ParagraphStyle("bold",  fontName="ThaiBold", fontSize=10, textColor=BLACK, leading=14),
        "red":   ParagraphStyle("red",   fontName="ThaiBold", fontSize=10, textColor=RED,   leading=14),
        "mono":  ParagraphStyle("mono",  fontName="Thai",     fontSize=10, textColor=BLACK, leading=14),
        "right": ParagraphStyle("right", fontName="Thai",     fontSize=10, textColor=BLACK, leading=14, alignment=2),
        "rbold": ParagraphStyle("rbold", fontName="ThaiBold", fontSize=10, textColor=BLACK, leading=14, alignment=2),
        "center":ParagraphStyle("center",fontName="Thai",     fontSize=10, textColor=BLACK, leading=14, alignment=1),
        "cbold": ParagraphStyle("cbold", fontName="ThaiBold", fontSize=11, textColor=BLACK, leading=16, alignment=1),
    }


# ─── Helpers ──────────────────────────────────────────────────────────────────

def fmt(n):
    return f"{float(n or 0):,.2f}"

def date_th(dt):
    if not dt:
        return "—"
    MONTHS = ["","ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.",
              "ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."]
    d = dt if isinstance(dt, datetime) else datetime.fromisoformat(str(dt))
    return f"{d.day} {MONTHS[d.month]} {d.year + 543}"

def p(text, style_key, st):
    # Paragraph อ่าน markup แบบ XML — ข้อความผู้ใช้ที่มี & หรือ < ทำให้ PDF พัง (500)
    return Paragraph(escape(str(text or "—")), st[style_key])

def table_style_base():
    return [
        ("FONTNAME",   (0,0), (-1,-1), "Thai"),
        ("FONTNAME",   (0,0), (-1, 0), "ThaiBold"),
        ("FONTSIZE",   (0,0), (-1,-1), 9.5),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING",   (0,0), (-1,-1), 6),
        ("RIGHTPADDING",  (0,0), (-1,-1), 6),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [WHITE, LGRAY]),
        ("BACKGROUND",  (0,0), (-1, 0), colors.HexColor("#1f2937")),
        ("TEXTCOLOR",   (0,0), (-1, 0), WHITE),
        ("LINEBELOW",   (0,0), (-1, 0), 0.5, GRAY),
        ("GRID",        (0,0), (-1,-1), 0.3, colors.HexColor("#e5e7eb")),
        ("VALIGN",      (0,0), (-1,-1), "MIDDLE"),
    ]


# ─── Fetch helpers ────────────────────────────────────────────────────────────

def get_job_full(job_id: int, db: Session) -> JobOrder:
    job = db.query(JobOrder).options(
        joinedload(JobOrder.vehicle).joinedload(Vehicle.customer),
        joinedload(JobOrder.labor_items),
        joinedload(JobOrder.parts_requisitions).joinedload(PartsRequisition.items),
    ).filter(JobOrder.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="ไม่พบ Job Order")
    return job

def get_customer(job: JobOrder, db: Session):
    if job.vehicle and job.vehicle.customer_id:
        return db.query(Customer).filter(Customer.id == job.vehicle.customer_id).first()
    return None

def get_shop_info(db: Session) -> dict:
    return {
        "name":    get_config(db, ConfigKey.SHOP_NAME,    "ร้านซ่อมรถ"),
        "address": get_config(db, ConfigKey.SHOP_ADDRESS, ""),
        "phone":   get_config(db, ConfigKey.SHOP_PHONE,   ""),
        "tax_id":  get_config(db, ConfigKey.SHOP_TAX_ID,  ""),
    }


# ─── Build Receipt PDF ────────────────────────────────────────────────────────

def build_receipt(job: JobOrder, customer, buf: io.BytesIO, shop: dict = None):
    register_fonts()
    st = styles()
    shop = shop or {}
    v  = job.vehicle or type("V", (), {
        "license_plate":"", "brand":"", "model":"", "color":"",
        "chassis_no":"", "year":None, "province_reg":""
    })()

    W, H = A4
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        leftMargin=18*mm, rightMargin=18*mm,
        topMargin=15*mm, bottomMargin=20*mm,
    )

    story = []

    # ── Shop header ──
    story.append(p(shop.get("name", "ร้านซ่อมรถ"), "h1", st))
    if shop.get("address"):
        story.append(p(shop["address"], "small", st))
    if shop.get("phone"):
        story.append(p(f"โทร: {shop['phone']}", "small", st))
    if shop.get("tax_id"):
        story.append(p(f"เลขภาษี: {shop['tax_id']}", "small", st))
    story.append(p("ใบเสร็จรับเงิน / Receipt", "cbold", st))
    story.append(HRFlowable(width="100%", thickness=1.5, color=RED, spaceAfter=6))

    # ── Meta row ──
    meta_data = [[
        p(f"เลขที่: {job.job_no}", "bold", st),
        p(f"วันที่: {date_th(job.date_in)}", "right", st),
    ]]
    meta_tbl = Table(meta_data, colWidths=[(W-36*mm)*0.5]*2)
    meta_tbl.setStyle(TableStyle([
        ("TOPPADDING",    (0,0),(-1,-1), 0),
        ("BOTTOMPADDING", (0,0),(-1,-1), 4),
        ("LEFTPADDING",   (0,0),(-1,-1), 0),
        ("RIGHTPADDING",  (0,0),(-1,-1), 0),
    ]))
    story.append(meta_tbl)
    story.append(Spacer(1, 4))

    # ── Customer / Vehicle info box ──
    cname = f"{customer.first_name} {customer.last_name}" if customer else "—"
    cphone = (customer.phone or "—") if customer else "—"
    car = " ".join(filter(None, [v.brand, v.model])) or "—"

    info_rows = [
        [p("ข้อมูลลูกค้า / รถ", "h3", st), ""],
        [p("ชื่อลูกค้า", "small", st), p(cname, "bold", st)],
        [p("เบอร์โทร", "small", st), p(cphone, "body", st)],
        [p("ทะเบียนรถ", "small", st), p(v.license_plate or "—", "mono", st)],
        [p("ยี่ห้อ / รุ่น", "small", st), p(car, "body", st)],
    ]
    if job.insurance_company:
        info_rows.append([p("บริษัทประกัน", "small", st), p(job.insurance_company, "body", st)])
    if job.claim_no:
        info_rows.append([p("เลขที่เคลม", "small", st), p(job.claim_no, "mono", st)])

    info_tbl = Table(info_rows, colWidths=[30*mm, (W-36*mm-30*mm)])
    info_tbl.setStyle(TableStyle([
        ("BACKGROUND",    (0,0),(-1, 0), LGRAY),
        ("SPAN",          (0,0),(-1, 0)),
        ("FONTNAME",      (0,0),(-1,-1), "Thai"),
        ("FONTSIZE",      (0,0),(-1,-1), 9.5),
        ("TOPPADDING",    (0,0),(-1,-1), 3),
        ("BOTTOMPADDING", (0,0),(-1,-1), 3),
        ("LEFTPADDING",   (0,0),(-1,-1), 6),
        ("RIGHTPADDING",  (0,0),(-1,-1), 6),
        ("BOX",           (0,0),(-1,-1), 0.5, GRAY),
        ("LINEBELOW",     (0,0),(-1, 0), 0.5, GRAY),
        ("TEXTCOLOR",     (0,1), (0,-1), GRAY),
        ("VALIGN",        (0,0),(-1,-1), "MIDDLE"),
    ]))
    story.append(info_tbl)
    story.append(Spacer(1, 8))

    col_w = W - 36*mm

    # ── Labor items ──
    if job.labor_items:
        story.append(p("รายการค่าแรง", "h3", st))
        story.append(Spacer(1, 3))
        labor_data = [["#", "รายการ", "ราคา (บาท)"]]
        for i, item in enumerate(sorted(job.labor_items, key=lambda x: (x.sort_order, x.id)), 1):
            labor_data.append([
                Paragraph(str(i), ParagraphStyle("n", fontName="Thai", fontSize=9, textColor=GRAY, leading=13)),
                p(item.description, "body", st),
                Paragraph(fmt(item.garage_price), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13)),
            ])
        # subtotal row
        labor_data.append([
            "", p("รวมค่าแรง", "bold", st),
            Paragraph(fmt(compute_totals(job)["labor"]), ParagraphStyle("rb", fontName="ThaiBold", fontSize=9.5, alignment=2, leading=13)),
        ])
        labor_tbl = Table(labor_data, colWidths=[10*mm, col_w - 10*mm - 32*mm, 32*mm])
        ts = table_style_base()
        ts += [
            ("ALIGN",      (2,0), (2,-1), "RIGHT"),
            ("BACKGROUND", (0,-1),(-1,-1), LGRAY),
            ("FONTNAME",   (0,-1),(-1,-1), "ThaiBold"),
            ("LINEABOVE",  (0,-1),(-1,-1), 0.5, GRAY),
        ]
        labor_tbl.setStyle(TableStyle(ts))
        story.append(KeepTogether(labor_tbl))
        story.append(Spacer(1, 8))

    # ── Parts items ──
    all_parts = [item for req in job.parts_requisitions for item in req.items]
    if all_parts:
        story.append(p("รายการอะไหล่", "h3", st))
        story.append(Spacer(1, 3))
        parts_data = [["#", "รายการ", "จำนวน", "หน่วย", "ราคา/หน่วย", "รวม"]]
        for i, item in enumerate(all_parts, 1):
            total = (item.unit_price or 0) * (item.qty or 1)
            parts_data.append([
                Paragraph(str(i), ParagraphStyle("n", fontName="Thai", fontSize=9, textColor=GRAY, leading=13)),
                p(item.part_name, "body", st),
                Paragraph(str(item.qty), ParagraphStyle("c", fontName="Thai", fontSize=9.5, alignment=1, leading=13)),
                p(item.unit or "—", "small", st),
                Paragraph(fmt(item.unit_price), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13)),
                Paragraph(fmt(total), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13)),
            ])
        parts_data.append([
            "", p("รวมค่าอะไหล่", "bold", st), "", "",
            "",
            Paragraph(fmt(compute_totals(job)["parts"]), ParagraphStyle("rb", fontName="ThaiBold", fontSize=9.5, alignment=2, leading=13)),
        ])
        cw = [10*mm, col_w - 10*mm - 14*mm - 14*mm - 28*mm - 28*mm, 14*mm, 14*mm, 28*mm, 28*mm]
        parts_tbl = Table(parts_data, colWidths=cw)
        ts = table_style_base()
        ts += [
            ("ALIGN",   (2,0),(2,-1), "CENTER"),
            ("ALIGN",   (4,0),(5,-1), "RIGHT"),
            ("BACKGROUND", (0,-1),(-1,-1), LGRAY),
            ("FONTNAME",   (0,-1),(-1,-1), "ThaiBold"),
            ("LINEABOVE",  (0,-1),(-1,-1), 0.5, GRAY),
            ("SPAN",    (1,-1),(4,-1)),
        ]
        parts_tbl.setStyle(TableStyle(ts))
        story.append(KeepTogether(parts_tbl))
        story.append(Spacer(1, 8))

    # ── Summary ──
    t = compute_totals(job)
    labor, parts, other, disc = t["labor"], t["parts"], t["other"], t["discount"]
    vat_r, sub, vat_a, grand = t["vat_rate"], t["subtotal"], t["vat"], t["grand"]

    sum_rows = [
        ["ค่าแรงรวม",           fmt(labor)],
        ["ค่าอะไหล่รวม",        fmt(parts)],
    ]
    if other > 0:
        sum_rows.append(["ค่าอื่นๆ", fmt(other)])
    if disc > 0:
        sum_rows.append([f"ส่วนลด", f"- {fmt(disc)}"])
    sum_rows += [
        ["ยอดก่อน VAT",         fmt(sub)],
        [f"ภาษีมูลค่าเพิ่ม {vat_r:.0f}%", fmt(vat_a)],
    ]

    sum_data = []
    for label, value in sum_rows:
        sum_data.append([
            Paragraph(label, ParagraphStyle("sl", fontName="Thai", fontSize=9.5, textColor=GRAY, leading=13)),
            Paragraph(value, ParagraphStyle("sv", fontName="Thai", fontSize=9.5, alignment=2, leading=13)),
        ])
    # Grand total row
    sum_data.append([
        Paragraph("ยอดรวมทั้งสิ้น", ParagraphStyle("gtl", fontName="ThaiBold", fontSize=11, textColor=WHITE, leading=15)),
        Paragraph(fmt(grand),        ParagraphStyle("gtv", fontName="ThaiBold", fontSize=12, alignment=2, textColor=WHITE, leading=15)),
    ])

    sum_tbl = Table(sum_data, colWidths=[45*mm, 35*mm], hAlign="RIGHT")
    sum_ts = [
        ("FONTNAME",      (0,0),(-1,-1), "Thai"),
        ("FONTSIZE",      (0,0),(-1,-1), 9.5),
        ("TOPPADDING",    (0,0),(-1,-1), 3),
        ("BOTTOMPADDING", (0,0),(-1,-1), 3),
        ("LEFTPADDING",   (0,0),(-1,-1), 8),
        ("RIGHTPADDING",  (0,0),(-1,-1), 8),
        ("LINEBELOW",     (0,-2),(-1,-2), 0.5, GRAY),
        ("BACKGROUND",    (0,-1),(-1,-1), RED),
        ("ROWBACKGROUNDS",(0,0), (-1,-2), [WHITE, LGRAY]),
        ("BOX",           (0,0),(-1,-1), 0.5, GRAY),
        ("ALIGN",         (1,0),(1,-1), "RIGHT"),
    ]
    sum_tbl.setStyle(TableStyle(sum_ts))
    story.append(sum_tbl)
    story.append(Spacer(1, 20))

    # ── Signature ──
    sig_data = [[
        p("_____________________________", "center", st),
        p("_____________________________", "center", st),
    ],[
        p("ลายเซ็นลูกค้า", "center", st),
        p("ลายเซ็นพนักงาน", "center", st),
    ],[
        p(f"วันที่ ___________________", "center", st),
        p(f"วันที่ ___________________", "center", st),
    ]]
    sig_tbl = Table(sig_data, colWidths=[(col_w * 0.5)]*2)
    sig_tbl.setStyle(TableStyle([
        ("FONTNAME",      (0,0),(-1,-1), "Thai"),
        ("FONTSIZE",      (0,0),(-1,-1), 9.5),
        ("ALIGN",         (0,0),(-1,-1), "CENTER"),
        ("TOPPADDING",    (0,0),(-1,-1), 2),
        ("BOTTOMPADDING", (0,0),(-1,-1), 2),
        ("TEXTCOLOR",     (0,1),(-1,-1), GRAY),
    ]))
    story.append(sig_tbl)

    doc.build(story)


# ─── Build Release PDF (ใบรับรถออก) ─────────────────────────────────────────

def build_release(job: JobOrder, customer, buf: io.BytesIO, shop: dict = None):
    register_fonts()
    st = styles()
    shop = shop or {}
    v  = job.vehicle or type("V", (), {
        "license_plate":"", "brand":"", "model":"", "color":"",
        "chassis_no":"", "year":None, "province_reg":"", "engine_no":""
    })()

    W, _ = A4
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        leftMargin=18*mm, rightMargin=18*mm,
        topMargin=15*mm, bottomMargin=20*mm,
    )

    story = []
    col_w = W - 36*mm

    # ── Header ──
    story.append(p(shop.get("name", "ร้านซ่อมรถ"), "h1", st))
    if shop.get("address"):
        story.append(p(shop["address"], "small", st))
    if shop.get("phone"):
        story.append(p(f"โทร: {shop['phone']}", "small", st))
    if shop.get("tax_id"):
        story.append(p(f"เลขภาษี: {shop['tax_id']}", "small", st))
    story.append(p("ใบรับรถออก / Vehicle Release", "cbold", st))
    story.append(HRFlowable(width="100%", thickness=1.5, color=RED, spaceAfter=6))

    meta_data = [[
        p(f"เลขที่: {job.job_no}", "bold", st),
        p(f"วันที่ส่งมอบ: {date_th(job.date_out or datetime.now())}", "right", st),
    ]]
    meta_tbl = Table(meta_data, colWidths=[(col_w)*0.5]*2)
    meta_tbl.setStyle(TableStyle([
        ("TOPPADDING",    (0,0),(-1,-1), 0),
        ("BOTTOMPADDING", (0,0),(-1,-1), 4),
        ("LEFTPADDING",   (0,0),(-1,-1), 0),
        ("RIGHTPADDING",  (0,0),(-1,-1), 0),
    ]))
    story.append(meta_tbl)
    story.append(Spacer(1, 4))

    # ── Customer / Vehicle info ──
    cname  = f"{customer.first_name} {customer.last_name}" if customer else "—"
    cphone = (customer.phone or "—") if customer else "—"
    car    = " ".join(filter(None, [v.brand, v.model])) or "—"

    info_rows = [
        [p("ข้อมูลลูกค้า / รถ", "h3", st), ""],
        [p("ชื่อลูกค้า", "small", st), p(cname, "bold", st)],
        [p("เบอร์โทร",   "small", st), p(cphone, "body", st)],
        [p("ทะเบียนรถ",  "small", st), p(v.license_plate or "—", "mono", st)],
        [p("ยี่ห้อ / รุ่น", "small", st), p(car, "body", st)],
        [p("สี",          "small", st), p(v.color or "—", "body", st)],
        [p("เลขตัวถัง",   "small", st), p(v.chassis_no or "—", "mono", st)],
        [p("รับรถเข้า",   "small", st), p(date_th(job.date_in), "body", st)],
        [p("รับรถออก",    "small", st), p(date_th(job.date_out or datetime.now()), "body", st)],
    ]
    info_tbl = Table(info_rows, colWidths=[30*mm, col_w - 30*mm])
    info_tbl.setStyle(TableStyle([
        ("BACKGROUND",    (0,0),(-1, 0), LGRAY),
        ("SPAN",          (0,0),(-1, 0)),
        ("FONTNAME",      (0,0),(-1,-1), "Thai"),
        ("FONTSIZE",      (0,0),(-1,-1), 9.5),
        ("TOPPADDING",    (0,0),(-1,-1), 3),
        ("BOTTOMPADDING", (0,0),(-1,-1), 3),
        ("LEFTPADDING",   (0,0),(-1,-1), 6),
        ("RIGHTPADDING",  (0,0),(-1,-1), 6),
        ("BOX",           (0,0),(-1,-1), 0.5, GRAY),
        ("LINEBELOW",     (0,0),(-1, 0), 0.5, GRAY),
        ("TEXTCOLOR",     (0,1),(0,-1), GRAY),
        ("VALIGN",        (0,0),(-1,-1), "MIDDLE"),
    ]))
    story.append(info_tbl)
    story.append(Spacer(1, 8))

    # ── Work summary ──
    story.append(p("สรุปงานซ่อม", "h3", st))
    story.append(Spacer(1, 3))

    labor_list = job.labor_items
    all_parts  = [item for req in job.parts_requisitions for item in req.items]

    if labor_list or all_parts:
        work_data = [["ประเภท", "รายการ", "ราคา (บาท)"]]
        for item in sorted(labor_list, key=lambda x: (x.sort_order, x.id)):
            work_data.append([p("ค่าแรง", "small", st), p(item.description, "body", st),
                               Paragraph(fmt(item.garage_price), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13))])
        for item in all_parts:
            total = (item.unit_price or 0) * (item.qty or 1)
            work_data.append([p("อะไหล่", "small", st),
                               p(f"{item.part_name} × {item.qty} {item.unit or 'ชิ้น'}", "body", st),
                               Paragraph(fmt(total), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13))])
        work_tbl = Table(work_data, colWidths=[20*mm, col_w - 20*mm - 32*mm, 32*mm])
        ts = table_style_base()
        ts += [("ALIGN", (2,0),(2,-1), "RIGHT")]
        work_tbl.setStyle(TableStyle(ts))
        story.append(KeepTogether(work_tbl))
    else:
        story.append(p("ไม่มีรายการ", "small", st))

    story.append(Spacer(1, 6))

    # ── Grand total summary ──
    t = compute_totals(job)
    labor, parts, other, disc = t["labor"], t["parts"], t["other"], t["discount"]
    vat_r, sub, vat_a, grand = t["vat_rate"], t["subtotal"], t["vat"], t["grand"]

    tot_data = [
        [p("ยอดก่อน VAT", "small", st),
         Paragraph(fmt(sub), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13))],
        [p(f"VAT {vat_r:.0f}%", "small", st),
         Paragraph(fmt(vat_a), ParagraphStyle("r", fontName="Thai", fontSize=9.5, alignment=2, leading=13))],
        [Paragraph("ยอดรวมทั้งสิ้น", ParagraphStyle("gtl", fontName="ThaiBold", fontSize=11, textColor=WHITE, leading=15)),
         Paragraph(fmt(grand),        ParagraphStyle("gtv", fontName="ThaiBold", fontSize=12, alignment=2, textColor=WHITE, leading=15))],
    ]
    tot_tbl = Table(tot_data, colWidths=[40*mm, 32*mm], hAlign="RIGHT")
    tot_tbl.setStyle(TableStyle([
        ("FONTNAME",      (0,0),(-1,-1), "Thai"),
        ("TOPPADDING",    (0,0),(-1,-1), 3), ("BOTTOMPADDING",(0,0),(-1,-1), 3),
        ("LEFTPADDING",   (0,0),(-1,-1), 8), ("RIGHTPADDING",(0,0),(-1,-1), 8),
        ("ROWBACKGROUNDS",(0,0),(-1,-2), [WHITE, LGRAY]),
        ("BACKGROUND",    (0,-1),(-1,-1), RED),
        ("BOX",           (0,0),(-1,-1), 0.5, GRAY),
        ("ALIGN",         (1,0),(1,-1), "RIGHT"),
        ("LINEABOVE",     (0,-1),(-1,-1), 0.5, GRAY),
    ]))
    story.append(tot_tbl)
    story.append(Spacer(1, 24))

    # ── Signature (3 boxes) ──
    sig3 = [[
        p("_____________________", "center", st),
        p("_____________________", "center", st),
        p("_____________________", "center", st),
    ],[
        p("ลายเซ็นลูกค้า", "center", st),
        p("ลายเซ็นช่าง", "center", st),
        p("ลายเซ็นผู้จัดการ", "center", st),
    ],[
        p("วันที่ ____________", "center", st),
        p("วันที่ ____________", "center", st),
        p("วันที่ ____________", "center", st),
    ]]
    sig3_tbl = Table(sig3, colWidths=[col_w/3]*3)
    sig3_tbl.setStyle(TableStyle([
        ("FONTNAME",      (0,0),(-1,-1), "Thai"),
        ("FONTSIZE",      (0,0),(-1,-1), 9.5),
        ("ALIGN",         (0,0),(-1,-1), "CENTER"),
        ("TOPPADDING",    (0,0),(-1,-1), 2),
        ("BOTTOMPADDING", (0,0),(-1,-1), 2),
        ("TEXTCOLOR",     (0,1),(-1,-1), GRAY),
    ]))
    story.append(sig3_tbl)

    doc.build(story)


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.get("/receipt/{job_id}")
def download_receipt(job_id: int, db: Session = Depends(get_db)):
    """ดาวน์โหลด PDF ใบเสร็จ"""
    job = get_job_full(job_id, db)
    customer = get_customer(job, db)
    shop = get_shop_info(db)
    buf = io.BytesIO()
    build_receipt(job, customer, buf, shop)
    buf.seek(0)
    filename = f"receipt_{job.job_no}.pdf"
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/release/{job_id}")
def download_release(job_id: int, db: Session = Depends(get_db)):
    """ดาวน์โหลด PDF ใบรับรถออก"""
    job = get_job_full(job_id, db)
    customer = get_customer(job, db)
    shop = get_shop_info(db)
    buf = io.BytesIO()
    build_release(job, customer, buf, shop)
    buf.seek(0)
    filename = f"release_{job.job_no}.pdf"
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
