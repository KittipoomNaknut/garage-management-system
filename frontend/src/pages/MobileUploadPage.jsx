import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Camera, ImagePlus, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react'
import Plate from '../components/ui/Plate'
import { CarProfile } from '../components/brand/Marks'
import { api, jobOrdersApi, photosApi } from '../api'
import { PHOTO_TYPE_LABELS } from '../utils/constants'
import { useShop } from '../contexts/ShopContext'

const PHOTO_TYPES = Object.entries(PHOTO_TYPE_LABELS).map(([value, label]) => ({ value, label }))

export default function MobileUploadPage() {
  const { jobId } = useParams()
  const { shop } = useShop()
  const cameraRef  = useRef(null)
  const galleryRef = useRef(null)

  const [job,       setJob]       = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [errMsg,    setErrMsg]    = useState('')
  const [photoType, setPhotoType] = useState('damage_spot')
  const [queue,     setQueue]     = useState([])

  useEffect(() => {
    // token จาก QR (?t=...) — backend ใช้ยืนยันว่ามือถือมีสิทธิ์กับงานนี้
    api.defaults.headers.common['X-Job-Token'] = new URLSearchParams(window.location.search).get('t') || ''
    jobOrdersApi.get(jobId)
      .then(r => setJob(r.data))
      .catch(e => {
        const status = e?.response?.status
        if (status === 404) setErrMsg(`ไม่พบงานซ่อม ID: ${jobId}`)
        else if (status === 403) setErrMsg(e.response.data?.detail || 'ไม่มีสิทธิ์ — สแกน QR ใหม่')
        else setErrMsg(`เชื่อมต่อ Backend ไม่ได้ (${e?.message || 'network error'})`)
        setJob(null)
      })
      .finally(() => setLoading(false))
  }, [jobId])

  const uploadFiles = useCallback(async (files) => {
    const items = Array.from(files).map(f => ({
      id:     Math.random().toString(36).slice(2),
      url:    URL.createObjectURL(f),
      name:   f.name,
      status: 'uploading',
      file:   f,
    }))
    setQueue(prev => [...items, ...prev])

    for (const item of items) {
      const fd = new FormData()
      fd.append('job_id',      jobId)
      fd.append('photo_type',  photoType)
      fd.append('uploaded_by', 'mobile')
      fd.append('file',        item.file)
      try {
        await photosApi.upload(fd)
        setQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: 'done' } : q))
      } catch {
        setQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: 'error' } : q))
      }
    }
  }, [jobId, photoType])

  const handleInput = (e) => {
    if (e.target.files?.length) uploadFiles(e.target.files)
    e.target.value = ''
  }

  const uploading = queue.filter(q => q.status === 'uploading').length
  const done      = queue.filter(q => q.status === 'done').length
  const errors    = queue.filter(q => q.status === 'error').length

  // ─── Loading ──────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: '100dvh' }} className="flex items-center justify-center bg-garage-chrome">
      <Loader2 size={32} className="animate-spin text-white/70" aria-label="กำลังโหลด" />
    </div>
  )

  // ─── Not found / no access ───────────────────────────────────
  if (!job) return (
    <div style={{ minHeight: '100dvh' }} className="flex items-center justify-center bg-garage-bg p-6">
      <div role="alert" className="text-center max-w-xs">
        <span className="mx-auto mb-4 w-12 h-12 rounded-full bg-brand-50 text-brand-700 grid place-items-center">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <p className="text-gray-900 text-base font-medium">{errMsg || 'ไม่พบงานซ่อมนี้'}</p>
        <p className="text-gray-500 text-sm mt-1">ขอ QR ใหม่จากเครื่องหน้าร้าน</p>
      </div>
    </div>
  )

  const v = job.vehicle || {}

  return (
    <div style={{ minHeight: '100dvh' }} className="bg-garage-bg flex flex-col">

      {/* ── Header: the car this upload belongs to ─────────── */}
      <header className="relative overflow-hidden bg-garage-chrome bg-perforated text-garage-ivory px-5 pt-5 pb-6 shrink-0">
        <CarProfile className="absolute -right-8 bottom-2 w-60 text-brand-400/30" strokeWidth={1.25} />
        <div className="relative max-w-lg mx-auto">
          <p className="text-[10.5px] uppercase tracking-label text-brand-400 truncate">
            {shop?.shop_name || 'Auto Repair Service'}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Plate number={v.license_plate} province={v.province_reg} />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{[v.brand, v.model].filter(Boolean).join(' ') || 'ไม่ระบุรุ่น'}</p>
              <p className="font-mono text-xs text-gray-400">{job.job_no}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-lg mx-auto px-4 py-5 space-y-6 overflow-y-auto">

        {/* Step 1 */}
        <section aria-labelledby="step-type">
          <h2 id="step-type" className="flex items-center gap-2 text-sm font-sans font-semibold text-gray-900 mb-2.5">
            <span className="numeral w-5 h-5 rounded bg-gray-900 text-white text-xs grid place-items-center">1</span>
            เลือกประเภทรูป
          </h2>
          <div role="radiogroup" aria-labelledby="step-type" className="grid grid-cols-2 gap-2">
            {PHOTO_TYPES.map(t => {
              const active = photoType === t.value
              return (
                <button
                  key={t.value}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPhotoType(t.value)}
                  className={`h-12 px-3 rounded-lg text-sm font-medium border text-left flex items-center justify-between transition-colors
                    ${active ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-300 active:bg-gray-100'}`}
                >
                  {t.label}
                  {active && <CheckCircle size={16} aria-hidden="true" />}
                </button>
              )
            })}
          </div>
        </section>

        {/* Step 2 */}
        <section aria-labelledby="step-shoot" className="space-y-2.5">
          <h2 id="step-shoot" className="flex items-center gap-2 text-sm font-sans font-semibold text-gray-900">
            <span className="numeral w-5 h-5 rounded bg-gray-900 text-white text-xs grid place-items-center">2</span>
            ถ่ายหรือเลือกรูป
          </h2>
          <button
            onClick={() => cameraRef.current?.click()}
            className="w-full h-16 rounded-xl bg-gray-900 active:bg-gray-800 text-garage-ivory shadow-[inset_0_-2px_0_0_#C6A15C]
                       flex items-center justify-center gap-3 text-base font-semibold transition-colors"
          >
            <Camera size={24} strokeWidth={1.8} aria-hidden="true" />
            ถ่ายรูป
          </button>
          <button
            onClick={() => galleryRef.current?.click()}
            className="w-full h-12 rounded-xl bg-white border border-gray-300 active:bg-gray-100 text-gray-800
                       flex items-center justify-center gap-2 text-sm font-medium transition-colors"
          >
            <ImagePlus size={18} strokeWidth={1.8} aria-hidden="true" />
            เลือกจากคลังภาพ (หลายรูปได้)
          </button>
        </section>

        <input ref={cameraRef}  type="file" accept="image/*" capture="environment" className="hidden" onChange={handleInput} />
        <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleInput} />

        {/* Status */}
        {queue.length > 0 && (
          <div role="status" aria-atomic="true"
            className={`rounded-lg px-4 py-3 flex items-center justify-between text-sm font-medium border
              ${uploading > 0 ? 'bg-[#EAF0FC] border-[#CBD9F6] text-status-repair'
                : errors > 0 ? 'bg-brand-50 border-brand-200 text-brand-800'
                : 'bg-[#E7F4EC] border-[#C4E3CF] text-status-pickup'}`}
          >
            <span>
              {uploading > 0
                ? `กำลังส่ง ${uploading} รูป…`
                : errors > 0
                  ? `ส่งแล้ว ${done} รูป · ไม่สำเร็จ ${errors} รูป`
                  : `ส่งเข้างานแล้ว ${done} รูป`}
            </span>
            {uploading > 0 ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : errors === 0 && <CheckCircle size={16} aria-hidden="true" />}
          </div>
        )}

        {queue.length > 0 && (
          <section aria-label="รูปที่ส่งในรอบนี้">
            <p className="eyebrow mb-2">This session</p>
            <div className="grid grid-cols-3 gap-1.5">
              {queue.map(item => (
                <div key={item.id} className="relative aspect-square rounded-md overflow-hidden bg-gray-200">
                  <img src={item.url} alt="" className="w-full h-full object-cover" />
                  <div className={`absolute inset-0 flex items-center justify-center
                    ${item.status === 'uploading' ? 'bg-black/45' : item.status === 'error' ? 'bg-red-800/60' : ''}`}>
                    {item.status === 'uploading' && <Loader2 size={20} className="text-white animate-spin" aria-label="กำลังส่ง" />}
                    {item.status === 'error'     && <XCircle size={20} className="text-white" aria-label="ส่งไม่สำเร็จ" />}
                  </div>
                  {item.status === 'done' && (
                    <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-status-pickup text-white grid place-items-center">
                      <CheckCircle size={12} aria-label="ส่งแล้ว" />
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
