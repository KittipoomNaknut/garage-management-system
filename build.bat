@echo off
setlocal EnableDelayedExpansion
set "ROOT=%~dp0"

echo.
echo ================================================
echo  Auto Repair Service - Windows Build
echo ================================================
echo.

echo [0/5] Checking prerequisites...

where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js not found. Install from https://nodejs.org
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo ERROR: npm not found
  pause
  exit /b 1
)

where python >nul 2>&1
if errorlevel 1 (
  echo ERROR: Python not found. Install from https://www.python.org/
  echo        Check "Add Python to PATH" during install.
  pause
  exit /b 1
)

echo   Node:
node --version
echo   npm:
npm --version
echo   Python:
python --version
echo.

echo [1/5] Building React frontend...
cd /d "%ROOT%frontend"
call npm install
if errorlevel 1 (
  echo ERROR: npm install failed
  pause
  exit /b 1
)
call npm run build
if errorlevel 1 (
  echo ERROR: Frontend build failed
  pause
  exit /b 1
)
echo   Done: frontend\dist\
echo.

echo [2/5] Copying static files to backend...
if exist "%ROOT%backend\static" rmdir /s /q "%ROOT%backend\static"
xcopy /E /I /Y "%ROOT%frontend\dist" "%ROOT%backend\static" >nul
if errorlevel 1 (
  echo ERROR: Copy failed
  pause
  exit /b 1
)
echo   Done: backend\static\
echo.

echo [3/5] Building Python backend...
cd /d "%ROOT%backend"

if not exist "venv" (
  echo   Creating venv...
  python -m venv venv
  if errorlevel 1 (
    echo ERROR: Failed to create venv
    pause
    exit /b 1
  )
)

call venv\Scripts\activate.bat
if errorlevel 1 (
  echo ERROR: Failed to activate venv
  pause
  exit /b 1
)

pip install -r requirements.txt -q
if errorlevel 1 (
  echo ERROR: pip install requirements failed
  pause
  exit /b 1
)

pip install pyinstaller -q
if errorlevel 1 (
  echo ERROR: pip install pyinstaller failed
  pause
  exit /b 1
)

echo   Running PyInstaller (3-5 minutes)...
pyinstaller auto_repair_service.spec --noconfirm --clean
if errorlevel 1 (
  echo ERROR: PyInstaller failed
  pause
  exit /b 1
)
echo   Done: backend\dist\backend\
echo.

echo [4/5] Installing Electron dependencies...
cd /d "%ROOT%electron"

if exist "node_modules\electron\dist\electron.exe" (
  echo   Electron already installed, skipping npm install.
) else (
  call npm install
  if errorlevel 1 (
    echo ERROR: npm install electron failed
    pause
    exit /b 1
  )
)
echo   Done.
echo.

echo [5/5] Building Windows installer...

rem ── Fix: electron-builder needs winCodeSign but its 7z archive contains
rem    macOS symlinks that require "Developer Mode" or Admin rights to create.
rem    We pre-extract it here (excluding darwin/) so the cache is ready.
set "SEVENZIP=%ROOT%electron\node_modules\7zip-bin\win\x64\7za.exe"
set "WCSIGN_CACHE=%LOCALAPPDATA%\electron-builder\Cache\winCodeSign"
set "WCSIGN_FINAL=%WCSIGN_CACHE%\winCodeSign-2.6.0"

if not exist "%WCSIGN_FINAL%\windows-10" (
  echo   Pre-extracting winCodeSign cache (workaround for Windows symlink restriction)...
  rem Look for a downloaded .7z in the cache (electron-builder downloads it on first run)
  set "WCSIGN_7Z="
  for %%F in ("%WCSIGN_CACHE%\*.7z") do (
    if not defined WCSIGN_7Z set "WCSIGN_7Z=%%F"
  )

  if not defined WCSIGN_7Z (
    rem Not cached yet — let electron-builder download it, then we fix up
    rem Run once expecting failure, which will download the .7z
    echo   Downloading winCodeSign (will fail on extract, that is expected)...
    call npm run dist:win >nul 2>&1
    rem Now find the .7z that was downloaded
    for %%F in ("%WCSIGN_CACHE%\*.7z") do (
      if not defined WCSIGN_7Z set "WCSIGN_7Z=%%F"
    )
  )

  if defined WCSIGN_7Z (
    if exist "%WCSIGN_FINAL%" rmdir /s /q "%WCSIGN_FINAL%"
    mkdir "%WCSIGN_FINAL%"
    echo   Extracting: !WCSIGN_7Z!
    "%SEVENZIP%" x -bd -x"!darwin" "!WCSIGN_7Z!" "-o%WCSIGN_FINAL%" >nul 2>&1
    echo   winCodeSign cache ready.
  ) else (
    echo   WARNING: Could not find winCodeSign .7z - build may fail.
    echo   Solution: Enable Windows Developer Mode in Settings ^> Privacy ^& security ^> For developers
  )
)

call npm run dist:win
if errorlevel 1 (
  echo.
  echo ERROR: electron-builder failed.
  echo.
  echo If you see "Cannot create symbolic link" errors, fix with ONE of:
  echo   1. Enable Windows Developer Mode:
  echo      Settings ^> Privacy ^& security ^> For developers ^> Developer Mode ON
  echo   2. Right-click build.bat ^> Run as administrator
  echo.
  pause
  exit /b 1
)
echo.

echo ================================================
echo  BUILD SUCCESS
echo  File: electron\dist\Auto Repair Service Setup 1.0.0.exe
echo ================================================
echo.
pause
