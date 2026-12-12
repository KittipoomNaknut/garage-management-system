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
  const fig = (n) => (loading ? '–' : n)

  return (
    <div className="space-y-10">
      {error && (
        <div role="alert" className="flex items-center gap-3 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-red-800">
          <AlertTriangle size={16} aria-hidden="true" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Figures — set like a brochure spec table, no boxes */}
      <section aria-label="สรุปงานในอู่" className="flex flex-wrap items-end gap-y-6">
        <div className="pr-10 mr-10 border-r border-gray-300">
          <p className="eyebrow">In our care</p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="numeral text-[72px] leading-[0.85] text-gray-950">{fig(total)}</span>
            <span className="font-serif text-lg text-gray-600">คัน</span>
          </p>
        </div>

        <dl className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-x-8 gap-y-6 min-w-[520px]">
          {ACTIVE_STATUSES.map(key => {
            const cfg = JOB_STATUS[key]
            const n = grouped[key]?.length ?? 0
            return (
              <div key={key}>
                <dt className="flex items-center gap-2 text-[13px] text-gray-600">
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
                  {cfg.label}
                </dt>
                <dd className="numeral text-[40px] leading-none text-gray-950 mt-2">{fig(n)}</dd>
              </div>
            )
          })}
          <div>
            <dt className="text-[13px] text-red-700">ค้างเกิน {OVERDUE_DAYS} วัน</dt>
            <dd className={`numeral text-[40px] leading-none mt-2 ${overdue ? 'text-red-700' : 'text-gray-950'}`}>{fig(overdue)}</dd>
          </div>
        </dl>
      </section>

      <div className="seam" aria-hidden="true" />

      {/* Board */}
      <section aria-labelledby="board-title" className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">Service board</p>
            <h2 id="board-title" className="text-[22px] text-gray-950 mt-1">บอร์ดงานซ่อม</h2>
          </div>
          <button onClick={() => setRefreshAt(Date.now())} disabled={loading} className="btn-ghost text-sm h-9">
            <RefreshCw size={14} strokeWidth={1.5} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            อัปเดต
          </button>
        </div>

        <div className="overflow-x-auto pb-2 -mx-2 px-2">
          <div className="grid grid-cols-4 gap-6 min-w-[1000px]">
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
