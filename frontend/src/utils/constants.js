export const JOB_STATUS = {
  waiting_inspect: {
    label: 'รอตรวจสภาพ', short: 'รอตรวจ', order: 0,
    color: 'bg-slate-100 text-slate-700', dot: 'bg-slate-400', bar: 'bg-slate-400', text: 'text-slate-600', soft: 'bg-slate-50',
  },
  waiting_parts: {
    label: 'รออะไหล่', short: 'รออะไหล่', order: 1,
    color: 'bg-orange-50 text-orange-700', dot: 'bg-orange-500', bar: 'bg-orange-500', text: 'text-orange-700', soft: 'bg-orange-50',
  },
  in_progress: {
    label: 'กำลังซ่อม', short: 'กำลังซ่อม', order: 2,
    color: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500', bar: 'bg-blue-500', text: 'text-blue-700', soft: 'bg-blue-50',
  },
  waiting_pickup: {
    label: 'รอลูกค้ารับ', short: 'พร้อมส่งมอบ', order: 3,
    color: 'bg-green-50 text-green-700', dot: 'bg-green-500', bar: 'bg-green-500', text: 'text-green-700', soft: 'bg-green-50',
  },
  completed: {
    label: 'เสร็จสิ้น', short: 'เสร็จสิ้น', order: 4,
    color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400', bar: 'bg-gray-400', text: 'text-gray-600', soft: 'bg-gray-50',
  },
  cancelled: {
    label: 'ยกเลิก', short: 'ยกเลิก', order: 5,
    color: 'bg-red-50 text-red-700', dot: 'bg-red-500', bar: 'bg-red-500', text: 'text-red-700', soft: 'bg-red-50',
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

// ขั้นถัดไปของแต่ละสถานะ (ใช้ทั้งบอร์ดหน้าร้านและโหมดช่าง)
export const NEXT_STATUS = {
  waiting_inspect: 'waiting_parts',
  waiting_parts:   'in_progress',
  in_progress:     'waiting_pickup',
  waiting_pickup:  'completed',
}

export const greeting = (d = new Date()) => {
  const h = d.getHours()
  return h < 12 ? 'สวัสดีตอนเช้า' : h < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น'
}
