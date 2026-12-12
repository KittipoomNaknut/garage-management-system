import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Check, X, UserCheck, UserX, Hammer, Phone, Wrench } from 'lucide-react'
import { techniciansApi } from '../api'

const EMPTY_FORM = { code: '', first_name: '', last_name: '', phone: '', specialty: '', note: '', is_active: true }

function TechForm({ initial = EMPTY_FORM, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial)
  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.code.trim() || !form.first_name.trim() || !form.last_name.trim()) return
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">รหัสช่าง *</label>
          <input name="code" value={form.code} onChange={set} placeholder="T001"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">ชื่อ *</label>
          <input name="first_name" value={form.first_name} onChange={set} placeholder="ชื่อ"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">นามสกุล *</label>
          <input name="last_name" value={form.last_name} onChange={set} placeholder="นามสกุล"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">เบอร์โทร</label>
          <input name="phone" value={form.phone} onChange={set} placeholder="08x-xxx-xxxx"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">ความชำนาญ</label>
          <input name="specialty" value={form.specialty} onChange={set} placeholder="เช่น เครื่องยนต์, ไฟฟ้า"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">หมายเหตุ</label>
        <input name="note" value={form.note} onChange={set} placeholder="หมายเหตุเพิ่มเติม"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className="btn-secondary text-sm py-1.5">ยกเลิก</button>
        <button type="submit" disabled={saving} className="btn-primary text-sm py-1.5 flex items-center gap-1.5">
          <Check size={14} /> บันทึก
        </button>
      </div>
    </form>
  )
}

function TechCard({ tech, onEdit, onToggle }) {
  return (
    <div className={`card px-4 py-3 flex items-start justify-between gap-3 ${!tech.is_active ? 'opacity-50' : ''}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0
          ${tech.is_active ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-400'}`}>
          <Hammer size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm text-gray-800">{tech.first_name} {tech.last_name}</p>
            <span className="text-xs font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{tech.code}</span>
            {!tech.is_active && <span className="text-xs text-gray-400">(ไม่ได้ใช้งาน)</span>}
          </div>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {tech.phone && (
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Phone size={11} />{tech.phone}
              </span>
            )}
            {tech.specialty && (
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Wrench size={11} />{tech.specialty}
              </span>
            )}
          </div>
          {tech.note && <p className="text-xs text-gray-400 mt-1">{tech.note}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => onEdit(tech)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-brand-700 hover:bg-brand-50 transition-colors">
          <Pencil size={14} />
        </button>
        <button onClick={() => onToggle(tech)}
          title={tech.is_active ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
          className={`p-1.5 rounded-lg transition-colors ${tech.is_active
            ? 'text-gray-400 hover:text-red-500 hover:bg-red-50'
            : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}`}>
          {tech.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
        </button>
      </div>
    </div>
  )
}

export default function TechniciansPage() {
  const [techs,    setTechs]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showAll,  setShowAll]  = useState(false)
  const [adding,   setAdding]   = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await techniciansApi.list(false)
      setTechs(r.data)
    } catch {
      setError('โหลดข้อมูลไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleAdd = async (form) => {
    setSaving(true)
    setError('')
    try {
      await techniciansApi.create(form)
      setAdding(false)
      load()
    } catch (e) {
      setError(e?.response?.data?.detail || 'บันทึกไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (form) => {
    setSaving(true)
    setError('')
    try {
      await techniciansApi.update(editing.id, form)
      setEditing(null)
      load()
    } catch (e) {
      setError(e?.response?.data?.detail || 'บันทึกไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (tech) => {
    try {
      await techniciansApi.update(tech.id, { is_active: !tech.is_active })
      load()
    } catch {
      setError('อัพเดตไม่สำเร็จ')
    }
  }

  const active   = techs.filter(t => t.is_active)
  const inactive = techs.filter(t => !t.is_active)
  const displayed = showAll ? techs : active

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-garage-text">ช่าง</h1>
          <p className="text-xs text-garage-muted mt-0.5">{active.length} คน · {inactive.length} ไม่ได้ใช้งาน</p>
        </div>
        <div className="flex items-center gap-2">
          {inactive.length > 0 && (
            <button onClick={() => setShowAll(s => !s)} className="btn-ghost text-sm py-2">
              {showAll ? 'ซ่อนที่ปิดใช้งาน' : `แสดงทั้งหมด (${techs.length})`}
            </button>
          )}
          <button onClick={() => { setAdding(true); setEditing(null) }}
            className="btn-primary flex items-center gap-1.5 text-sm py-2">
            <Plus size={15} /> เพิ่มช่าง
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 flex justify-between">
          {error}
          <button onClick={() => setError('')}><X size={14} /></button>
        </div>
      )}

      {/* Add form */}
      {adding && (
        <div className="card px-5 py-4">
          <h2 className="font-semibold text-sm text-gray-700 mb-3">เพิ่มช่างใหม่</h2>
          <TechForm onSave={handleAdd} onCancel={() => setAdding(false)} saving={saving} />
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400 text-sm">กำลังโหลด...</div>
      ) : displayed.length === 0 ? (
        <div className="card px-5 py-12 text-center">
          <Hammer size={32} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-400">ยังไม่มีข้อมูลช่าง</p>
          <button onClick={() => setAdding(true)} className="btn-secondary text-sm mt-3">
            เพิ่มช่างคนแรก
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {displayed.map(tech =>
            editing?.id === tech.id ? (
              <div key={tech.id} className="card px-5 py-4">
                <h2 className="font-semibold text-sm text-gray-700 mb-3">แก้ไขข้อมูลช่าง</h2>
                <TechForm
                  initial={editing}
                  onSave={handleEdit}
                  onCancel={() => setEditing(null)}
                  saving={saving}
                />
              </div>
            ) : (
              <TechCard
                key={tech.id}
                tech={tech}
                onEdit={(t) => { setEditing(t); setAdding(false) }}
                onToggle={handleToggle}
              />
            )
          )}
        </div>
      )}

    </div>
  )
}
