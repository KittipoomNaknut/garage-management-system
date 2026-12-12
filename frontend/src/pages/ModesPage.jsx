import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Monitor, Smartphone, Tv, ArrowRight, Check } from 'lucide-react'
import { getMode, setMode, MODES } from '../utils/mode'
import { RimMark } from '../components/brand/Marks'

const OPTIONS = [
  {
    key: 'desk', icon: Monitor, title: 'หน้าร้าน',
    text: 'รับรถ ออกใบเสร็จ ดูข้อมูลลูกค้าและรถครบทุกเมนู',
    points: ['รับรถใหม่และใบรับรถ', 'บอร์ดงานซ่อม', 'ใบเสร็จและ PDF'],
  },
  {
    key: 'tech', icon: Smartphone, title: 'ช่าง',
    text: 'หน้าจอเรียบง่าย ปุ่มใหญ่ ใช้บนแท็บเล็ตข้างรถได้สะดวก',
    points: ['ดูงานที่ต้องทำ', 'ส่งงานต่อในแตะเดียว', 'ถ่ายรูปเข้างาน'],
  },
  {
    key: 'display', icon: Tv, title: 'จอในอู่',
    text: 'บอร์ดเต็มจอสำหรับทีวีในอู่ อัปเดตเองทุก 30 วินาที',
    points: ['ตัวใหญ่ อ่านได้จากไกล', 'นาฬิกาและสรุปงาน', 'ไม่ต้องกดอะไร'],
  },
]

// Card tilts slightly toward the cursor
function tilt(e) {
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  e.currentTarget.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`
}
const untilt = (e) => { e.currentTarget.style.transform = '' }

export default function ModesPage() {
  const navigate = useNavigate()
  const [current, setCurrent] = useState(getMode())

  const choose = (key) => {
    setMode(key)
    setCurrent(key)
    navigate(MODES[key].path)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden">
      {/* soft shapes, like the light falling across a workshop floor */}
      <div aria-hidden="true" className="absolute -left-40 -top-40 w-[560px] h-[560px] rounded-full bg-white/[0.03]" />
      <div aria-hidden="true" className="absolute -right-32 bottom-[-220px] w-[640px] h-[640px] rounded-full bg-brand-400/[0.06]" />

      <div className="relative max-w-6xl mx-auto px-8 py-10">
        <header className="flex items-center justify-between">
          <span className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-400 text-gray-950 grid place-items-center"><RimMark size={22} /></span>
            <span className="font-semibold">Garage Management</span>
          </span>
          <Link to="/welcome" className="text-sm text-gray-300 hover:text-white underline-offset-4 hover:underline">
            ดูหน้าแนะนำ
          </Link>
        </header>

        <div className="mt-16 max-w-2xl animate-rise">
          <h1 className="text-5xl leading-tight font-semibold">เครื่องนี้ใช้ทำอะไร?</h1>
          <p className="mt-4 text-lg text-gray-300">เลือกโหมดที่เหมาะกับคนใช้ เปลี่ยนทีหลังได้ทุกเมื่อ</p>
        </div>

        <div role="radiogroup" aria-label="โหมดการใช้งาน" className="mt-12 grid md:grid-cols-3 gap-6">
          {OPTIONS.map(({ key, icon: Icon, title, text, points }, i) => {
            const active = current === key
            return (
              <button
                key={key}
                role="radio"
                aria-checked={active}
                onClick={() => choose(key)}
                onMouseMove={tilt}
                onMouseLeave={untilt}
                style={{ animationDelay: `${120 + i * 90}ms` }}
                className={`group text-left rounded-2xl p-7 animate-rise transition-[transform,background-color,border-color] duration-200 ease-out
                            border-2 ${active ? 'bg-white text-gray-950 border-brand-400' : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] hover:border-brand-400'}`}
              >
                <div className="flex items-start justify-between">
                  <span className={`w-14 h-14 rounded-2xl grid place-items-center transition-colors duration-200
                                    ${active ? 'bg-brand-400 text-gray-950' : 'bg-white/10 text-white group-hover:bg-brand-400 group-hover:text-gray-950'}`}>
                    <Icon size={26} aria-hidden="true" />
                  </span>
                  {active && (
                    <span className="badge bg-gray-950 text-white"><Check size={12} aria-hidden="true" />ใช้อยู่</span>
                  )}
                </div>
                <h2 className="mt-6 text-2xl">{title}</h2>
                <p className={`mt-2 text-[15px] leading-relaxed ${active ? 'text-gray-600' : 'text-gray-300'}`}>{text}</p>
                <ul className={`mt-5 space-y-2 text-sm ${active ? 'text-gray-700' : 'text-gray-300'}`}>
                  {points.map(p => (
                    <li key={p} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-400" aria-hidden="true" />{p}
                    </li>
                  ))}
                </ul>
                <span className={`mt-7 inline-flex items-center gap-2 font-medium ${active ? 'text-gray-950' : 'text-brand-400'}`}>
                  {active ? 'เปิดโหมดนี้' : 'ใช้โหมดนี้'}
                  <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
