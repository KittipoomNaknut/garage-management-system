import { Bell, Search, Plus } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const PAGE_TITLES = {
  '/':            { title: 'Dashboard', subtitle: 'ภาพรวมงานในอู่' },
  '/jobs':        { title: 'งานซ่อม',  subtitle: 'รายการ Job Order ทั้งหมด' },
  '/vehicles':    { title: 'รถยนต์',   subtitle: 'ข้อมูลรถในระบบ' },
  '/customers':   { title: 'ลูกค้า',   subtitle: 'ข้อมูลลูกค้าทั้งหมด' },
  '/technicians': { title: 'ช่าง',     subtitle: 'รายชื่อช่างในอู่' },
  '/documents':   { title: 'เอกสาร',  subtitle: 'เอกสารและใบเสร็จ' },
  '/settings':    { title: 'ตั้งค่า',  subtitle: 'การตั้งค่าระบบ' },
}

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const page = PAGE_TITLES[pathname] || { title: 'Auto Repair', subtitle: '' }

  return (
    <header className="h-16 bg-white border-b border-garage-border px-6 flex items-center justify-between shrink-0">
      {/* Title */}
      <div>
        <h1 className="text-lg font-bold text-garage-text leading-tight">{page.title}</h1>
        <p className="text-xs text-garage-muted">{page.subtitle}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button className="btn-ghost p-2 rounded-lg">
          <Search size={18} />
        </button>
        <button className="btn-ghost p-2 rounded-lg relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-700 rounded-full" />
        </button>
        <div className="w-px h-6 bg-garage-border mx-1" />
        <button
          onClick={() => navigate('/jobs/new')}
          className="btn-primary flex items-center gap-2 text-sm py-2 px-3"
        >
          <Plus size={16} strokeWidth={2.5} />
          รับรถใหม่
        </button>
      </div>
    </header>
  )
}
