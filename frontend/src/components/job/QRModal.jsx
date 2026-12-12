import { useState, useEffect, useRef } from 'react'
import { X, Copy, Check, Smartphone, Edit2 } from 'lucide-react'
import QRCode from 'qrcode'
import { jobOrdersApi } from '../../api'

function detectLocalUrl() {
  const { hostname, port } = window.location
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return `http://${hostname}:${port || 5173}`
  }
  return localStorage.getItem('mobile_base_url') || ''
}

function useQRDataUrl(text) {
  const [dataUrl, setDataUrl] = useState('')
  useEffect(() => {
    if (!text) { setDataUrl(''); return }
    QRCode.toDataURL(text, { width: 240, margin: 1, color: { dark: '#000', light: '#fff' } })
      .then(setDataUrl)
      .catch(() => setDataUrl(''))
  }, [text])
  return dataUrl
}

export default function QRModal({ job, onClose }) {
  const [baseUrl,  setBaseUrl]  = useState(detectLocalUrl)
  const [editing,  setEditing]  = useState(() => !detectLocalUrl())
  const [inputVal, setInputVal] = useState(() => detectLocalUrl() || 'http://192.168.1.')
  const [copied,   setCopied]   = useState(false)
  const [token,    setToken]    = useState('')

  useEffect(() => {
    jobOrdersApi.mobileToken(job.id).then(r => setToken(r.data.token)).catch(() => setToken(''))
  }, [job.id])

  const mobileUrl = baseUrl && token ? `${baseUrl}/mobile/${job.id}?t=${token}` : ''
  const qrDataUrl = useQRDataUrl(mobileUrl)

  useEffect(() => {
    if (baseUrl) localStorage.setItem('mobile_base_url', baseUrl)
  }, [baseUrl])

  const handleSave = () => {
    const trimmed = inputVal.trim().replace(/\/$/, '')
    if (!trimmed) return
    setBaseUrl(trimmed)
    setEditing(false)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(mobileUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const v = job.vehicle || {}

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>

        {/* Title */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Smartphone size={18} className="text-red-600" />
            <h2 className="font-semibold text-gray-800">อัพโหลดรูปจากมือถือ</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {/* Job info */}
        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-4">
          <p className="font-mono font-bold text-gray-800">{job.job_no}</p>
          <p className="text-sm text-gray-500">
            {[v.brand, v.model].filter(Boolean).join(' ')}
            {v.license_plate ? ` · ${v.license_plate}` : ''}
          </p>
        </div>

        {/* IP input */}
        {editing ? (
          <div className="mb-4 space-y-2">
            <label className="text-xs text-gray-500 block">URL ของเครื่อง (IP + Port)</label>
            <div className="flex gap-2">
              <input
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-red-400"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder="http://192.168.1.x:5173"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                autoFocus
              />
              <button
                onClick={handleSave}
                className="bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-medium"
              >
                ตกลง
              </button>
            </div>
            <p className="text-xs text-gray-400">
              ดู IP: รัน <span className="font-mono bg-gray-100 px-1 rounded">ip addr</span> หรือดูจาก Vite บรรทัด Network
            </p>
          </div>
        ) : (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-500">URL มือถือ</span>
              <button
                onClick={() => { setEditing(true); setInputVal(baseUrl) }}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-600"
              >
                <Edit2 size={11} /> แก้ IP
              </button>
            </div>
            <div className="flex gap-2 items-start">
              <p className="flex-1 bg-gray-50 rounded-lg px-3 py-2 text-xs font-mono text-gray-700
                            break-all border border-gray-100 leading-relaxed">
                {mobileUrl}
              </p>
              <button onClick={handleCopy} className="shrink-0 p-2 text-gray-400 hover:text-red-600">
                {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        )}

        {/* QR Code */}
        {qrDataUrl ? (
          <div className="flex flex-col items-center gap-3">
            <img src={qrDataUrl} alt="QR Code" className="rounded-xl border border-gray-200 shadow-sm w-[200px] h-[200px]" />
            <p className="text-xs text-gray-400 text-center">สแกน QR หรือพิมพ์ URL ด้านบนบนมือถือ</p>
          </div>
        ) : (
          !editing && (
            <div className="text-center py-6">
              <p className="text-sm text-gray-400">กำลังสร้าง QR...</p>
            </div>
          )
        )}

      </div>
    </div>
  )
}
