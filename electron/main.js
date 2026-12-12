'use strict'

const { app, BrowserWindow, dialog, shell, Menu } = require('electron')
const { spawn } = require('child_process')
const path   = require('path')
const net    = require('net')
const http   = require('http')

// ─── Config ───────────────────────────────────────────────────────────────────

const DEV_FRONTEND_URL = 'http://localhost:5173'   // Vite dev server
const DEFAULT_PORT     = 8000
const HEALTH_RETRIES   = 60   // 60 × 500ms = 30 seconds
const HEALTH_DELAY_MS  = 500

// ─── State ────────────────────────────────────────────────────────────────────

let backendProcess = null
let mainWindow     = null
let backendPort    = DEFAULT_PORT
let loadingWindow  = null

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * หา port ว่าง เริ่มจาก startPort
 */
function findFreePort(startPort = DEFAULT_PORT) {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.unref()
    server.on('error', () => resolve(findFreePort(startPort + 1)))
    server.listen(startPort, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

/**
 * Poll /health จนกว่า backend จะพร้อม
 */
function waitForBackend(port) {
  return new Promise((resolve) => {
    let attempts = 0
    const check = () => {
      attempts++
      const req = http.get(`http://127.0.0.1:${port}/health`, (res) => {
        if (res.statusCode === 200) {
          resolve(true)
        } else if (attempts < HEALTH_RETRIES) {
          setTimeout(check, HEALTH_DELAY_MS)
        } else {
          resolve(false)
        }
        res.resume()
      })
      req.on('error', () => {
        if (attempts < HEALTH_RETRIES) setTimeout(check, HEALTH_DELAY_MS)
        else resolve(false)
      })
      req.setTimeout(1000, () => req.destroy())
    }
    check()
  })
}

/**
 * Path ของ backend executable
 * - packaged: resources/backend/backend.exe
 * - dev: null (ใช้ start-dev.sh แทน)
 */
function getBackendExePath() {
  if (!app.isPackaged) return null
  const exeName = process.platform === 'win32' ? 'backend.exe' : 'backend'
  return path.join(process.resourcesPath, 'backend', exeName)
}

// ─── Backend ──────────────────────────────────────────────────────────────────

function startBackend(port) {
  const exePath = getBackendExePath()

  if (!exePath) {
    // Dev mode — backend should already be running via start-dev.sh
    console.log('[electron] Dev mode: expecting backend at port', port)
    return
  }

  console.log('[electron] Starting backend:', exePath, '--port', port)

  backendProcess = spawn(exePath, ['--port', String(port)], {
    windowsHide: true,
    detached: false,
    env: {
      ...process.env,
      PYTHONUNBUFFERED: '1',
      PYTHONIOENCODING: 'utf-8',
    },
  })

  backendProcess.stdout?.on('data', (d) => console.log('[backend]', d.toString().trim()))
  backendProcess.stderr?.on('data', (d) => console.error('[backend]', d.toString().trim()))

  backendProcess.on('exit', (code, signal) => {
    console.log(`[backend] exited code=${code} signal=${signal}`)
    backendProcess = null
    // ถ้า backend crash หลังจาก window ถูกสร้างแล้ว
    if (mainWindow && !mainWindow.isDestroyed()) {
      dialog.showErrorBox(
        'Backend หยุดทำงาน',
        `ระบบหลักหยุดทำงานกะทันหัน (code: ${code})\nลองรีสตาร์ทโปรแกรมใหม่`
      )
    }
  })

  backendProcess.on('error', (err) => {
    console.error('[backend] spawn error:', err)
  })
}

function killBackend() {
  if (!backendProcess) return
  console.log('[electron] Killing backend...')
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(backendProcess.pid), '/f', '/t'])
    } else {
      backendProcess.kill('SIGTERM')
    }
  } catch (e) {
    console.error('[electron] Kill error:', e)
  }
  backendProcess = null
}

// ─── Loading window ───────────────────────────────────────────────────────────

function createLoadingWindow() {
  loadingWindow = new BrowserWindow({
    width: 360,
    height: 200,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    center: true,
    webPreferences: { contextIsolation: true },
    backgroundColor: '#202024',
  })

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8" /><style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body {
        background: #202024; color: #FFFFFF; border-top: 3px solid #FFC81F;
        font-family: 'Segoe UI', 'Leelawadee UI', Tahoma, sans-serif;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        height: 100vh; gap: 12px;
        -webkit-app-region: drag;
      }
      .title { font-size: 18px; font-weight: 700; }
      .sub   { font-size: 13px; opacity: 0.85; }
      .dot   {
        display: inline-block; width: 8px; height: 8px;
        background: white; border-radius: 50%; margin: 0 3px;
        animation: pulse 1.2s infinite ease-in-out;
      }
      .dot:nth-child(2) { animation-delay: 0.2s; }
      .dot:nth-child(3) { animation-delay: 0.4s; }
      @keyframes pulse { 0%,80%,100% { opacity:.3 } 40% { opacity:1 } }
    </style></head>
    <body>
      <div class="title">Auto Repair Service</div>
      <div class="sub">กำลังเริ่มต้นระบบ</div>
      <div>
        <span class="dot"></span>
        <span class="dot"></span>
        <span class="dot"></span>
      </div>
    </body>
    </html>
  `
  loadingWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
}

function closeLoadingWindow() {
  if (loadingWindow && !loadingWindow.isDestroyed()) {
    loadingWindow.close()
    loadingWindow = null
  }
}

// ─── Main window ──────────────────────────────────────────────────────────────

function createMainWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 720,
    show: false,
    title: 'Auto Repair Service',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  })

  // ซ่อน menu bar เริ่มต้น (กด Alt เพื่อแสดง)
  Menu.setApplicationMenu(null)

  mainWindow.loadURL(url)

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    mainWindow.focus()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // เปิด external links ใน browser ภายนอก ไม่ใช่ใน Electron
  mainWindow.webContents.setWindowOpenHandler(({ url: linkUrl }) => {
    if (linkUrl.startsWith('http')) shell.openExternal(linkUrl)
    return { action: 'deny' }
  })
}

// ─── App lifecycle ────────────────────────────────────────────────────────────

app.whenReady().then(async () => {
  try {
    // Dev mode: open Vite dev server directly (start-dev.sh runs the backend)
    if (!app.isPackaged) {
      createMainWindow(DEV_FRONTEND_URL)
      return
    }

    // Production: spawn backend แล้วรอ
    backendPort = await findFreePort(DEFAULT_PORT)
    console.log('[electron] Port selected:', backendPort)

    createLoadingWindow()
    startBackend(backendPort)

    const ready = await waitForBackend(backendPort)
    closeLoadingWindow()

    if (ready) {
      createMainWindow(`http://127.0.0.1:${backendPort}`)
    } else {
      dialog.showErrorBox(
        'เริ่มต้นระบบไม่สำเร็จ',
        'ไม่สามารถเริ่มต้น Backend ได้\n\n' +
        'ตรวจสอบ log ที่:\n' +
        '%APPDATA%\\Local\\AutoRepairService\\backend.log'
      )
      app.quit()
    }
  } catch (err) {
    console.error('[electron] Startup error:', err)
    closeLoadingWindow()
    dialog.showErrorBox('Error', String(err))
    app.quit()
  }
})

app.on('window-all-closed', () => {
  killBackend()
  app.quit()
})

app.on('before-quit', () => {
  killBackend()
})

app.on('activate', () => {
  // macOS: reopen window on dock click
  if (BrowserWindow.getAllWindows().length === 0 && backendPort) {
    createMainWindow(`http://127.0.0.1:${backendPort}`)
  }
})
