import { useCallback, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { ToastContext } from '../../hooks/useToast'

export default function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null)
  const timer = useRef(null)

  const show = useCallback((text) => {
    clearTimeout(timer.current)
    setMsg({ text, id: Date.now() })
    timer.current = setTimeout(() => setMsg(null), 2600)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-[60]">
        {msg && (
          <div key={msg.id}
               className="animate-toast -translate-x-1/2 flex items-center gap-2.5 rounded-full bg-gray-950 text-white pl-3 pr-5 py-2.5 text-sm shadow-lift">
            <CheckCircle2 size={18} className="text-brand-400" aria-hidden="true" />
            {msg.text}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
