import { INTAKE_CHECKLIST } from '../../utils/checklist'

export default function IntakeChecklist({ value = {}, onChange, readOnly = false }) {
  const toggle = (id) => {
    if (readOnly) return
    onChange({ ...value, [id]: !value[id] })
  }

  const checkedCount = Object.values(value).filter(Boolean).length
  const totalCount   = INTAKE_CHECKLIST.reduce((s, g) => s + g.items.length, 0)

  return (
    <div className="space-y-4">
      {!readOnly && (
        <p className="text-xs text-garage-muted">
          ทำเครื่องหมาย ✓ รายการที่มีอยู่ในรถ ณ วันรับเข้า
          <span className="ml-2 font-semibold text-brand-700">
            {checkedCount} / {totalCount} รายการ
          </span>
        </p>
      )}

      {INTAKE_CHECKLIST.map((group) => (
        <div key={group.cat}>
          <h4 className="text-xs font-semibold text-garage-muted uppercase tracking-wider mb-2 pb-1 border-b border-garage-border">
            {group.cat}
          </h4>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {group.items.map((item) => {
              const checked = !!value[item.id]
              return (
                <label
                  key={item.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors
                    ${readOnly ? '' : 'cursor-pointer'}
                    ${checked
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-gray-50 border-transparent hover:border-gray-200'}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(item.id)}
                    disabled={readOnly}
                    className="w-4 h-4 rounded accent-emerald-500 shrink-0"
                  />
                  <span className={`text-sm leading-snug
                    ${checked ? 'text-emerald-700 font-medium' : 'text-gray-600'}`}>
                    {item.label}
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
