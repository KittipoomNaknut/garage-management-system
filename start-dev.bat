@echo off
setlocal EnableDelayedExpansion

echo.
echo ================================================
echo  Auto Repair Service - Dev Server
echo ================================================
echo.

REM Find Python 3.12 or 3.13
SET PYTHON=

FOR %%P IN (py python) DO (
  IF "!PYTHON!"=="" (
    %%P -3.12 --version >/dev/null 2>&1 && SET "PYTHON=%%P -3.12"
  )
)
FOR %%P IN (py python) DO (
  IF "!PYTHON!"=="" (
    %%P -3.13 --version >/dev/null 2>&1 && SET "PYTHON=%%P -3.13"
  )
)

IF "!PYTHON!"=="" (
  echo ERROR: Python 3.12 or 3.13 not found.
  echo        Install from https://www.python.org/downloads/
  pause
  exit /b 1
)
echo   Using !PYTHON!

REM Setup Python venv
echo [1/4] Setting up Python venv...
cd /d "%~dp0backend"

IF NOT EXIST "venv" (
  echo   Creating venv...
  !PYTHON! -m venv venv
  if errorlevel 1 (
    echo ERROR: Failed to create venv
    pause
    exit /b 1
  )
)

call venv\Scriptsctivate.bat

echo [2/4] Installing Python packages...
pip install -r requirements.txt -q

echo [3/4] Starting FastAPI backend on :8000 ...
start "FastAPI Backend" cmd /k "call venv\Scriptsctivate.bat && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak > nul

REM Setup Frontend
echo [4/4] Setting up frontend...
cd /d "%~dp0frontend"

IF NOT EXIST "node_modules" (
  echo   Installing npm packages (first time, may take a few minutes)...
  npm install
)

echo Starting React frontend on :5173 ...
start "React Frontend" cmd /k "npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo  Running!
echo    Desktop UI : http://localhost:5173
echo    API Docs   : http://localhost:8000/docs
echo.
echo  Press any key to close this window (servers stay running in background)
pause
