import { NavLink } from 'react-router-dom'
import { Gauge, Wrench, Car, Users, HardHat, FileText, Settings } from 'lucide-react'
import { useShop } from '../../contexts/ShopContext'
import { RimMark } from '../brand/Marks'

const GROUPS = [
  { label: 'Workshop', items: [
    { to: '/',      icon: Gauge,  label: 'ภาพรวม', end: true },
    { to: '/jobs',  icon: Wrench, label: 'งานซ่อม' },
  ]},
  { label: 'Records', items: [
    { to: '/vehicles',    icon: Car,     label: 'รถยนต์' },
    { to: '/customers',   icon: Users,   label: 'ลูกค้า' },
    { to: '/technicians', icon: HardHat, label: 'ช่าง' },
  ]},
  { label: 'Office', items: [
    { to: '/documents', icon: FileText, label: 'เอกสาร' },
    { to: '/settings',  icon: Settings, label: 'ตั้งค่า' },
  ]},
]

export default function Sidebar() {
  const { shop } = useShop()
  const shopName = shop?.shop_name || 'Auto Repair Service'

  return (
    <aside className="w-[232px] shrink-0 h-screen bg-garage-chrome bg-tread text-gray-300 flex flex-col">
      {/* Identity */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 shrink-0 rounded-lg bg-brand-700 text-white grid place-items-center">
            <RimMark size={20} />
          </span>
          <div className="min-w-0">
            <p className="font-display font-semibold text-[15px] text-white leading-tight truncate" title={shopName}>
              {shopName}
            </p>
            <p className="text-[11px] text-gray-400 leading-tight mt-0.5">ระบบจัดการอู่ซ่อมรถ</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto" aria-label="เมนูหลัก">
        {GROUPS.map(group => (
          <div key={group.label} className="mb-5">
            <p className="px-3 mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">{group.label}</p>
            <ul className="space-y-px">
              {group.items.map(({ to, icon: Icon, label, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `relative flex items-center gap-3 h-10 px-3 rounded-md text-sm transition-colors duration-150
                       focus-visible:ring-offset-garage-chrome
                       ${isActive
                         ? 'bg-white/[0.07] text-white font-medium before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-brand-600'
                         : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'}`
                    }
                  >
                    <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-white/[0.06] flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">Garage MS</span>
        <span className="font-mono text-[10px] text-gray-500">v1.0</span>
      </div>
    </aside>
  )
}
