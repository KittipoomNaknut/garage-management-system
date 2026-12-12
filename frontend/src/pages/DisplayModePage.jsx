import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Maximize, X } from 'lucide-react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { jobOrdersApi } from '../api'
import Plate from '../components/ui/Plate'
import { ACTIVE_STATUSES, JOB_STATUS, daysInYard, OVERDUE_DAYS } from '../utils/constants'
import { useShop } from '../contexts/ShopContext'

const REFRESH_MS = 30000

export default function DisplayModePage() {
  const navigate = useNavigate()
  const { shop } = useShop()
  const [jobs, setJobs] = useState([])
  const [now, setNow] = useState(new Date())
  const [cycle, setCycle] = useState(0)   // restarts the refresh bar animation

  const load = useCallback(() => {
    jobOrdersApi.listActive().then(r => setJobs(r.data)).catch(() => {})
    setCycle(c => c + 1)
  }, [])

  useEffect(() => {
    load()
    const data = setInterval(load, REFRESH_MS)
    const clock = setInterval(() => setNow(new Date()), 1000)
    const onKey = (e) => { if (e.key === 'Escape' && !document.fullscreenElement) navigate('/modes') }
    window.addEventListener('keydown', onKey)
    return () => { clearInterval(data); clearInterval(clock); window.removeEventListener('keydown', onKey) }
  }, [load, navigate])

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <header className="px-10 pt-8 pb-6 flex items-end justify-between">
        <div>
          <p className="text-gray-400 text-lg">{shop?.shop_name || 'Auto Repair Service'}</p>
          <h1 className="text-4xl mt-1">รถในอู่ <span className="text-brand-400">{jobs.length}</span> คัน</h1>
        </div>
        <div className="text-right">
          <p className="numeral text-6xl leading-none">{format(now, 'HH:mm')}</p>
          <p className="text-gray-400 mt-2">{format(now, 'EEEE d MMMM', { locale: th })}</p>
        </div>
      </header>

      {/* refresh countdown */}
      <div className="h-1 mx-10 bg-white/10 rounded-full overflow-hidden" aria-hidden="true">
        <div key={cycle} className="h-full bg-brand-400 origin-left"
             style={{ animation: `grow ${REFRESH_MS}ms linear both` }} />
      </div>
      <style>{'@keyframes grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }'}</style>

      <main className="flex-1 grid grid-cols-4 gap-5 px-10 py-8">
        {ACTIVE_STATUSES.map(s => {
          const cfg = JOB_STATUS[s]
          const list = jobs.filter(j => j.status === s)
          return (
            <section key={s} aria-label={cfg.label} className="flex flex-col min-w-0">
              <div className="flex items-center justify-between pb-4">
                <h2 className="text-2xl flex items-center gap-3">
                  <span className={`w-3.5 h-3.5 rounded-full ${cfg.dot}`} aria-hidden="true" />{cfg.label}
                </h2>
                <span className="numeral text-3xl text-gray-400">{list.length}</span>
              </div>
              <div className={`h-1 rounded-full ${cfg.bar}`} aria-hidden="true" />
              <div className="mt-5 space-y-4">
                {list.map((job, i) => {
                  const v = job.vehicle || {}
                  const days = daysInYard(job)
                  return (
                    <div key={job.id} className="rounded-2xl bg-white/[0.06] p-5 animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
                      <div className="flex items-start justify-between gap-3">
                        <Plate number={v.license_plate} province={v.province_reg} />
                        <span className={`text-lg ${days > OVERDUE_DAYS ? 'text-red-400 font-semibold' : 'text-gray-400'}`}>{days} วัน</span>
                      </div>
                      <p className="mt-3 text-xl truncate">{[v.brand, v.model].filter(Boolean).join(' ') || '—'}</p>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </main>

      <div className="fixed top-4 right-4 flex gap-2 opacity-30 hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button onClick={() => document.documentElement.requestFullscreen?.()} aria-label="เต็มจอ"
                className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 grid place-items-center">
          <Maximize size={18} aria-hidden="true" />
        </button>
        <button onClick={() => navigate('/modes')} aria-label="ออกจากโหมดจอในอู่"
                className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 grid place-items-center">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
