// Stage colours carry workshop meaning: steel = inspection, amber = waiting on parts,
// ink blue = on the lift, green = flagged ready for the customer.
export const JOB_STATUS = {
  waiting_inspect: {
    label: 'รอตรวจสภาพ', code: 'INSPECT', order: 0,
    color: 'bg-[#EEF1F4] text-status-inspect', dot: 'bg-status-inspect', bar: 'bg-status-inspect', text: 'text-status-inspect',
  },
  waiting_parts: {
    label: 'รออะไหล่', code: 'PARTS', order: 1,
    color: 'bg-[#FBF3E4] text-status-parts', dot: 'bg-[#D9961F]', bar: 'bg-[#D9961F]', text: 'text-status-parts',
  },
  in_progress: {
    label: 'กำลังซ่อม', code: 'ON LIFT', order: 2,
    color: 'bg-[#EAF0FC] text-status-repair', dot: 'bg-status-repair', bar: 'bg-status-repair', text: 'text-status-repair',
  },
  waiting_pickup: {
    label: 'รอลูกค้ารับ', code: 'READY', order: 3,
    color: 'bg-[#E7F4EC] text-status-pickup', dot: 'bg-status-pickup', bar: 'bg-status-pickup', text: 'text-status-pickup',
  },
  completed: {
    label: 'เสร็จสิ้น', code: 'DONE', order: 4,
    color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400', bar: 'bg-gray-400', text: 'text-gray-600',
  },
  cancelled: {
    label: 'ยกเลิก', code: 'VOID', order: 5,
    color: 'bg-brand-50 text-brand-800', dot: 'bg-brand-600', bar: 'bg-brand-600', text: 'text-brand-800',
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
