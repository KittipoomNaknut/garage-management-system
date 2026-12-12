import { JOB_STATUS } from '../../utils/constants'

export default function StatusBadge({ status, size = 'sm' }) {
  const cfg = JOB_STATUS[status] || { label: status, color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' }
  return (
    <span className={`badge ${cfg.color} ${size === 'xs' ? 'text-[11px] px-1.5 py-px' : ''}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      {cfg.label}
    </span>
  )
}
