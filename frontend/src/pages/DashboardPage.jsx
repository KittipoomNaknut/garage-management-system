import { useState, useEffect, useCallback } from 'react'
import { Car, Wrench, CheckCircle2, Clock, RefreshCw, AlertTriangle } from 'lucide-react'
import { jobOrdersApi } from '../api'
import KanbanColumn from '../components/dashboard/KanbanColumn'
import { ACTIVE_STATUSES, JOB_STATUS } from '../utils/constants'

const STAT_COLS = [
  { key: 'waiting_inspect', icon: Clock,         color: 'text-amber-500',   bg: 'bg-amber-50' },
  { key: 'waiting_parts',   icon: AlertTriangle,  color: 'text-blue-500',    bg: 'bg-blue-50' },
  { key: 'in_progress',     icon: Wrench,         color: 'text-orange-500',  bg: 'bg-orange-50' },
  { key: 'waiting_pickup',  icon: CheckCircle2,   color: 'text-emerald-500', bg: 'bg-emerald-50' },
]

export default function DashboardPage() {
  const [jobs, setJobs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [refreshAt, setRefreshAt] = useState(Date.now())

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await jobOrdersApi.listActive()
      setJobs(res.data)
    } catch (e) {
      setError('ไม่สามารถเชื่อมต่อ Backend ได้ — ตรวจสอบว่า FastAPI กำลังรันอยู่')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchJobs() }, [fetchJobs, refreshAt])

  // group jobs by status
  const grouped = ACTIVE_STATUSES.reduce((acc, s) => {
    acc[s] = jobs.filter(j => j.status === s)
    return acc
  }, {})

  const totalActive = jobs.length

  return (
    <div className="space-y-5">

      {/* Error banner */}
      {error && (
        <div className="card border-brand-200 bg-brand-50 px-4 py-3 flex items-center gap-3 text-brand-700">
          <AlertTriangle size={16} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {STAT_COLS.map(({ key, icon: Icon, color, bg }) => (
          <div key={key} className="card px-4 py-4 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-garage-text">{grouped[key]?.length ?? 0}</p>
              <p className="text-xs text-garage-muted mt-0.5">{JOB_STATUS[key]?.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Kanban header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Car size={18} className="text-brand-700" />
          <h2 className="font-bold text-garage-text">
            รถในอู่ทั้งหมด
            <span className="ml-2 text-sm font-semibold text-brand-700 bg-brand-50
                             px-2 py-0.5 rounded-full border border-brand-100">
              {totalActive} คัน
            </span>
          </h2>
        </div>
        <button
          onClick={() => setRefreshAt(Date.now())}
          disabled={loading}
          className="btn-secondary flex items-center gap-2 text-sm py-1.5"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          รีเฟรช
        </button>
      </div>

      {/* Kanban board */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw size={28} className="animate-spin text-brand-700" />
            <p className="text-sm text-garage-muted">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {ACTIVE_STATUSES.map(status => (
            <KanbanColumn
              key={status}
              status={status}
              jobs={grouped[status] || []}
              onStatusChange={() => setRefreshAt(Date.now())}
            />
          ))}
        </div>
      )}

    </div>
  )
}
