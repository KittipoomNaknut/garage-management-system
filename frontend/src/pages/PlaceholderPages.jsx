import { Wrench } from 'lucide-react'

export function PlaceholderPage({ title }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center">
        <Wrench size={24} className="text-brand-700" />
      </div>
      <div className="text-center">
        <p className="font-bold text-garage-text">{title}</p>
        <p className="text-sm text-garage-muted mt-1">จะพัฒนาใน Phase ถัดไป</p>
      </div>
    </div>
  )
}

