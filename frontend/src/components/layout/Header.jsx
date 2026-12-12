import { Plus } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'

const PAGES = [
  ['/jobs/new',    'รับรถใหม่',     'บันทึกใบรับรถและข้อมูลลูกค้า'],
  ['/jobs/',       'ใบสั่งงาน',     'รายละเอียดงานซ่อม'],
  ['/jobs',        'งานซ่อม',       'Job Order ทั้งหมด'],
  ['/vehicles/',   'ประวัติรถ',     'งานซ่อมและรูปภาพของรถคันนี้'],
  ['/vehicles',    'รถยนต์',        'ทะเบียนรถในระบบ'],
  ['/customers',   'ลูกค้า',        'รายชื่อและข้อมูลติดต่อ'],
  ['/technicians', 'ช่าง',          'ทีมช่างในอู่'],
  ['/documents',   'เอกสาร',        'ใบเสร็จและใบรับรถออก'],
  ['/settings',    'ตั้งค่า',        'ข้อมูลร้านและการตั้งค่าระบบ'],
]

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [, title, subtitle] = pathname === '/'
    ? [null, 'ภาพรวมอู่', 'รถที่อยู่ในอู่ตอนนี้ แยกตามขั้นตอน']
    : PAGES.find(([p]) => pathname.startsWith(p)) || [null, 'Auto Repair', '']

  return (
    <header className="h-16 shrink-0 bg-white border-b border-garage-border px-6 flex items-center justify-between gap-6">
      <div className="min-w-0">
        <h1 className="text-[19px] font-semibold text-gray-950 leading-tight truncate">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 truncate">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <p className="hidden lg:block text-right leading-tight">
          <span className="block eyebrow">{format(new Date(), 'EEEE', { locale: th })}</span>
          <span className="text-sm text-gray-700">{format(new Date(), 'd MMMM yyyy', { locale: th })}</span>
        </p>
        {pathname !== '/jobs/new' && (
          <button onClick={() => navigate('/jobs/new')} className="btn-primary text-sm h-10">
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            รับรถใหม่
          </button>
        )}
      </div>
    </header>
  )
}
