import { JOB_STATUS } from '../../utils/constants'

export default function StatusBadge({ status, size = 'sm' }) {
  const cfg = JOB_STATUS[status] || { label: status, color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' }
  return (
    <span className={`badge border ${cfg.color} ${size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : ''}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}
