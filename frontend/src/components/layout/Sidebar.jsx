import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Car, Users, Wrench,
  FileText, Settings, ChevronRight, Hammer
} from 'lucide-react'
import { useShop } from '../../contexts/ShopContext'

const nav = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard',       end: true },
  { to: '/jobs',       icon: Wrench,          label: 'งานซ่อม' },
  { to: '/vehicles',   icon: Car,             label: 'รถยนต์' },
  { to: '/customers',  icon: Users,           label: 'ลูกค้า' },
  { to: '/technicians',icon: Hammer,          label: 'ช่าง' },
  { to: '/documents',  icon: FileText,        label: 'เอกสาร' },
  { to: '/settings',   icon: Settings,        label: 'ตั้งค่า' },
]

export default function Sidebar() {
  const { shop } = useShop()
  const shopName = shop?.shop_name || 'Auto Repair'
  const [line1, line2] = shopName.includes(' ')
    ? [shopName.substring(0, shopName.lastIndexOf(' ')), shopName.substring(shopName.lastIndexOf(' ') + 1)]
    : [shopName, '']

  return (
    <aside className="w-60 shrink-0 h-screen bg-white border-r border-garage-border flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-garage-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-700 flex items-center justify-center shadow-brand">
            <Car size={18} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <p className="font-bold text-sm text-garage-text leading-tight">{line1}</p>
            {line2 && <p className="text-xs text-brand-700 font-semibold">{line2}</p>}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
               ${isActive
                 ? 'bg-brand-700 text-white shadow-brand'
                 : 'text-gray-600 hover:bg-brand-50 hover:text-brand-700'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={14} />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-garage-border">
        <p className="text-xs text-garage-muted text-center">Auto Repair Service v1.0</p>
      </div>
    </aside>
  )
}
