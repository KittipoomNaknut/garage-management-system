import JobCard from './JobCard'
import { JOB_STATUS } from '../../utils/constants'

export default function KanbanColumn({ status, jobs, loading, onStatusChange }) {
  const cfg = JOB_STATUS[status]
  if (!cfg) return null

  return (
    <div className="flex flex-col min-w-0 rounded-xl bg-gray-100/70 border border-garage-border">
      <div className="flex items-center justify-between px-3.5 pt-3 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full ${cfg.dot}`} aria-hidden="true" />
          <h3 className="font-sans font-semibold text-sm text-gray-900 truncate">{cfg.label}</h3>
        </div>
        <span className="numeral text-sm text-gray-500" aria-label={`${jobs.length} คัน`}>
          {String(jobs.length).padStart(2, '0')}
        </span>
      </div>
      <div className={`h-[2px] mx-3.5 rounded-full ${cfg.bar} opacity-80`} aria-hidden="true" />

      <div className="flex flex-col gap-2 p-2.5 overflow-y-auto max-h-[calc(100vh-300px)]">
        {loading ? (
          [0, 1].map(i => <div key={i} className="h-[132px] rounded-lg bg-white/70 animate-pulse" />)
        ) : jobs.length === 0 ? (
          <p className="text-center py-8 text-xs text-gray-400 border border-dashed border-gray-300 rounded-lg">
            ไม่มีรถในขั้นนี้
          </p>
        ) : (
          jobs.map(job => <JobCard key={job.id} job={job} onStatusChange={onStatusChange} />)
        )}
      </div>
    </div>
  )
}
