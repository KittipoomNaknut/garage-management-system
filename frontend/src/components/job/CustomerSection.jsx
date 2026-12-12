import { useState, useEffect } from 'react'
import { Search, User, Phone, X, Plus } from 'lucide-react'
import { customersApi } from '../../api'

const EMPTY_FORM = { first_name: '', last_name: '', phone: '', phone_alt: '', address: '' }

export default function CustomerSection({ onChange }) {
  const [query,       setQuery]       = useState('')
  const [results,     setResults]     = useState([])
  const [searching,   setSearching]   = useState(false)
  const [showDrop,    setShowDrop]    = useState(false)
  const [selected,    setSelected]    = useState(null)   // existing customer
  const [creating,    setCreating]    = useState(false)  // inline create form
  const [form,        setForm]        = useState(EMPTY_FORM)

  // debounced search
  useEffect(() => {
    if (!query.trim() || selected || creating) return
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await customersApi.list({ search: query, limit: 6 })
        setResults(res.data)
        setShowDrop(true)
      } catch { /* ignore */ }
      finally { setSearching(false) }
    }, 300)
    return () => clearTimeout(t)
  }, [query, selected, creating])

  const pick = (c) => {
    setSelected(c)
    setShowDrop(false)
    setQuery('')
    onChange({ mode: 'existing', id: c.id })
  }

  const startCreate = () => {
    const prePhone = /^\d/.test(query) ? query : ''
    setForm({ ...EMPTY_FORM, phone: prePhone })
    setCreating(true)
    setShowDrop(false)
    onChange({ mode: 'new', form: { ...EMPTY_FORM, phone: prePhone } })
  }

  const updateForm = (field, val) => {
    const next = { ...form, [field]: val }
    setForm(next)
    onChange({ mode: 'new', form: next })
  }

  const clear = () => {
    setSelected(null)
    setCreating(false)
    setForm(EMPTY_FORM)
    setQuery('')
    setResults([])
    setShowDrop(false)
    onChange({ mode: 'none' })
  }

  // ── selected ──────────────────────────────────────────────────
  if (selected) {
    return (
      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <User size={15} className="text-emerald-600" />
          </div>
          <div>
            <p className="font-semibold text-sm text-gray-800">{selected.first_name} {selected.last_name}</p>
            {selected.phone && (
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                <Phone size={10} /> {selected.phone}
              </p>
            )}
          </div>
        </div>
        <button type="button" onClick={clear} className="text-gray-400 hover:text-gray-600 p-1">
          <X size={15} />
        </button>
      </div>
    )
  }

  // ── inline create form ─────────────────────────────────────────
  if (creating) {
    return (
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-blue-700 flex items-center gap-1.5">
            <Plus size={14} /> เพิ่มลูกค้าใหม่
          </p>
          <button type="button" onClick={clear} className="text-gray-400 hover:text-gray-600 p-1">
            <X size={15} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">ชื่อ <span className="text-brand-700">*</span></label>
            <input className="input" placeholder="ชื่อ" value={form.first_name}
              onChange={e => updateForm('first_name', e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">นามสกุล <span className="text-brand-700">*</span></label>
            <input className="input" placeholder="นามสกุล" value={form.last_name}
              onChange={e => updateForm('last_name', e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">เบอร์โทร</label>
            <input className="input" placeholder="0xx-xxx-xxxx" value={form.phone}
              onChange={e => updateForm('phone', e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">เบอร์สำรอง</label>
            <input className="input" placeholder="เบอร์สำรอง" value={form.phone_alt}
              onChange={e => updateForm('phone_alt', e.target.value)} />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-gray-500 mb-1 block">ที่อยู่</label>
            <input className="input" placeholder="ที่อยู่" value={form.address}
              onChange={e => updateForm('address', e.target.value)} />
          </div>
        </div>
      </div>
    )
  }

  // ── search ─────────────────────────────────────────────────────
  return (
    <div className="relative">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-garage-muted pointer-events-none" />
        <input
          className="input pl-9"
          placeholder="ค้นหาด้วยชื่อหรือเบอร์โทร..."
          value={query}
          onChange={e => { setQuery(e.target.value); setShowDrop(true) }}
          onFocus={() => query && setShowDrop(true)}
          onBlur={() => setTimeout(() => setShowDrop(false), 150)}
        />
      </div>

      {showDrop && query && (
        <div className="absolute z-20 mt-1 w-full bg-white rounded-xl shadow-lift border border-garage-border overflow-hidden">
          {searching && (
            <p className="px-4 py-3 text-sm text-garage-muted">กำลังค้นหา...</p>
          )}
          {!searching && results.map(c => (
            <button key={c.id} type="button" onMouseDown={() => pick(c)}
              className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-b border-garage-border last:border-0">
              <p className="text-sm font-medium">{c.first_name} {c.last_name}</p>
              {c.phone && <p className="text-xs text-garage-muted">{c.phone}</p>}
            </button>
          ))}
          {!searching && results.length === 0 && (
            <p className="px-4 py-2.5 text-sm text-garage-muted">ไม่พบลูกค้า</p>
          )}
          <button type="button" onMouseDown={startCreate}
            className="w-full text-left px-4 py-2.5 bg-blue-50 hover:bg-blue-100 border-t border-blue-100 flex items-center gap-2">
            <Plus size={13} className="text-blue-600" />
            <span className="text-sm font-medium text-blue-700">เพิ่มลูกค้าใหม่</span>
          </button>
        </div>
      )}
    </div>
  )
}
