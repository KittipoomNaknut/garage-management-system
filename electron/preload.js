'use strict'
// preload.js — runs in renderer with Node access before page loads
// Keep minimal: contextIsolation=true so renderer cannot access Node directly

const { contextBridge, ipcRenderer } = require('electron')

// Expose a safe, limited API to the renderer if needed in the future
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
})
