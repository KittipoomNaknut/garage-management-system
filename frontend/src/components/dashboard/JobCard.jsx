import { Car, Calendar, Building2, Camera } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import StatusBadge from '../ui/StatusBadge'
import { jobOrdersApi } from '../../api'
import { JOB_STATUS } from '../../utils/constants'

const NEXT_STATUS = {
  waiting_inspect: 'waiting_parts',
  waiting_parts:   'in_progress',
  in_progress:     'waiting_pickup',
  waiting_pickup:  'completed',
}

export default function JobCard({ job, onStatusChange }) {
  const navigate = useNavigate()
  const v = job.vehicle || {}
  const nextStatus = NEXT_STATUS[job.status]
  const nextLabel = nextStatus ? JOB_STATUS[nextStatus]?.label : null

  const handleAdvance = async (e) => {
    e.stopPropagation()
    if (!nextStatus) return
    await jobOrdersApi.updateStatus(job.id, nextStatus)
    onStatusChange?.()
  }

  const daysIn = job.date_in
    ? Math.floor((Date.now() - new Date(job.date_in)) / 86400000)
    : 0

  return (
    <div
      onClick={() => navigate(`/jobs/${job.id}`)}
      className="card p-3.5 cursor-pointer hover:shadow-lift transition-all duration-200 group"
    >
      {/* Top: plate + days */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-bold text-base text-garage-text tracking-wide">{v.license_plate || '-'}</p>
          <p className="text-xs text-garage-muted">{v.brand} {v.model} {v.year || ''}</p>
        </div>
        <div className={`text-xs font-semibold px-2 py-1 rounded-md
          ${daysIn > 7 ? 'bg-red-50 text-brand-700' : 'bg-gray-50 text-gray-500'}`}>
          {daysIn}d
        </div>
      </div>

      {/* Car color dot */}
      {v.color && (
        <div className="flex items-center gap-1.5 mb-2">
          <span className="w-2.5 h-2.5 rounded-full border border-gray-200 bg-gray-300"
                title={v.color} />
          <span className="text-xs text-garage-muted">{v.color}</span>
        </div>
      )}

      {/* Insurance */}
      {job.insurance_company && (
        <div className="flex items-center gap-1.5 mb-2 text-xs text-gray-500">
          <Building2 size={11} />
          <span className="truncate">{job.insurance_company}</span>
        </div>
      )}

      {/* Date in */}
      {job.date_in && (
        <div className="flex items-center gap-1.5 mb-3 text-xs text-gray-500">
          <Calendar size={11} />
          <span>รับ {format(new Date(job.date_in), 'd MMM yy', { locale: th })}</span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-garage-border">
        <p className="text-[11px] font-mono text-garage-muted">{job.job_no}</p>
        {nextLabel && (
          <button
            onClick={handleAdvance}
            className="text-[11px] font-semibold text-brand-700 hover:text-brand-800
                       bg-brand-50 hover:bg-brand-100 px-2 py-1 rounded transition-colors"
          >
            → {nextLabel}
          </button>
        )}
      </div>
    </div>
  )
}
