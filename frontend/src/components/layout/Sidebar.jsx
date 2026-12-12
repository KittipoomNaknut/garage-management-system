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
    <aside className="relative w-[240px] shrink-0 h-screen bg-garage-chrome bg-perforated text-garage-ivory flex flex-col">
      {/* stitched edge, like the seam on a leather seat */}
      <div className="seam-v absolute right-1.5 top-0 bottom-0" aria-hidden="true" />

      {/* Identity */}
      <div className="px-6 pt-8 pb-7">
        <span className="w-10 h-10 rounded-full border border-brand-400/60 text-brand-400 grid place-items-center">
          <RimMark size={22} />
        </span>
        <p className="mt-4 font-serif text-[19px] leading-snug text-garage-ivory" title={shopName}>
          {shopName}
        </p>
        <p className="mt-1 text-[10.5px] uppercase tracking-label text-gray-400">Service Atelier</p>
      </div>

      <div className="mx-6 h-px bg-garage-ivory/10" aria-hidden="true" />

      {/* Navigation */}
      <nav className="flex-1 px-3 pt-6 overflow-y-auto" aria-label="เมนูหลัก">
        {GROUPS.map(group => (
          <div key={group.label} className="mb-6">
            <p className="px-3 mb-2 text-[10px] uppercase tracking-label text-gray-500">{group.label}</p>
            <ul>
              {group.items.map(({ to, icon: Icon, label, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 h-10 px-3 text-[14px] transition-colors duration-200
                       focus-visible:ring-offset-garage-chrome
                       ${isActive ? 'text-brand-400' : 'text-gray-400 hover:text-garage-ivory'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                        <span>{label}</span>
                        <span aria-hidden="true"
                          className={`ml-auto h-px bg-brand-400 transition-all duration-300 ${isActive ? 'w-5' : 'w-0 group-hover:w-2 group-hover:bg-gray-500'}`} />
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-6 py-5">
        <p className="text-[10px] uppercase tracking-label text-gray-500">Garage Management · v1.0</p>
      </div>
    </aside>
  )
}
