import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Car, User, Phone, Wrench, Image,
  RefreshCw, Calendar, Banknote, ChevronRight,
} from 'lucide-react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { vehiclesApi, customersApi, jobOrdersApi, photosApi } from '../api'
import StatusBadge from '../components/ui/StatusBadge'
import PhotoLightbox from '../components/job/PhotoLightbox'
import { PHOTO_TYPE_LABELS, JOB_STATUS } from '../utils/constants'

const fmt = (n) => Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, sub, color = 'text-brand-700' }) {
  return (
    <div className="card px-4 py-4 flex items-center gap-3">
      <div className={`p-2 rounded-xl bg-gray-50 ${color}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="font-bold text-gray-800 text-base leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ─── Job History Tab ──────────────────────────────────────────────────────────

function JobHistoryTab({ jobs }) {
  if (jobs.length === 0) return (
    <div className="card px-5 py-12 text-center">
      <Wrench size={32} className="text-gray-200 mx-auto mb-3" />
      <p className="text-sm text-gray-400">ยังไม่มีประวัติการซ่อม</p>
    </div>
  )

  return (
    <div className="space-y-2">
      {jobs.map(job => (
        <Link key={job.id} to={`/jobs/${job.id}`}
          className="card px-4 py-3.5 flex items-center gap-4 hover:shadow-md transition-shadow group">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono font-bold text-gray-800 text-sm">{job.job_no}</span>
              <StatusBadge status={job.status} size="xs" />
              {job.insurance_company && (
                <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full">
                  {job.insurance_company}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
              {job.date_in && (
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {format(new Date(job.date_in), 'd MMM yyyy', { locale: th })}
                </span>
              )}
              {job.date_out && (
                <span className="text-green-600">
                  รับรถออก {format(new Date(job.date_out), 'd MMM yyyy', { locale: th })}
                </span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            {job.grand_total > 0 && (
              <p className="font-mono font-semibold text-gray-800 text-sm">{fmt(job.grand_total)}</p>
            )}
            <p className="text-xs text-gray-400">บาท</p>
          </div>
          <ChevronRight size={16} className="text-gray-300 group-hover:text-brand-600 transition-colors shrink-0" />
        </Link>
      ))}
    </div>
  )
}

// ─── Photos Tab ───────────────────────────────────────────────────────────────

function PhotosTab({ photos, jobs }) {
  const [lightboxIndex, setLightboxIndex] = useState(null)

  if (photos.length === 0) return (
    <div className="card px-5 py-12 text-center">
      <Image size={32} className="text-gray-200 mx-auto mb-3" />
      <p className="text-sm text-gray-400">ยังไม่มีรูปภาพ</p>
    </div>
  )

  // Group photos by job_order_id, preserve order
  const jobMap = Object.fromEntries(jobs.map(j => [j.id, j]))
  const groups = []
  const seen = {}
  for (const p of photos) {
    if (!seen[p.job_order_id]) {
      seen[p.job_order_id] = true
      groups.push({ jobId: p.job_order_id, photos: [] })
    }
    groups[groups.length - 1].photos.push(p)
  }

  // flat list for lightbox
  const flatPhotos = photos

  let globalIndex = 0
  return (
    <div className="space-y-5">
      {groups.map(group => {
        const job = jobMap[group.jobId]
        const startIdx = globalIndex
        globalIndex += group.photos.length
        return (
          <div key={group.jobId}>
            {/* Group header */}
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs font-bold text-gray-600">{job?.job_no || `Job #${group.jobId}`}</span>
              {job && <StatusBadge status={job.status} size="xs" />}
              {job?.date_in && (
                <span className="text-xs text-gray-400">
                  {format(new Date(job.date_in), 'd MMM yyyy', { locale: th })}
                </span>
              )}
              <span className="text-xs text-gray-300">· {group.photos.length} รูป</span>
            </div>
            {/* Photo grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {group.photos.map((photo, i) => (
                <button
                  key={photo.id}
                  onClick={() => setLightboxIndex(startIdx + i)}
                  className="relative aspect-square rounded-xl overflow-hidden bg-gray-100
                             hover:opacity-90 transition-opacity group"
                >
                  <img src={photo.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent
                                  px-1.5 py-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-[10px] truncate">
                      {PHOTO_TYPE_LABELS[photo.photo_type] || photo.photo_type}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      })}

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={flatPhotos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onDelete={null}
        />
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function VehicleDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [vehicle,  setVehicle]  = useState(null)
  const [customer, setCustomer] = useState(null)
  const [jobs,     setJobs]     = useState([])
  const [photos,   setPhotos]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [tab,      setTab]      = useState('history') // 'history' | 'photos'

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const vRes = await vehiclesApi.get(id)
      const v = vRes.data
      setVehicle(v)

      const [cRes, jRes, pRes] = await Promise.all([
        v.customer_id ? customersApi.get(v.customer_id).catch(() => null) : null,
        jobOrdersApi.listByVehicle(id),
        photosApi.listByVehicle(id),
      ])
      if (cRes) setCustomer(cRes.data)
      setJobs(jRes.data)
      setPhotos(pRes.data)
    } catch {
      navigate('/vehicles')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { load() }, [load])

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <RefreshCw size={24} className="animate-spin text-brand-700" />
    </div>
  )

  if (!vehicle) return null

  // ── Stats ──
  const completedJobs = jobs.filter(j => j.status === 'completed')
  const totalSpent    = completedJobs.reduce((s, j) => s + (j.grand_total || 0), 0)
  const lastJob       = jobs[0]

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-10">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate('/vehicles')} className="btn-ghost p-2 mt-0.5">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-mono font-bold text-2xl text-gray-900 tracking-wider">
              {vehicle.license_plate}
            </h1>
            {vehicle.province_reg && (
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {vehicle.province_reg}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            {[vehicle.brand, vehicle.model, vehicle.sub_model].filter(Boolean).join(' ')}
            {vehicle.year  ? ` · ปี ${vehicle.year}`  : ''}
            {vehicle.color ? ` · ${vehicle.color}` : ''}
          </p>
        </div>
      </div>

      {/* ── Customer card ──────────────────────────────────────── */}
      {customer && (
        <div className="card px-4 py-3 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gray-50 text-gray-500">
            <User size={16} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-800 text-sm">
              {customer.first_name} {customer.last_name}
            </p>
            {customer.phone && (
              <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                <Phone size={11} /> {customer.phone}
              </p>
            )}
          </div>
          <Link to={`/customers`}
            className="text-xs text-brand-600 hover:text-brand-800 font-medium">
            ดูลูกค้า
          </Link>
        </div>
      )}

      {/* ── Stats row ──────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon={Wrench} label="งานซ่อม" value={`${jobs.length} ครั้ง`}
          sub={completedJobs.length > 0 ? `เสร็จแล้ว ${completedJobs.length}` : undefined}
          color="text-orange-500"
        />
        <StatCard
          icon={Banknote} label="ยอดรวม"
          value={totalSpent > 0 ? `฿${(totalSpent / 1000).toFixed(1)}K` : '—'}
          sub={totalSpent > 0 ? 'งานที่เสร็จแล้ว' : 'ยังไม่มี'}
          color="text-green-600"
        />
        <StatCard
          icon={Calendar} label="ซ่อมล่าสุด"
          value={lastJob?.date_in ? format(new Date(lastJob.date_in), 'd MMM', { locale: th }) : '—'}
          sub={lastJob?.date_in ? format(new Date(lastJob.date_in), 'yyyy', { locale: th }) : undefined}
          color="text-blue-500"
        />
      </div>

      {/* ── Tabs ───────────────────────────────────────────────── */}
      <div className="flex border-b border-gray-200">
        {[
          { key: 'history', label: 'ประวัติซ่อม',  icon: Wrench, count: jobs.length },
          { key: 'photos',  label: 'รูปภาพ',        icon: Image,  count: photos.length },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${tab === t.key
                ? 'border-brand-700 text-brand-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >
            <t.icon size={14} />
            {t.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full
              ${tab === t.key ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-500'}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Tab content ────────────────────────────────────────── */}
      {tab === 'history' && <JobHistoryTab jobs={jobs} />}
      {tab === 'photos'  && <PhotosTab photos={photos} jobs={jobs} />}

    </div>
  )
}
