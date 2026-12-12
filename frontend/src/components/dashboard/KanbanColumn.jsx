import JobCard from './JobCard'
import { JOB_STATUS } from '../../utils/constants'

export default function KanbanColumn({ status, jobs, loading, onStatusChange }) {
  const cfg = JOB_STATUS[status]
  if (!cfg) return null

  return (
    <div className="flex flex-col min-w-0 rounded-2xl bg-gray-100/80 p-2">
      <div className="flex items-center justify-between px-2.5 pt-1.5 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
          <h3 className="text-[15px] font-medium text-gray-900 truncate">{cfg.label}</h3>
        </div>
        <span className="min-w-7 h-7 px-2 rounded-full bg-white text-sm font-semibold text-gray-700 grid place-items-center"
              aria-label={`${jobs.length} คัน`}>
          {jobs.length}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {loading ? (
          [0, 1].map(i => <div key={i} className="h-[140px] rounded-xl bg-white/70 animate-pulse" />)
        ) : jobs.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-400">ว่าง</p>
        ) : (
          jobs.map((job, i) => <JobCard key={job.id} job={job} index={i} onStatusChange={onStatusChange} />)
        )}
      </div>
    </div>
  )
}
