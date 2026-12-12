// Stage colours: gunmetal = inspection, ochre = awaiting parts,
// midnight blue = in the workshop, racing green = ready for the owner.
export const JOB_STATUS = {
  waiting_inspect: {
    label: 'รอตรวจสภาพ', code: 'Inspection', order: 0,
    color: 'bg-[#EFF0F1] text-status-inspect', dot: 'bg-status-inspect', bar: 'bg-status-inspect', text: 'text-status-inspect',
  },
  waiting_parts: {
    label: 'รออะไหล่', code: 'Awaiting parts', order: 1,
    color: 'bg-[#F7F0E1] text-status-parts', dot: 'bg-[#B8862A]', bar: 'bg-[#B8862A]', text: 'text-status-parts',
  },
  in_progress: {
    label: 'กำลังซ่อม', code: 'In workshop', order: 2,
    color: 'bg-[#ECEFF5] text-status-repair', dot: 'bg-status-repair', bar: 'bg-status-repair', text: 'text-status-repair',
  },
  waiting_pickup: {
    label: 'รอลูกค้ารับ', code: 'Ready', order: 3,
    color: 'bg-[#EAF1EC] text-status-pickup', dot: 'bg-status-pickup', bar: 'bg-status-pickup', text: 'text-status-pickup',
  },
  completed: {
    label: 'เสร็จสิ้น', code: 'Delivered', order: 4,
    color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400', bar: 'bg-gray-400', text: 'text-gray-600',
  },
  cancelled: {
    label: 'ยกเลิก', code: 'Void', order: 5,
    color: 'bg-red-50 text-red-700', dot: 'bg-red-600', bar: 'bg-red-600', text: 'text-red-700',
  },
}

export const ACTIVE_STATUSES = ['waiting_inspect', 'waiting_parts', 'in_progress', 'waiting_pickup']

export const PHOTO_TYPE_LABELS = {
  before_repair:    'ก่อนซ่อม',
  damage_spot:      'จุดเสียหาย',
  additional_claim: 'เพิ่มเติม',
  during_repair:    'ระหว่างซ่อม',
  after_repair:     'หลังซ่อม',
}

// รถที่อยู่ในอู่นานกว่านี้ถือว่าค้าง (แสดงลายเตือนบนบอร์ด)
export const OVERDUE_DAYS = 7
export const daysInYard = (job) =>
  job.date_in ? Math.floor((Date.now() - new Date(job.date_in)) / 86400000) : 0
