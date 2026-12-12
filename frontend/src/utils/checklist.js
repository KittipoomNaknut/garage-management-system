// Intake checklist template — stored here as default
// Phase future: fetch from AppConfig key "intake_checklist_template" to allow runtime edits
export const INTAKE_CHECKLIST = [
  {
    cat: 'ของมีค่าในรถ',
    items: [
      { id: 'val_cash',  label: 'เงินสด / สิ่งของมีค่า' },
      { id: 'val_docs',  label: 'เอกสารสำคัญ' },
      { id: 'val_elec',  label: 'อุปกรณ์อิเล็กทรอนิกส์' },
    ],
  },
  {
    cat: 'อุปกรณ์ประจำรถ',
    items: [
      { id: 'eq_jack',  label: 'แม่แรง' },
      { id: 'eq_tools', label: 'ประแจ / ชุดเครื่องมือ' },
      { id: 'eq_spare', label: 'ยางอะไหล่' },
      { id: 'eq_fuse',  label: 'ฟิวส์สำรอง' },
    ],
  },
  {
    cat: 'อุปกรณ์เสริม',
    items: [
      { id: 'acc_audio', label: 'เครื่องเสียง / วิทยุ' },
      { id: 'acc_cam',   label: 'กล้องหน้ารถ' },
      { id: 'acc_gps',   label: 'GPS / ที่ชาร์จ' },
    ],
  },
  {
    cat: 'สภาพภายนอก',
    items: [
      { id: 'ext_fg', label: 'กระจกหน้า' },
      { id: 'ext_rg', label: 'กระจกหลัง' },
      { id: 'ext_sm', label: 'กระจกมองข้าง ซ้าย / ขวา' },
      { id: 'ext_hl', label: 'ไฟหน้า' },
      { id: 'ext_tl', label: 'ไฟท้าย' },
      { id: 'ext_bf', label: 'กันชนหน้า' },
      { id: 'ext_br', label: 'กันชนหลัง' },
    ],
  },
]
