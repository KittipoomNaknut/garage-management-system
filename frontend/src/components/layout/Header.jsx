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
    ? [null, 'ภาพรวมอู่', 'รถที่อยู่ในความดูแลวันนี้']
    : PAGES.find(([p]) => pathname.startsWith(p)) || [null, 'Auto Repair', '']

  return (
    <header className="shrink-0 bg-garage-bg">
      <div className="h-[76px] px-8 lg:px-10 flex items-end justify-between gap-6 pb-4">
        <div className="min-w-0">
          {subtitle && <p className="mb-1.5 text-xs text-gray-500 truncate">{subtitle}</p>}
          <h1 className="text-[26px] leading-none text-gray-950 truncate">{title}</h1>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <p className="hidden lg:block text-right leading-tight">
            <span className="block eyebrow">{format(new Date(), 'EEEE', { locale: th })}</span>
            <span className="font-serif text-[15px] text-gray-800">{format(new Date(), 'd MMMM yyyy', { locale: th })}</span>
          </p>
          {pathname !== '/jobs/new' && (
            <button onClick={() => navigate('/jobs/new')} className="btn-primary text-sm h-10">
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              รับรถใหม่
            </button>
          )}
        </div>
      </div>
      <div className="seam mx-8 lg:mx-10" aria-hidden="true" />
    </header>
  )
}
