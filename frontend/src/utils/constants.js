export const JOB_STATUS = {
  waiting_inspect: {
    label: 'รอตรวจสภาพ',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    dot:   'bg-amber-400',
    col:   'border-t-amber-400',
    order: 0,
  },
  waiting_parts: {
    label: 'รออะไหล่',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    dot:   'bg-blue-400',
    col:   'border-t-blue-400',
    order: 1,
  },
  in_progress: {
    label: 'กำลังซ่อม',
    color: 'bg-orange-100 text-orange-700 border-orange-200',
    dot:   'bg-orange-400',
    col:   'border-t-orange-400',
    order: 2,
  },
  waiting_pickup: {
    label: 'รอลูกค้ารับ',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dot:   'bg-emerald-400',
    col:   'border-t-emerald-400',
    order: 3,
  },
  completed: {
    label: 'เสร็จสิ้น',
    color: 'bg-gray-100 text-gray-500 border-gray-200',
    dot:   'bg-gray-400',
    col:   'border-t-gray-400',
    order: 4,
  },
  cancelled: {
    label: 'ยกเลิก',
    color: 'bg-red-100 text-red-600 border-red-200',
    dot:   'bg-red-400',
    col:   'border-t-red-400',
    order: 5,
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
