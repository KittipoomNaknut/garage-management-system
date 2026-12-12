# -*- mode: python ; coding: utf-8 -*-
"""
PyInstaller spec for Auto Repair Service backend.
Output: backend/dist/backend/backend.exe
Run:    pyinstaller auto_repair_service.spec --noconfirm --clean
"""

import sys
from pathlib import Path
from PyInstaller.utils.hooks import collect_submodules

ROOT = Path(SPECPATH)          # .../auto-repair-service/backend

# ─── Data files ──────────────────────────────────────────────────────────────
# (src_path, dest_folder_inside_bundle)

datas = []

# Thai fonts for reportlab PDF generation
fonts_dir = ROOT / "fonts"
if fonts_dir.exists():
    datas.append((str(fonts_dir), "fonts"))

# React frontend static build (copied here by build.bat step 2)
static_dir = ROOT / "static"
if static_dir.exists():
    datas.append((str(static_dir), "static"))

# app/ package — uvicorn loads it via string 'app.main:app' so PyInstaller
# cannot trace it statically. Copy the whole directory into _MEIPASS so
# Python finds it as a regular package at runtime (run.py inserts _MEIPASS
# into sys.path when frozen).
datas.append((str(ROOT / "app"), "app"))

# ─── Hidden imports ───────────────────────────────────────────────────────────
hidden_imports = []

# ─── Hidden imports ───────────────────────────────────────────────────────────
# FastAPI / Starlette internals that PyInstaller misses
hidden_imports += [
    # uvicorn
    "uvicorn",
    "uvicorn.main",
    "uvicorn.config",
    "uvicorn.server",
    "uvicorn.lifespan.on",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.http.h11_impl",
    "uvicorn.protocols.http.httptools_impl",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.protocols.websockets.websockets_impl",
    "uvicorn.protocols.websockets.wsproto_impl",
    "uvicorn.logging",
    "uvicorn.loops.auto",
    "uvicorn.loops.asyncio",
    "uvicorn.loops.uvloop",
    # FastAPI / Starlette
    "fastapi",
    "fastapi.middleware",
    "fastapi.middleware.cors",
    "fastapi.staticfiles",
    "fastapi.responses",
    "starlette",
    "starlette.middleware",
    "starlette.middleware.cors",
    "starlette.routing",
    "starlette.staticfiles",
    "starlette.responses",
    "starlette.background",
    "starlette.concurrency",
    "starlette.datastructures",
    "starlette.exceptions",
    "starlette.requests",
    "starlette.types",
    "starlette.websockets",
    "starlette.testclient",
    # Pydantic
    "pydantic",
    "pydantic.v1",
    "pydantic_settings",
    "pydantic_core",
    # SQLAlchemy
    "sqlalchemy",
    "sqlalchemy.ext.declarative",
    "sqlalchemy.orm",
    "sqlalchemy.dialects.sqlite",
    "sqlalchemy.dialects.sqlite.pysqlite",
    "sqlalchemy.pool",
    "sqlalchemy.engine",
    "sqlalchemy.event",
    # Email
    "email_validator",
    # ReportLab PDF
    "reportlab",
    "reportlab.lib",
    "reportlab.lib.pagesizes",
    "reportlab.lib.units",
    "reportlab.lib.colors",
    "reportlab.lib.styles",
    "reportlab.platypus",
    "reportlab.pdfbase",
    "reportlab.pdfbase.ttfonts",
    "reportlab.pdfbase.pdfmetrics",
    # Misc
    "aiofiles",
    "multipart",
    "python_multipart",
    "PIL",
    "PIL.Image",
    "PIL.ExifTags",
    "anyio",
    "anyio.from_thread",
    "anyio._backends._asyncio",
    "h11",
    "httptools",
    "watchfiles",
    "websockets",
    "click",
    "typing_extensions",
    "annotated_types",
    "sniffio",
    "exceptiongroup",
]

# ─── Analysis ─────────────────────────────────────────────────────────────────

a = Analysis(
    [str(ROOT / "run.py")],
    pathex=[str(ROOT)],
    binaries=[],
    datas=datas,
    hiddenimports=hidden_imports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[
        "tkinter",
        "matplotlib",
        "numpy",
        "pandas",
        "scipy",
        "IPython",
        "jupyter",
        "test",
        "unittest",
    ],
    noarchive=False,
    optimize=0,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,          # one-folder build (COLLECT bundles binaries)
    name="backend",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=True,                   # keep console for log visibility
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name="backend",                 # output folder: dist/backend/
)
