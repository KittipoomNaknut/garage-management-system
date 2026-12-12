import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Camera, ArrowRight, Repeat, RefreshCw } from 'lucide-react'
import { jobOrdersApi } from '../api'
import Plate from '../components/ui/Plate'
import StatusBadge from '../components/ui/StatusBadge'
import { ACTIVE_STATUSES, JOB_STATUS, NEXT_STATUS, daysInYard, OVERDUE_DAYS, greeting } from '../utils/constants'
import { useShop } from '../contexts/ShopContext'
import { useToast } from '../hooks/useToast'

function TechJob({ job, index, onMoved }) {
  const toast = useToast()
  const [moving, setMoving] = useState(false)
  const v = job.vehicle || {}
  const next = NEXT_STATUS[job.status]
  const days = daysInYard(job)

  const advance = async () => {
    setMoving(true)
    try {
      await jobOrdersApi.updateStatus(job.id, next)
      toast(`${v.license_plate || job.job_no} → ${JOB_STATUS[next].label}`)
      onMoved()
    } catch {
      toast('ย้ายไม่สำเร็จ ลองอีกครั้ง')
    } finally {
      setMoving(false)
    }
  }

  return (
    <article className={`card p-5 animate-rise transition-all duration-300 ${moving ? 'opacity-40 scale-[0.98]' : ''}`}
             style={{ animationDelay: `${index * 50}ms` }}>
      <div className="flex items-start justify-between gap-3">
        <Plate number={v.license_plate} province={v.province_reg} />
        <StatusBadge status={job.status} />
      </div>
      <Link to={`/jobs/${job.id}`} className="block mt-4 group">
        <p className="text-lg font-medium text-gray-950 group-hover:underline underline-offset-4">
          {[v.brand, v.model].filter(Boolean).join(' ') || 'ไม่ระบุรุ่น'}
        </p>
        <p className="text-sm text-gray-500">
          {v.color ? `สี${v.color} · ` : ''}
          <span className={days > OVERDUE_DAYS ? 'text-red-600 font-medium' : ''}>อยู่ในอู่ {days} วัน</span>
        </p>
      </Link>
      <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
        {next && (
          <button onClick={advance} disabled={moving} className="btn-primary h-12 text-[15px]">
            {JOB_STATUS[next].label}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
        <Link to={`/mobile/${job.id}`} className="btn-secondary h-12 px-4" aria-label="ถ่ายรูปเข้างานนี้">
          <Camera size={20} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

export default function TechModePage() {
  const { shop } = useShop()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  const load = useCallback(() => {
    jobOrdersApi.listActive().then(r => setJobs(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 60000)
    return () => clearInterval(t)
  }, [load])

  const shown = filter ? jobs.filter(j => j.status === filter) : jobs
  const chips = [['', 'ทั้งหมด', jobs.length], ...ACTIVE_STATUSES.map(s => [s, JOB_STATUS[s].label, jobs.filter(j => j.status === s).length])]

  return (
    <div className="min-h-screen bg-garage-bg">
      <header className="bg-gray-900 text-white">
        <div className="max-w-5xl mx-auto px-5 py-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-400">{shop?.shop_name || 'Auto Repair Service'} · โหมดช่าง</p>
            <h1 className="text-2xl mt-0.5">{greeting()} วันนี้มีงาน {loading ? '…' : jobs.length} คัน</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="h-11 w-11 rounded-lg grid place-items-center text-gray-300 hover:text-white hover:bg-white/10" aria-label="อัปเดต">
              <RefreshCw size={18} aria-hidden="true" />
            </button>
            <Link to="/modes" className="h-11 px-4 rounded-lg border border-white/15 hover:border-white/40 text-sm flex items-center gap-2">
              <Repeat size={16} aria-hidden="true" />เปลี่ยนโหมด
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-6">
        <div role="tablist" aria-label="กรองตามสถานะ" className="flex gap-2 overflow-x-auto pb-1">
          {chips.map(([key, label, n]) => (
            <button key={key || 'all'} role="tab" aria-selected={filter === key} onClick={() => setFilter(key)}
                    className={`h-11 px-4 rounded-full text-sm font-medium whitespace-nowrap transition-colors duration-200
                                ${filter === key ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}>
              {label} <span className={filter === key ? 'text-brand-400' : 'text-gray-400'}>{n}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          {loading
            ? [0, 1, 2, 3].map(i => <div key={i} className="h-56 rounded-xl bg-white animate-pulse" />)
            : shown.length === 0
              ? <p className="col-span-full text-center py-16 text-gray-500">ไม่มีงานในขั้นนี้</p>
              : shown.map((job, i) => <TechJob key={job.id} job={job} index={i} onMoved={load} />)}
        </div>
      </main>
    </div>
  )
}
