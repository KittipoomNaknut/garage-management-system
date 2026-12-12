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
      className="group bg-white rounded-lg border border-garage-border p-3 cursor-pointer
                 transition-[border-color,box-shadow] duration-150 hover:border-gray-400 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-2">
        <Plate number={v.license_plate} province={v.province_reg} size="sm" />
        <div className={`text-right leading-none rounded px-1.5 py-1 ${overdue ? 'bg-hatch text-brand-800' : 'text-gray-500'}`}
             title={`อยู่ในอู่ ${days} วัน`}>
          <span className="numeral text-lg">{days}</span>
          <span className="block text-[10px] mt-0.5">วัน</span>
        </div>
      </div>

      <p className="mt-2.5 text-sm font-medium text-gray-900 truncate">
        {[v.brand, v.model].filter(Boolean).join(' ') || 'ไม่ระบุรุ่น'}
        {v.year && <span className="text-gray-400 font-normal"> · {v.year}</span>}
      </p>
      <p className="text-xs text-gray-500 truncate">
        {v.color ? `สี${v.color}` : 'ไม่ระบุสี'}
        {job.date_in && ` · รับ ${format(new Date(job.date_in), 'd MMM', { locale: th })}`}
      </p>

      {job.insurance_company && (
        <p className="mt-2 inline-flex max-w-full items-center gap-1 text-[11px] text-gray-600 bg-gray-100 rounded px-1.5 py-0.5">
          <ShieldCheck size={11} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{job.insurance_company}</span>
        </p>
      )}

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-dashed border-gray-200">
        <span className="font-mono text-[11px] text-gray-500">{job.job_no}</span>
        {nextLabel && (
          <button
            onClick={handleAdvance}
            disabled={moving}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-700 hover:text-white
                       hover:bg-gray-900 border border-gray-300 hover:border-gray-900 rounded px-2 h-7
                       transition-colors duration-150 disabled:opacity-50"
            aria-label={`ส่งต่อไปขั้น ${nextLabel}`}
          >
            {nextLabel}
            <ArrowRight size={12} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  )
}
