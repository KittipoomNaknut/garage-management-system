import JobCard from './JobCard'
import { JOB_STATUS } from '../../utils/constants'

export default function KanbanColumn({ status, jobs, loading, onStatusChange }) {
  const cfg = JOB_STATUS[status]
  if (!cfg) return null

  return (
    <div className="flex flex-col min-w-0">
      <div className="flex items-end justify-between pb-3">
        <div className="min-w-0">
          <p className={`text-[10.5px] uppercase tracking-label ${cfg.text}`}>{cfg.code}</p>
          <h3 className="text-[17px] text-gray-950 mt-0.5 truncate">{cfg.label}</h3>
        </div>
        <span className="numeral text-[22px] leading-none text-gray-400" aria-label={`${jobs.length} คัน`}>
          {String(jobs.length).padStart(2, '0')}
        </span>
      </div>
      <div className={`h-px ${cfg.bar}`} aria-hidden="true" />

      <div className="flex flex-col gap-3 pt-4">
        {loading ? (
          [0, 1].map(i => <div key={i} className="h-[150px] rounded-xl bg-gray-100 animate-pulse" />)
        ) : jobs.length === 0 ? (
          <p className="py-10 text-center font-serif italic text-sm text-gray-400">ไม่มีรถในขั้นนี้</p>
        ) : (
          jobs.map(job => <JobCard key={job.id} job={job} onStatusChange={onStatusChange} />)
        )}
      </div>
    </div>
  )
}
