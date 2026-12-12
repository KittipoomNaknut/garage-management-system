import { NavLink, Link } from 'react-router-dom'
import { LayoutGrid, Wrench, Car, Users, HardHat, FileText, Settings, Repeat } from 'lucide-react'
import { useShop } from '../../contexts/ShopContext'
import { RimMark } from '../brand/Marks'

const NAV = [
  { to: '/',            icon: LayoutGrid, label: 'ภาพรวม', end: true },
  { to: '/jobs',        icon: Wrench,     label: 'งานซ่อม' },
  { to: '/vehicles',    icon: Car,        label: 'รถยนต์' },
  { to: '/customers',   icon: Users,      label: 'ลูกค้า' },
  { to: '/technicians', icon: HardHat,    label: 'ช่าง' },
  { to: '/documents',   icon: FileText,   label: 'เอกสาร' },
  { to: '/settings',    icon: Settings,   label: 'ตั้งค่า' },
]

export default function Sidebar() {
  const { shop } = useShop()
  const shopName = shop?.shop_name || 'Auto Repair Service'

  return (
    <aside className="w-[232px] shrink-0 h-screen bg-gray-900 text-white flex flex-col">
      <div className="px-5 pt-6 pb-6 flex items-center gap-3">
        <span className="w-10 h-10 shrink-0 rounded-xl bg-brand-400 text-gray-950 grid place-items-center">
          <RimMark size={22} />
        </span>
        <p className="font-semibold text-[15px] leading-tight line-clamp-2" title={shopName}>{shopName}</p>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto" aria-label="เมนูหลัก">
        <ul className="space-y-1">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 h-11 px-3.5 rounded-lg text-[15px] transition-all duration-200 focus-visible:ring-offset-gray-900
                   ${isActive
                     ? 'bg-brand-400 text-gray-950 font-medium'
                     : 'text-gray-300 hover:text-white hover:bg-white/[0.06] hover:translate-x-0.5'}`
                }
              >
                <Icon size={18} strokeWidth={2} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-3">
        <Link to="/modes"
              className="flex items-center gap-3 h-11 px-3.5 rounded-lg text-sm text-gray-300 hover:text-white
                         border border-white/10 hover:border-white/25 transition-colors duration-200">
          <Repeat size={16} aria-hidden="true" />
          เปลี่ยนโหมด
        </Link>
      </div>
    </aside>
  )
}
