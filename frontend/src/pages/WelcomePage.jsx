import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Play, ArrowRight, X, ChevronLeft, ChevronRight, ClipboardList, QrCode, LayoutGrid,
  FileText, History, HardDrive, Monitor, Smartphone, Tv,
} from 'lucide-react'
import { RimMark } from '../components/brand/Marks'

// App screenshots live in /public/preview (taken from the real app with demo data)
const SHOTS = [
  { src: '/preview/dashboard.jpg', w: 1440, h: 813,  title: 'บอร์ดงานซ่อม', text: 'เห็นรถทุกคันในอู่ แยกตามขั้นตอน กดส่งต่องานได้ทันที' },
  { src: '/preview/tech.jpg',      w: 1440, h: 813,  title: 'โหมดช่าง',     text: 'ปุ่มใหญ่ ใช้ง่ายบนแท็บเล็ต ส่งงานต่อในแตะเดียว' },
  { src: '/preview/display.jpg',   w: 1440, h: 813,  title: 'จอในอู่',      text: 'บอร์ดเต็มจอสำหรับทีวี อัปเดตเองทุก 30 วินาที' },
  { src: '/preview/mobile.png',    w: 624,  h: 1120, title: 'ถ่ายรูปผ่าน QR', text: 'สแกนแล้วถ่ายรูปรถจากมือถือ รูปเข้างานทันที' },
]

const FEATURES = [
  { icon: ClipboardList, title: 'ใบรับรถครบในหน้าเดียว', text: 'ข้อมูลลูกค้า รถ ประกัน เลขไมล์ ระดับน้ำมัน และ checklist ตรวจสภาพ' },
  { icon: QrCode,        title: 'รูปจากมือถือผ่าน QR',   text: 'ไม่ต้องส่งไลน์ ไม่ต้องโอนไฟล์ รูปแยกประเภทเข้างานให้เอง' },
  { icon: LayoutGrid,    title: 'บอร์ดงานตามขั้นตอน',     text: 'รอตรวจ รออะไหล่ กำลังซ่อม รอรับรถ กดส่งต่อได้ในคลิกเดียว' },
  { icon: FileText,      title: 'ใบเสร็จ PDF ภาษาไทย',   text: 'ค่าแรง อะไหล่ ส่วนลด VAT คำนวณให้อัตโนมัติ' },
  { icon: History,       title: 'ประวัติรถทุกคัน',        text: 'ค้นจากทะเบียน ดูงานเก่าและรูปทั้งหมดของรถคันนั้น' },
  { icon: HardDrive,     title: 'ข้อมูลอยู่ในเครื่องร้าน', text: 'ทำงานในเครื่องของร้าน ใช้ได้แม้อินเทอร์เน็ตล่ม' },
]

