import JobCard from './JobCard'
import { JOB_STATUS } from '../../utils/constants'

export default function KanbanColumn({ status, jobs, onStatusChange }) {
  const cfg = JOB_STATUS[status]
  if (!cfg) return null

  return (
    <div className="flex flex-col min-w-[240px] w-60">
      {/* Column Header */}
      <div className={`card border-t-4 ${cfg.col} px-3.5 py-3 mb-3 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
          <span className="font-semibold text-sm text-garage-text">{cfg.label}</span>
        </div>
        <span className="text-xs font-bold bg-gray-100 text-gray-600 w-6 h-6
                         rounded-full flex items-center justify-center">
          {jobs.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2.5 overflow-y-auto">
        {jobs.length === 0 ? (
          <div className="text-center py-8 text-xs text-garage-muted">
            ไม่มีรถในสถานะนี้
          </div>
        ) : (
          jobs.map(job => (
            <JobCard key={job.id} job={job} onStatusChange={onStatusChange} />
          ))
        )}
      </div>
    </div>
  )
}
