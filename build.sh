#!/bin/bash
# =========================================================
#  build.sh — Build Auto Repair Service on Linux
#  - Builds frontend + copies to backend/static
#  - Builds Electron Linux (AppImage) — ไม่ต้องใช้ Wine
#
#  NOTE: PyInstaller ต้องรันบน Windows เพื่อสร้าง backend.exe
#        ใช้ build.bat บน Windows สำหรับ Windows installer
# =========================================================
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "================================================"
echo " Auto Repair Service — Linux Build"
echo "================================================"
echo ""

# ── Step 1: Build React frontend ─────────────────────────
echo "[1/3] Building React frontend..."
cd "$ROOT/frontend"
npm install --silent
npm run build
echo "  Done: frontend/dist/"
echo ""

# ── Step 2: Copy frontend to backend/static ──────────────
echo "[2/3] Copying static files to backend..."
rm -rf "$ROOT/backend/static"
cp -r "$ROOT/frontend/dist" "$ROOT/backend/static"
echo "  Done: backend/static/"
echo ""

# ── Step 3: Build Electron Linux AppImage ────────────────
echo "[3/3] Building Electron Linux AppImage..."
cd "$ROOT/electron"
npm install --silent
npm run dist:linux
echo "  Done: electron/dist/"
echo ""

echo "================================================"
echo " BUILD SUCCESS"
echo " AppImage: electron/dist/*.AppImage"
echo ""
echo " NOTE: สำหรับ Windows installer (.exe) ให้รัน"
echo "       build.bat บน Windows แทน"
echo "================================================"