function Tour({ onClose }) {
  const [i, setI] = useState(0)
  const go = useCallback((d) => setI(x => (x + d + SHOTS.length) % SHOTS.length), [])

  useEffect(() => {
    const t = setInterval(() => go(1), 5000)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => { clearInterval(t); window.removeEventListener('keydown', onKey) }
  }, [go, onClose])

  const s = SHOTS[i]
  return (
    <div role="dialog" aria-modal="true" aria-label="ตัวอย่างการทำงาน"
         className="fixed inset-0 z-50 bg-gray-950/90 flex items-center justify-center p-6" onClick={onClose}>
      <div className="w-full max-w-5xl" onClick={e => e.stopPropagation()}>
        <div className="relative rounded-2xl overflow-hidden bg-gray-900 grid place-items-center aspect-[16/9]">
          <img key={s.src} src={s.src} alt={s.title} width={s.w} height={s.h}
               className="max-h-full max-w-full object-contain animate-rise" />
          <button onClick={() => go(-1)} aria-label="ก่อนหน้า"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-gray-950 grid place-items-center">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button onClick={() => go(1)} aria-label="ถัดไป"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-gray-950 grid place-items-center">
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5 flex items-start justify-between gap-6 text-white">
          <div>
            <p className="text-xl font-semibold">{s.title}</p>
            <p className="text-gray-300 mt-1">{s.text}</p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            {SHOTS.map((x, k) => (
              <button key={x.src} onClick={() => setI(k)} aria-label={x.title}
                      className={`h-2 rounded-full transition-all duration-300 ${k === i ? 'w-8 bg-brand-400' : 'w-2 bg-white/30 hover:bg-white/60'}`} />
            ))}
            <button onClick={onClose} aria-label="ปิด" className="ml-3 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function WelcomePage() {
  const [tour, setTour] = useState(false)
  const [hover, setHover] = useState(false)

  return (
    <div className="min-h-screen bg-white text-gray-950">
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 text-white">
        <div aria-hidden="true" className="absolute -left-64 -top-48 w-[720px] h-[720px] rounded-full bg-white/[0.04]" />

        <header className="relative max-w-7xl mx-auto px-8 pt-8 flex items-center justify-between">
          <span className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-brand-400 text-gray-950 grid place-items-center"><RimMark size={24} /></span>
            <span className="text-xl font-semibold">Garage Management</span>
          </span>
          <Link to="/modes" className="btn-primary h-12 px-6 text-base">เริ่มใช้งาน</Link>
        </header>

        <div className="relative max-w-7xl mx-auto px-8 pt-20 pb-56 grid lg:grid-cols-[1fr_1.1fr] gap-10 items-center">
          <div className="animate-rise">
            <p className="text-2xl text-gray-300">ระบบจัดการอู่ซ่อมรถ</p>
            <h1 className="mt-4 text-[56px] leading-[1.15] font-medium">
              ดูแลรถทุกคันในอู่<br />ได้ง่ายในที่เดียว
            </h1>
            <button onClick={() => setTour(true)} className="mt-12 group flex items-center gap-5 text-left">
              <span className="w-20 h-20 rounded-full bg-brand-400 text-gray-950 grid place-items-center
                               transition-transform duration-300 group-hover:scale-110 shadow-brand">
                <Play size={28} fill="currentColor" className="ml-1" aria-hidden="true" />
              </span>
              <span className="text-lg text-gray-200 leading-snug">ดูตัวอย่างการทำงาน<br />ใช้เวลาไม่ถึง 1 นาที</span>
            </button>
          </div>

          {/* stacked screenshots — fan out on hover */}
          <div className="relative h-[460px] hidden lg:block animate-rise" style={{ animationDelay: '150ms' }}
               onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            {[
              { s: SHOTS[2], cls: 'left-[-6%] top-[150px] w-[78%]', rot: -6, out: [-30, 40] },
              { s: SHOTS[1], cls: 'left-[18%] top-[30px] w-[82%]',  rot: 4,  out: [30, -30] },
              { s: SHOTS[0], cls: 'left-[4%] top-[230px] w-[86%]',  rot: -2, out: [0, 50] },
            ].map(({ s, cls, rot, out }, k) => (
              <img key={s.src} src={s.src} alt="" width={s.w} height={s.h}
                   className={`absolute ${cls} rounded-xl shadow-2xl ring-1 ring-black/20 transition-transform duration-500 ease-out`}
                   style={{ transform: hover ? `translate(${out[0]}px, ${out[1]}px) rotate(${rot * 1.4}deg)` : `rotate(${rot}deg)`, zIndex: k }} />
            ))}
            <img src={SHOTS[3].src} alt="" width={SHOTS[3].w} height={SHOTS[3].h}
                 className="absolute right-[-2%] top-[200px] w-[24%] rounded-2xl shadow-2xl ring-1 ring-black/20 transition-transform duration-500 ease-out z-10"
                 style={{ transform: hover ? 'translate(24px, 10px) rotate(8deg)' : 'rotate(4deg)' }} />
          </div>
        </div>

        {/* curved floor, like the reference's sweeping white shape */}
        <svg aria-hidden="true" viewBox="0 0 1440 220" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-[180px]">
          <path d="M0 220 L0 150 Q 360 20 760 90 T 1440 60 L1440 220 Z" fill="#FFFFFF" />
          <path d="M0 150 Q 360 20 760 90 T 1440 60" fill="none" stroke="#FFC81F" strokeWidth="3" />
        </svg>
      </section>

      {/* ── Modes ──────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-8 py-20 grid lg:grid-cols-[auto_1fr] gap-12 items-center">
        <div className="flex items-baseline gap-4">
          <span className="text-[140px] leading-none font-semibold text-gray-950">3</span>
          <span className="text-3xl font-semibold leading-tight">โหมด<br />ในโปรแกรมเดียว</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: Monitor,    t: 'หน้าร้าน', d: 'รับรถ ออกใบเสร็จ ครบทุกเมนู' },
            { icon: Smartphone, t: 'ช่าง',     d: 'ปุ่มใหญ่ ใช้ง่ายบนแท็บเล็ต' },
            { icon: Tv,         t: 'จอในอู่',  d: 'บอร์ดเต็มจอสำหรับทีวี' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl bg-gray-50 p-6 transition-all duration-300 hover:bg-brand-400 hover:-translate-y-1 group">
              <Icon size={28} aria-hidden="true" />
              <p className="mt-5 text-xl font-semibold">{t}</p>
              <p className="mt-1 text-gray-600 group-hover:text-gray-900">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-8 py-20">
          <h2 className="text-4xl max-w-xl leading-tight">ทุกอย่างที่อู่ต้องใช้ ไม่มีอะไรเกิน</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="group">
                <span className="w-12 h-12 rounded-xl bg-white shadow-card grid place-items-center
                                 transition-all duration-300 group-hover:bg-brand-400 group-hover:rotate-6">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <p className="mt-5 text-lg font-semibold">{title}</p>
                <p className="mt-1.5 text-gray-600 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-8 py-20">
        <div className="rounded-3xl bg-gray-900 text-white px-12 py-14 flex flex-wrap items-center justify-between gap-8">
          <div>
            <h2 className="text-4xl">พร้อมเริ่มแล้วใช่ไหม?</h2>
            <p className="mt-3 text-gray-300 text-lg">เลือกโหมดที่ใช้กับเครื่องนี้ แล้วเริ่มรับรถคันแรกได้เลย</p>
          </div>
          <Link to="/modes" className="btn-primary h-14 px-8 text-lg group">
            เลือกโหมดการใช้งาน
            <ArrowRight size={20} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {tour && <Tour onClose={() => setTour(false)} />}
    </div>
  )
}
