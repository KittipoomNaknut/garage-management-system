import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Camera, ImagePlus, CheckCircle, XCircle, Loader2 } from 'lucide-react'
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
    <div style={{ minHeight: '100dvh' }} className="flex items-center justify-center bg-white">
      <Loader2 size={36} className="animate-spin text-red-600" />
    </div>
  )

  // ─── Not found ────────────────────────────────────────────────
  if (!job) return (
    <div style={{ minHeight: '100dvh' }} className="flex items-center justify-center bg-white p-6">
      <div className="text-center space-y-2">
        <p className="text-4xl">⚠️</p>
        <p className="text-gray-700 text-base font-medium">{errMsg || 'ไม่พบงานซ่อมนี้'}</p>
        <p className="text-gray-400 text-xs font-mono">job id: {jobId}</p>
      </div>
    </div>
  )

  const v = job.vehicle || {}

  return (
    <div style={{ minHeight: '100dvh' }} className="bg-white flex flex-col">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="bg-red-600 text-white px-5 py-4 shrink-0">
        <p className="text-xs text-red-200 mb-0.5">{shop?.shop_name || 'Auto Repair Service'}</p>
        <p className="text-xl font-bold font-mono leading-tight">{job.job_no}</p>
        <p className="text-red-100 text-sm mt-0.5">
          {[v.brand, v.model, v.license_plate ? `· ${v.license_plate}` : ''].filter(Boolean).join(' ')}
        </p>
      </div>

      {/* ── Body ───────────────────────────────────────────── */}
      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto">

        {/* Photo type */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            ประเภทรูปภาพ
          </p>
          <div className="flex flex-wrap gap-2">
            {PHOTO_TYPES.map(t => (
              <button
                key={t.value}
                onClick={() => setPhotoType(t.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors
                  ${photoType === t.value
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-gray-600 border-gray-200'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Upload buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => cameraRef.current?.click()}
            className="flex flex-col items-center justify-center gap-3
                       bg-red-600 active:bg-red-700 text-white
                       rounded-2xl py-8 shadow-md transition-colors"
          >
            <Camera size={32} strokeWidth={1.8} />
            <span className="text-base font-semibold">ถ่ายรูป</span>
          </button>

          <button
            onClick={() => galleryRef.current?.click()}
            className="flex flex-col items-center justify-center gap-3
                       bg-gray-100 active:bg-gray-200 text-gray-700
                       rounded-2xl py-8 transition-colors"
          >
            <ImagePlus size={32} strokeWidth={1.8} />
            <span className="text-base font-semibold">คลังภาพ</span>
          </button>
        </div>

        {/* Hidden inputs */}
        <input ref={cameraRef}  type="file" accept="image/*" capture="environment" className="hidden" onChange={handleInput} />
        <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleInput} />

        {/* Status summary */}
        {queue.length > 0 && (
          <div className={`rounded-xl px-4 py-3 flex items-center justify-between
            ${uploading > 0 ? 'bg-blue-50' : errors > 0 ? 'bg-red-50' : 'bg-green-50'}`}
          >
            <span className={`text-sm font-medium
              ${uploading > 0 ? 'text-blue-700' : errors > 0 ? 'text-red-700' : 'text-green-700'}`}
            >
              {uploading > 0
                ? `กำลังอัพโหลด ${uploading} รูป...`
                : errors > 0
                  ? `สำเร็จ ${done} รูป · ล้มเหลว ${errors} รูป`
                  : `อัพโหลดสำเร็จ ${done} รูป ✓`}
            </span>
            {uploading > 0 && <Loader2 size={16} className="animate-spin text-blue-500" />}
          </div>
        )}

        {/* Thumbnail grid */}
        {queue.length > 0 && (
          <div>
            <p className="text-xs text-gray-400 mb-2">รูปที่อัพโหลดในเซสชันนี้</p>
            <div className="grid grid-cols-3 gap-2">
              {queue.map(item => (
                <div key={item.id} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                  <img src={item.url} alt="" className="w-full h-full object-cover" />
                  <div className={`absolute inset-0 flex items-center justify-center
                    ${item.status === 'uploading' ? 'bg-black/40'
                      : item.status === 'error'   ? 'bg-red-500/50'
                      : 'bg-black/10'}`}
                  >
                    {item.status === 'uploading' && <Loader2 size={22} className="text-white animate-spin" />}
                    {item.status === 'done'      && <CheckCircle size={22} className="text-white drop-shadow" />}
                    {item.status === 'error'     && <XCircle size={22} className="text-white" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
