import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, AlertTriangle, ClipboardCheck, PackageSearch, Wrench, KeyRound, Clock } from 'lucide-react'
import { jobOrdersApi } from '../api'
import KanbanColumn from '../components/dashboard/KanbanColumn'
import { ACTIVE_STATUSES, JOB_STATUS, daysInYard, OVERDUE_DAYS, greeting } from '../utils/constants'
import { useShop } from '../contexts/ShopContext'
import useCountUp from '../hooks/useCountUp'

const ICONS = { waiting_inspect: ClipboardCheck, waiting_parts: PackageSearch, in_progress: Wrench, waiting_pickup: KeyRound }

function Stat({ icon: Icon, label, value, tone, delay }) {
  const n = useCountUp(value)
  return (
    <div className="card p-5 animate-rise hover:-translate-y-0.5 hover:shadow-lift transition-all duration-300"
         style={{ animationDelay: `${delay}ms` }}>
      <span className={`w-10 h-10 rounded-full grid place-items-center ${tone}`}>
        <Icon size={19} aria-hidden="true" />
      </span>
      <p className="numeral text-4xl text-gray-950 mt-4">{n}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { shop } = useShop()
  const [jobs, setJobs]           = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [refreshAt, setRefreshAt] = useState(0)

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await jobOrdersApi.listActive()
      setJobs(res.data)
    } catch {
      setError('เชื่อมต่อระบบหลักไม่ได้ ลองปิดแล้วเปิดโปรแกรมใหม่')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchJobs() }, [fetchJobs, refreshAt])

  const grouped = ACTIVE_STATUSES.reduce((acc, s) => {
    acc[s] = jobs.filter(j => j.status === s)
    return acc
  }, {})
  const overdue = jobs.filter(j => daysInYard(j) > OVERDUE_DAYS).length

  return (
    <div className="space-y-8">
      {error && (
        <div role="alert" className="flex items-center gap-3 rounded-xl bg-red-50 text-red-700 px-4 py-3">
          <AlertTriangle size={18} aria-hidden="true" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4 animate-rise">
        <div>
          <p className="text-gray-500">{greeting()}</p>
          <h2 className="text-[28px] text-gray-950 mt-1">
            วันนี้มีรถในอู่ <span className="inline-block rounded-lg bg-brand-400 px-2.5 leading-snug">{loading ? '…' : jobs.length} คัน</span>
          </h2>
          {shop?.shop_name && <p className="sr-only">{shop.shop_name}</p>}
        </div>
        <button onClick={() => setRefreshAt(Date.now())} disabled={loading} className="btn-secondary text-sm h-10">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          อัปเดต
        </button>
      </div>

      <section aria-label="สรุปงาน" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {ACTIVE_STATUSES.map((key, i) => (
          <Stat key={key} icon={ICONS[key]} label={JOB_STATUS[key].label} value={grouped[key].length}
                tone={`${JOB_STATUS[key].soft} ${JOB_STATUS[key].text}`} delay={i * 60} />
        ))}
        <Stat icon={Clock} label={`ค้างเกิน ${OVERDUE_DAYS} วัน`} value={overdue}
              tone={overdue ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'} delay={240} />
      </section>

      <section aria-labelledby="board-title" className="space-y-4">
        <h2 id="board-title" className="text-lg text-gray-950">บอร์ดงานซ่อม</h2>
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-4 gap-4 min-w-[1000px]">
            {ACTIVE_STATUSES.map(status => (
              <KanbanColumn key={status} status={status} jobs={grouped[status] || []} loading={loading}
                            onStatusChange={() => setRefreshAt(Date.now())} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
