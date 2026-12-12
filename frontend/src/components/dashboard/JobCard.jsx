import { useState } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import Plate from '../ui/Plate'
import { jobOrdersApi } from '../../api'
import { JOB_STATUS, daysInYard, OVERDUE_DAYS } from '../../utils/constants'

const NEXT_STATUS = {
  waiting_inspect: 'waiting_parts',
  waiting_parts:   'in_progress',
  in_progress:     'waiting_pickup',
  waiting_pickup:  'completed',
}

export default function JobCard({ job, onStatusChange }) {
  const navigate = useNavigate()
  const [moving, setMoving] = useState(false)
  const v = job.vehicle || {}
  const nextStatus = NEXT_STATUS[job.status]
  const nextLabel = nextStatus ? JOB_STATUS[nextStatus]?.label : null
  const days = daysInYard(job)
  const overdue = days > OVERDUE_DAYS
  const open = () => navigate(`/jobs/${job.id}`)

  const handleAdvance = async (e) => {
    e.stopPropagation()
    if (!nextStatus || moving) return
    setMoving(true)
    try {
      await jobOrdersApi.updateStatus(job.id, nextStatus)
      onStatusChange?.()
    } finally {
      setMoving(false)
    }
  }

  return (
    <article
      role="link"
      tabIndex={0}
      onClick={open}
      onKeyDown={e => { if (e.key === 'Enter') open() }}
      aria-label={`งาน ${job.job_no} ทะเบียน ${v.license_plate || '-'}`}
      className="group card p-4 cursor-pointer transition-[box-shadow,transform] duration-300 ease-out
                 hover:shadow-lift hover:-translate-y-px"
    >
      <div className="flex items-start justify-between gap-2">
        <Plate number={v.license_plate} province={v.province_reg} size="sm" />
        <p className="text-right leading-none" title={`อยู่ในอู่ ${days} วัน`}>
          <span className={`numeral text-[26px] ${overdue ? 'text-red-700' : 'text-gray-900'}`}>{days}</span>
          <span className={`block text-[10px] uppercase tracking-label mt-1 ${overdue ? 'text-red-700' : 'text-gray-500'}`}>
            {overdue ? 'วัน · ค้าง' : 'วัน'}
          </span>
        </p>
      </div>

      <p className="mt-4 font-serif text-[17px] leading-snug text-gray-950 truncate">
        {[v.brand, v.model].filter(Boolean).join(' ') || 'ไม่ระบุรุ่น'}
        {v.year && <span className="text-gray-400"> {v.year}</span>}
      </p>
      <p className="mt-0.5 text-xs text-gray-500 truncate">
        {v.color ? `สี${v.color}` : 'ไม่ระบุสี'}
        {job.date_in && ` · รับเข้า ${format(new Date(job.date_in), 'd MMM', { locale: th })}`}
      </p>

      {job.insurance_company && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-600 truncate">
          <ShieldCheck size={12} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-brand-700" />
          <span className="truncate">{job.insurance_company}</span>
        </p>
      )}

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
        <span className="font-mono text-[11px] text-gray-500">{job.job_no}</span>
        {nextLabel && (
          <button
            onClick={handleAdvance}
            disabled={moving}
            className="inline-flex items-center gap-1 h-8 -mr-1 px-1 text-xs text-brand-700 hover:text-gray-950
                       underline-offset-4 hover:underline transition-colors duration-200 disabled:opacity-50"
            aria-label={`ส่งต่อไปขั้น ${nextLabel}`}
          >
            {nextLabel}
            <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  )
}
