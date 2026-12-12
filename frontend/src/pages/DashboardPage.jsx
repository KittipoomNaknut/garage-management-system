import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, AlertTriangle } from 'lucide-react'
import { jobOrdersApi } from '../api'
import KanbanColumn from '../components/dashboard/KanbanColumn'
import { ACTIVE_STATUSES, JOB_STATUS, daysInYard, OVERDUE_DAYS } from '../utils/constants'

export default function DashboardPage() {
  const [jobs, setJobs]           = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [refreshAt, setRefreshAt] = useState(Date.now())

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await jobOrdersApi.listActive()
      setJobs(res.data)
    } catch {
      setError('เชื่อมต่อระบบหลักไม่ได้ — ลองปิดแล้วเปิดโปรแกรมใหม่')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchJobs() }, [fetchJobs, refreshAt])

  const grouped = ACTIVE_STATUSES.reduce((acc, s) => {
    acc[s] = jobs.filter(j => j.status === s)
    return acc
  }, {})
  const total   = jobs.length
  const overdue = jobs.filter(j => daysInYard(j) > OVERDUE_DAYS).length

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="card border-brand-200 bg-brand-50 px-4 py-3 flex items-center gap-3 text-brand-800">
          <AlertTriangle size={16} aria-hidden="true" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Instrument strip */}
      <section aria-label="สรุปงานในอู่" className="card grid grid-cols-2 lg:grid-cols-[1.2fr_repeat(4,1fr)_1fr] divide-x divide-y lg:divide-y-0 divide-garage-border overflow-hidden">
        <div className="px-5 py-4 bg-gray-950 text-white">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-gray-400">In the yard</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="numeral text-4xl">{loading ? '–' : total}</span>
            <span className="text-sm text-gray-400">คัน</span>
          </p>
          <p className="text-xs text-gray-400 mt-0.5">รถที่อยู่ในอู่ตอนนี้</p>
        </div>

        {ACTIVE_STATUSES.map(key => {
          const cfg = JOB_STATUS[key]
          const n = grouped[key]?.length ?? 0
          return (
            <div key={key} className="px-5 py-4">
              <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${cfg.text}`}>{cfg.code}</p>
              <p className="numeral text-3xl text-gray-950 mt-1">{loading ? '–' : n}</p>
              <p className="text-xs text-gray-500">{cfg.label}</p>
              {/* share of the yard, like a bar on a cluster display */}
              <div className="mt-3 h-1 rounded-full bg-gray-100 overflow-hidden" aria-hidden="true">
                <div className={`h-full ${cfg.bar} transition-[width] duration-500 ease-out`}
                     style={{ width: total ? `${(n / total) * 100}%` : 0 }} />
              </div>
            </div>
          )
        })}

        <div className={`px-5 py-4 ${overdue ? 'bg-hatch' : ''}`}>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-800">Over {OVERDUE_DAYS} days</p>
          <p className={`numeral text-3xl mt-1 ${overdue ? 'text-brand-800' : 'text-gray-950'}`}>{loading ? '–' : overdue}</p>
          <p className="text-xs text-gray-500">ค้างเกิน {OVERDUE_DAYS} วัน</p>
        </div>
      </section>

      {/* Board */}
      <section aria-labelledby="board-title" className="space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">Service board</p>
            <h2 id="board-title" className="text-lg font-semibold text-gray-950">บอร์ดงานซ่อม</h2>
          </div>
          <button
            onClick={() => setRefreshAt(Date.now())}
            disabled={loading}
            className="btn-secondary text-sm h-9 px-3"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            อัปเดต
          </button>
        </div>

        <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-4 gap-4 min-w-[1000px]">
          {ACTIVE_STATUSES.map(status => (
            <KanbanColumn
              key={status}
              status={status}
              jobs={grouped[status] || []}
              loading={loading}
              onStatusChange={() => setRefreshAt(Date.now())}
            />
          ))}
        </div>
        </div>
      </section>
    </div>
  )
}
