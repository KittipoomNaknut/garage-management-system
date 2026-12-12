import { Fuel } from 'lucide-react'

const LEVELS = [
  { value: 'empty', label: 'E',  fill: 'bg-red-400',   ring: 'ring-red-300' },
  { value: '1/4',   label: '¼',  fill: 'bg-amber-400', ring: 'ring-amber-300' },
  { value: '1/2',   label: '½',  fill: 'bg-amber-400', ring: 'ring-amber-300' },
  { value: '3/4',   label: '¾',  fill: 'bg-green-400', ring: 'ring-green-300' },
  { value: 'full',  label: 'F',  fill: 'bg-green-500', ring: 'ring-green-400' },
]

export default function FuelLevelSelector({ value, onChange }) {
  const selectedIdx = LEVELS.findIndex(l => l.value === value)

  return (
    <div className="flex items-center gap-3">
      <Fuel size={16} className="text-garage-muted shrink-0" />
      <div className="flex items-center gap-1.5">
        {LEVELS.map((level, i) => {
          const isCurrent = level.value === value
          const isFilled  = i <= selectedIdx && selectedIdx !== -1
          return (
            <button
              key={level.value}
              type="button"
              onClick={() => onChange(isCurrent ? null : level.value)}
              title={level.label}
              className={`h-9 w-10 rounded-lg text-sm font-bold transition-all duration-150
                ${isCurrent
                  ? `${level.fill} text-white ring-2 ring-offset-1 ${level.ring}`
                  : isFilled
                    ? `${level.fill} text-white opacity-60`
                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
            >
              {level.label}
            </button>
          )
        })}
      </div>
      {!value && <span className="text-xs text-garage-muted">ไม่ได้ระบุ</span>}
    </div>
  )
}
