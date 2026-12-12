import { useState, useEffect, useCallback, useRef } from 'react'
import { Camera, Upload, X, ZoomIn, RefreshCw, ImageOff } from 'lucide-react'
import { photosApi } from '../../api'
import { PHOTO_TYPE_LABELS } from '../../utils/constants'
import PhotoLightbox from './PhotoLightbox'

const PHOTO_TYPES = Object.keys(PHOTO_TYPE_LABELS)

const TYPE_COLORS = {
  before_repair:    'bg-blue-50   text-blue-700   border-blue-200',
  damage_spot:      'bg-red-50    text-red-700    border-red-200',
  additional_claim: 'bg-purple-50 text-purple-700 border-purple-200',
  during_repair:    'bg-amber-50  text-amber-700  border-amber-200',
  after_repair:     'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export default function PhotoSection({ jobId, defaultTab = 'before_repair' }) {
  const [photos,     setPhotos]     = useState([])
  const [loading,    setLoading]    = useState(true)
  const [activeTab,  setActiveTab]  = useState(defaultTab)
  const [uploading,  setUploading]  = useState(false)
  const [progress,   setProgress]   = useState(null)   // { done, total }
  const [lightboxIdx,setLightboxIdx]= useState(null)   // index in tabPhotos
  const [delTarget,  setDelTarget]  = useState(null)   // Photo to delete
  const [dragOver,   setDragOver]   = useState(false)
  const fileRef = useRef(null)

  const fetchPhotos = useCallback(async () => {
    setLoading(true)
    try {
      const res = await photosApi.listByJob(jobId)
      setPhotos(res.data)
    } catch {}
    finally { setLoading(false) }
  }, [jobId])

  useEffect(() => { fetchPhotos() }, [fetchPhotos])

  const tabPhotos = photos.filter(p => p.photo_type === activeTab)
  const countByType = (t) => photos.filter(p => p.photo_type === t).length

  // ── Upload ──────────────────────────────────────────────────────
  const uploadFiles = async (files) => {
    const images = [...files].filter(f =>
      f.type.startsWith('image/') || f.name.toLowerCase().endsWith('.heic')
    )
    if (!images.length) return

    setUploading(true)
    setProgress({ done: 0, total: images.length })

    for (let i = 0; i < images.length; i++) {
      const fd = new FormData()
      fd.append('job_id',       String(jobId))
      fd.append('photo_type',   activeTab)
      fd.append('uploaded_by',  'desktop')
      fd.append('file',         images[i])
      try {
        await photosApi.upload(fd)
      } catch (e) {
        console.error('upload error', e)
      }
      setProgress({ done: i + 1, total: images.length })
    }

    setUploading(false)
    setProgress(null)
    // reset file input so same file can be re-uploaded
    if (fileRef.current) fileRef.current.value = ''
    fetchPhotos()
  }

  // ── Delete ──────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!delTarget) return
    try {
      await photosApi.delete(delTarget.id)
    } catch {}
    setDelTarget(null)
    if (lightboxIdx !== null) setLightboxIdx(null)
    fetchPhotos()
  }

  // ── Drag & drop ─────────────────────────────────────────────────
  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    uploadFiles(e.dataTransfer.files)
  }

  // ── Render ───────────────────────────────────────────────────────
  return (
    <div className="card">

      {/* Header */}
      <div className="px-5 py-3 border-b border-garage-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera size={14} className="text-garage-muted" />
          <h2 className="font-semibold text-sm text-gray-700">รูปภาพ</h2>
          {photos.length > 0 && (
            <span className="text-xs text-garage-muted bg-gray-100 px-1.5 py-0.5 rounded-full">
              {photos.length} รูป
            </span>
          )}
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="btn-secondary flex items-center gap-1.5 text-xs py-1.5 px-3 disabled:opacity-60"
        >
          <Upload size={12} />
          {uploading
            ? `กำลังอัพโหลด ${progress?.done}/${progress?.total}...`
            : 'อัพโหลดรูป'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.heic"
          multiple
          className="hidden"
          onChange={e => uploadFiles(e.target.files)}
        />
      </div>

      {/* Type tabs */}
      <div className="px-4 pt-3 pb-1 flex gap-1.5 overflow-x-auto">
        {PHOTO_TYPES.map(type => {
          const cnt = countByType(type)
          const active = activeTab === type
          return (
            <button
              key={type}
              onClick={() => setActiveTab(type)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                ${active
                  ? 'bg-brand-700 text-white border-transparent shadow-brand'
                  : 'bg-white text-gray-500 border-garage-border hover:border-brand-200 hover:text-brand-700'}`}
            >
              {PHOTO_TYPE_LABELS[type]}
              {cnt > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold
                  ${active ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {cnt}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Grid / Drop zone */}
      <div
        className={`p-4 transition-colors ${dragOver ? 'bg-brand-50' : ''}`}
        onDrop={onDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
      >
        {loading ? (
          <div className="flex justify-center py-10">
            <RefreshCw size={22} className="animate-spin text-brand-700" />
          </div>

        ) : tabPhotos.length === 0 ? (
          <div
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl py-12 flex flex-col items-center justify-center cursor-pointer transition-all
              ${dragOver
                ? 'border-brand-400 bg-brand-50'
                : 'border-gray-200 hover:border-brand-300 hover:bg-brand-50/40'}`}
          >
            <ImageOff size={30} className="text-gray-200 mb-2" />
            <p className="text-sm text-garage-muted">
              {dragOver ? 'วางรูปที่นี่' : `ยังไม่มีรูป${PHOTO_TYPE_LABELS[activeTab]}`}
            </p>
            <p className="text-xs text-gray-300 mt-1">คลิกหรือลากไฟล์มาวางเพื่ออัพโหลด</p>
          </div>

        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">

            {tabPhotos.map((photo, i) => (
              <div
                key={photo.id}
                className="group relative aspect-square rounded-xl overflow-hidden bg-gray-100 cursor-pointer shadow-card"
                onClick={() => setLightboxIdx(i)}
              >
                <img
                  src={photo.url}
                  alt={photo.caption || ''}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  loading="lazy"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-all flex items-center justify-center">
                  <ZoomIn size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                </div>
                {/* Delete button */}
                <button
                  onClick={e => { e.stopPropagation(); setDelTarget(photo) }}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                >
                  <X size={11} className="text-white" />
                </button>
                {/* Caption strip */}
                {photo.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 px-2 py-1.5">
                    <p className="text-white text-[10px] leading-tight truncate">{photo.caption}</p>
                  </div>
                )}
              </div>
            ))}

            {/* Add more tile */}
            <div
              onClick={() => fileRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-brand-300 hover:bg-brand-50/30 transition-all"
            >
              <Upload size={18} className="text-gray-300 mb-1" />
              <span className="text-xs text-gray-400">เพิ่มรูป</span>
            </div>

          </div>
        )}
      </div>

      {/* ── Lightbox ─────────────────────────────────────────────── */}
      {lightboxIdx !== null && (
        <PhotoLightbox
          photos={tabPhotos}
          startIdx={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onRequestDelete={(photo) => {
            setDelTarget(photo)
            setLightboxIdx(null)
          }}
        />
      )}

      {/* ── Delete confirm ────────────────────────────────────────── */}
      {delTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDelTarget(null)}
        >
          <div
            className="bg-white rounded-2xl p-5 max-w-xs w-full shadow-lift"
            onClick={e => e.stopPropagation()}
          >
            <p className="font-semibold text-gray-800 mb-1">ลบรูปภาพ?</p>
            <p className="text-xs text-garage-muted mb-5">ไฟล์จะถูกลบออกจากระบบถาวร ไม่สามารถกู้คืนได้</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDelTarget(null)} className="btn-secondary text-sm py-2">ยกเลิก</button>
              <button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
              >
                ลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
