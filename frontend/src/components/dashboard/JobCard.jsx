import { useState } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import Plate from '../ui/Plate'
import { jobOrdersApi } from '../../api'
import { JOB_STATUS, NEXT_STATUS, daysInYard, OVERDUE_DAYS } from '../../utils/constants'
import { useToast } from '../../hooks/useToast'

export default function JobCard({ job, index = 0, onStatusChange }) {
  const navigate = useNavigate()
  const toast = useToast()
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
      toast(`ย้าย ${v.license_plate || job.job_no} ไป "${nextLabel}" แล้ว`)
      onStatusChange?.()
    } catch {
      toast('ย้ายไม่สำเร็จ ลองอีกครั้ง')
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
      style={{ animationDelay: `${index * 50}ms` }}
      className={`group bg-white rounded-xl p-3.5 cursor-pointer animate-rise shadow-card
                  transition-all duration-200 hover:-translate-y-1 hover:shadow-lift active:scale-[0.99]
                  ${moving ? 'opacity-50 scale-[0.98]' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <Plate number={v.license_plate} province={v.province_reg} size="sm" />
        <span className={`badge ${overdue ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'}`}
              title={`อยู่ในอู่ ${days} วัน`}>
          {days} วัน
        </span>
      </div>

      <p className="mt-3 font-medium text-gray-900 truncate">
        {[v.brand, v.model].filter(Boolean).join(' ') || 'ไม่ระบุรุ่น'}
        {v.year && <span className="font-normal text-gray-400"> {v.year}</span>}
      </p>
      <p className="text-xs text-gray-500 truncate">
        {v.color ? `สี${v.color}` : 'ไม่ระบุสี'}
        {job.date_in && ` · รับ ${format(new Date(job.date_in), 'd MMM', { locale: th })}`}
      </p>

      {job.insurance_company && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-600 truncate">
          <ShieldCheck size={13} aria-hidden="true" className="shrink-0 text-gray-400" />
          <span className="truncate">{job.insurance_company}</span>
        </p>
      )}

      {nextLabel && (
        <button
          onClick={handleAdvance}
          disabled={moving}
          className="mt-3 w-full h-9 rounded-lg bg-gray-50 group-hover:bg-brand-400 text-gray-700 group-hover:text-gray-950
                     text-sm font-medium flex items-center justify-center gap-1.5 transition-colors duration-200 disabled:opacity-50"
          aria-label={`ส่งต่อไปขั้น ${nextLabel}`}
        >
          ส่งต่อ: {nextLabel}
          <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      )}
    </article>
  )
}
