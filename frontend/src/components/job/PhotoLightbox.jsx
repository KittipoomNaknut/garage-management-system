import { useState, useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { PHOTO_TYPE_LABELS } from '../../utils/constants'

export default function PhotoLightbox({ photos, startIdx, onClose, onRequestDelete }) {
  const [idx, setIdx] = useState(startIdx)

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape')      onClose()
      if (e.key === 'ArrowLeft')   setIdx(i => Math.max(0, i - 1))
      if (e.key === 'ArrowRight')  setIdx(i => Math.min(photos.length - 1, i + 1))
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [photos.length, onClose])

  // sync when photos list changes (after delete)
  useEffect(() => {
    setIdx(i => Math.min(i, Math.max(0, photos.length - 1)))
  }, [photos.length])

  const photo = photos[idx]
  if (!photo) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/60 to-transparent">
        <div className="flex items-center gap-3">
          <span className="text-white/60 text-sm">{idx + 1} / {photos.length}</span>
          <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
            {PHOTO_TYPE_LABELS[photo.photo_type] || photo.photo_type}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onRequestDelete && (
            <button
              onClick={e => { e.stopPropagation(); onRequestDelete(photo) }}
              className="w-9 h-9 bg-white/10 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors"
              title="ลบรูป"
            >
              <Trash2 size={15} />
            </button>
          )}
          <button
            onClick={onClose}
            className="w-9 h-9 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      {/* Image */}
      <img
        src={photo.url}
        alt={photo.caption || ''}
        className="max-w-[90vw] max-h-[82vh] object-contain rounded-lg shadow-2xl select-none"
        onClick={e => e.stopPropagation()}
        draggable={false}
      />

      {/* Caption */}
      {(photo.caption || photo.damage_location) && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2.5 text-center max-w-sm mx-4">
          {photo.caption && (
            <p className="text-white text-sm">{photo.caption}</p>
          )}
          {photo.damage_location && (
            <p className="text-white/60 text-xs mt-0.5">{photo.damage_location}</p>
          )}
        </div>
      )}

      {/* Prev */}
      {idx > 0 && (
        <button
          onClick={e => { e.stopPropagation(); setIdx(i => i - 1) }}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {/* Next */}
      {idx < photos.length - 1 && (
        <button
          onClick={e => { e.stopPropagation(); setIdx(i => i + 1) }}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-colors"
        >
          <ChevronRight size={24} />
        </button>
      )}
    </div>
  )
}
