import { Plus } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'

const PAGES = [
  ['/jobs/new',    'รับรถใหม่'],
  ['/jobs/',       'ใบสั่งงาน'],
  ['/jobs',        'งานซ่อม'],
  ['/vehicles/',   'ประวัติรถ'],
  ['/vehicles',    'รถยนต์'],
  ['/customers',   'ลูกค้า'],
  ['/technicians', 'ช่าง'],
  ['/documents',   'เอกสาร'],
  ['/settings',    'ตั้งค่า'],
]

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const title = pathname === '/' ? 'ภาพรวม' : (PAGES.find(([p]) => pathname.startsWith(p)) || [null, ''])[1]

  return (
    <header className="h-16 shrink-0 bg-white border-b border-gray-200/70 px-8 flex items-center justify-between gap-6">
      <h1 className="text-xl text-gray-950 truncate">{title}</h1>
      <div className="flex items-center gap-5 shrink-0">
        <p className="hidden lg:block text-sm text-gray-500">
          {format(new Date(), 'EEEE d MMMM yyyy', { locale: th })}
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
