const LEVELS = [
  { value: 'empty', label: 'E' },
  { value: '1/4',   label: '¼' },
  { value: '1/2',   label: '½' },
  { value: '3/4',   label: '¾' },
  { value: 'full',  label: 'F' },
]

// Dashboard fuel gauge: 180° arc, needle sweeps E (left) → F (right)
function Gauge({ index }) {
  const angle = index < 0 ? -90 : -90 + index * 45   // -90° = E, +90° = F
  const low = index >= 0 && index <= 1
  const ticks = LEVELS.map((_, i) => {
    const a = (180 + i * 45) * Math.PI / 180
    return [40 + 30 * Math.cos(a), 40 + 30 * Math.sin(a), 40 + 25 * Math.cos(a), 40 + 25 * Math.sin(a)]
  })
  return (
    <svg width="80" height="48" viewBox="0 0 80 48" aria-hidden="true" className="shrink-0">
      <path d="M8 40 A32 32 0 0 1 72 40" fill="none" stroke="#E2E2E6" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 40 A32 32 0 0 1 17.4 17.4" fill="none" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
      {ticks.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8E8E96" strokeWidth="1.5" />
      ))}
      <text x="6" y="47" fontSize="8" fontFamily="Bai Jamjuree" fontWeight="700" fill="#DC2626">E</text>
      <text x="68" y="47" fontSize="8" fontFamily="Bai Jamjuree" fontWeight="700" fill="#3F3F45">F</text>
      {index >= 0 && (
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '40px 40px', transition: 'transform 300ms cubic-bezier(0.2,0.8,0.2,1)' }}>
          <line x1="40" y1="40" x2="40" y2="14" stroke={low ? '#DC2626' : '#202024'} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      <circle cx="40" cy="40" r="4" fill="#202024" />
    </svg>
  )
}

export default function FuelLevelSelector({ value, onChange }) {
  const selectedIdx = LEVELS.findIndex(l => l.value === value)

  return (
    <div className="flex items-center gap-4">
      <Gauge index={selectedIdx} />
      <div role="radiogroup" aria-label="ระดับน้ำมัน" className="inline-flex rounded-lg border border-gray-200 overflow-hidden divide-x divide-gray-200">
        {LEVELS.map(level => {
          const active = level.value === value
          return (
            <button
              key={level.value}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={level.value === 'empty' ? 'ว่าง' : level.value === 'full' ? 'เต็มถัง' : level.value}
              onClick={() => onChange(active ? null : level.value)}
              className={`h-10 w-11 font-plate text-sm font-bold transition-colors duration-150
                ${active ? 'bg-brand-400 text-gray-950' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
            >
              {level.label}
            </button>
          )
        })}
      </div>
      {!value && <span className="text-xs text-gray-500">ยังไม่ระบุ</span>}
    </div>
  )
}
