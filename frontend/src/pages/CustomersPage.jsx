import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, RefreshCw, Pencil, Trash2, AlertTriangle, User } from 'lucide-react'
import { customersApi } from '../api'
import Modal from '../components/ui/Modal'

const EMPTY_FORM = {
  first_name: '', last_name: '', id_card_no: '',
  phone: '', phone_alt: '', email: '',
  address: '', sub_district: '', district: '', province: '', postal_code: '',
  note: '',
}

function CustomerForm({ form, onChange }) {
  const f = (field) => ({
    value: form[field],
    onChange: e => onChange({ ...form, [field]: e.target.value }),
  })
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">ชื่อ <span className="text-brand-700">*</span></label>
          <input className="input" placeholder="ชื่อ" {...f('first_name')} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">นามสกุล <span className="text-brand-700">*</span></label>
          <input className="input" placeholder="นามสกุล" {...f('last_name')} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">เบอร์โทร</label>
          <input className="input" placeholder="0xx-xxx-xxxx" {...f('phone')} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">เบอร์สำรอง</label>
          <input className="input" placeholder="เบอร์สำรอง" {...f('phone_alt')} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">เลขบัตรประชาชน</label>
          <input className="input font-mono" placeholder="x-xxxx-xxxxx-xx-x" {...f('id_card_no')} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">อีเมล</label>
          <input className="input" type="email" placeholder="email@example.com" {...f('email')} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-garage-muted uppercase tracking-wider mb-2">ที่อยู่</p>
        <div className="space-y-2">
          <input className="input" placeholder="ที่อยู่ / บ้านเลขที่ / ซอย / ถนน" {...f('address')} />
          <div className="grid grid-cols-2 gap-2">
            <input className="input" placeholder="ตำบล / แขวง" {...f('sub_district')} />
            <input className="input" placeholder="อำเภอ / เขต" {...f('district')} />
            <input className="input" placeholder="จังหวัด" {...f('province')} />
            <input className="input" placeholder="รหัสไปรษณีย์" {...f('postal_code')} />
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-500 mb-1 block">หมายเหตุ</label>
        <textarea className="input resize-none" rows={2} placeholder="หมายเหตุ..." {...f('note')} />
      </div>
    </div>
  )
}

export default function CustomersPage() {
  const [customers,   setCustomers]   = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search,      setSearch]      = useState('')

  const [modal,   setModal]   = useState(null)   // null | 'create' | 'edit'
  const [editing, setEditing] = useState(null)   // customer object
  const [form,    setForm]    = useState(EMPTY_FORM)
  const [saving,  setSaving]  = useState(false)
  const [formErr, setFormErr] = useState(null)

  const [delTarget, setDelTarget] = useState(null) // customer to delete

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await customersApi.list({ search, limit: 200 })
      setCustomers(res.data)
    } catch {
      setError('ไม่สามารถโหลดข้อมูลได้')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setFormErr(null)
    setEditing(null)
    setModal('create')
  }

  const openEdit = (c) => {
    setForm({
      first_name: c.first_name || '', last_name: c.last_name || '',
      id_card_no: c.id_card_no || '', phone: c.phone || '',
      phone_alt: c.phone_alt || '', email: c.email || '',
      address: c.address || '', sub_district: c.sub_district || '',
      district: c.district || '', province: c.province || '',
      postal_code: c.postal_code || '', note: c.note || '',
    })
    setFormErr(null)
    setEditing(c)
    setModal('edit')
  }

  const handleSave = async () => {
    if (!form.first_name.trim() || !form.last_name.trim()) {
      setFormErr('กรุณากรอกชื่อและนามสกุล')
      return
    }
    setSaving(true)
    setFormErr(null)
    try {
      if (modal === 'create') {
        await customersApi.create(form)
      } else {
        await customersApi.update(editing.id, form)
      }
      setModal(null)
      fetchCustomers()
    } catch (e) {
      setFormErr(e.response?.data?.detail || 'เกิดข้อผิดพลาด')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!delTarget) return
    try {
      await customersApi.delete(delTarget.id)
      setDelTarget(null)
      fetchCustomers()
    } catch (e) {
      alert(e.response?.data?.detail || 'ลบไม่ได้ — อาจมีรถหรืองานซ่อมที่ผูกอยู่')
    }
  }

  return (
    <div className="space-y-4">

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <form onSubmit={e => { e.preventDefault(); setSearch(searchInput.trim()) }}
          className="flex gap-2 flex-1 max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-garage-muted pointer-events-none" />
            <input className="input pl-9 text-sm" placeholder="ค้นหาชื่อ / เบอร์โทร..."
              value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          </div>
          <button type="submit" className="btn-secondary text-sm py-2">ค้นหา</button>
          {search && (
            <button type="button" className="btn-ghost text-sm py-2"
              onClick={() => { setSearch(''); setSearchInput('') }}>ล้าง</button>
          )}
        </form>
        <div className="flex gap-2 ml-auto">
          <button onClick={fetchCustomers} disabled={loading} className="btn-secondary p-2">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2">
            <Plus size={14} strokeWidth={2.5} />
            เพิ่มลูกค้า
          </button>
        </div>
      </div>

      {error && (
        <div className="card border-brand-200 bg-brand-50 px-4 py-3 flex items-center gap-2 text-brand-700">
          <AlertTriangle size={14} /><span className="text-sm">{error}</span>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <RefreshCw size={24} className="animate-spin text-brand-700" />
        </div>
      ) : customers.length === 0 ? (
        <div className="card px-5 py-12 text-center">
          <User size={32} className="text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-garage-muted">ยังไม่มีข้อมูลลูกค้า</p>
          <button onClick={openCreate} className="btn-primary mt-4 text-sm py-2">+ เพิ่มลูกค้าใหม่</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-garage-border bg-gray-50 text-xs text-garage-muted font-semibold uppercase tracking-wide">
                <th className="text-left px-4 py-3">ชื่อ-นามสกุล</th>
                <th className="text-left px-4 py-3">เบอร์โทร</th>
                <th className="text-left px-4 py-3">ที่อยู่</th>
                <th className="px-4 py-3 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garage-border">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{c.first_name} {c.last_name}</p>
                    {c.id_card_no && <p className="text-xs text-garage-muted font-mono">{c.id_card_no}</p>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <p>{c.phone || '—'}</p>
                    {c.phone_alt && <p className="text-xs text-garage-muted">{c.phone_alt}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">
                    {[c.address, c.district, c.province].filter(Boolean).join(' ') || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(c)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-brand-700 hover:bg-brand-50 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDelTarget(c)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && customers.length > 0 && (
        <p className="text-xs text-garage-muted text-right">{customers.length} รายการ</p>
      )}

      {/* Create / Edit modal */}
      <Modal
        open={modal === 'create' || modal === 'edit'}
        title={modal === 'create' ? 'เพิ่มลูกค้าใหม่' : 'แก้ไขข้อมูลลูกค้า'}
        onClose={() => setModal(null)}
        size="lg"
      >
        <CustomerForm form={form} onChange={setForm} />
        {formErr && (
          <p className="mt-3 text-sm text-brand-700 flex items-center gap-1.5">
            <AlertTriangle size={13} /> {formErr}
          </p>
        )}
        <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-garage-border">
          <button onClick={() => setModal(null)} className="btn-secondary">ยกเลิก</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!delTarget} title="ลบลูกค้า" onClose={() => setDelTarget(null)} size="sm">
        <p className="text-sm text-gray-600">
          ต้องการลบ <strong>{delTarget?.first_name} {delTarget?.last_name}</strong> ออกจากระบบ?
        </p>
        <p className="text-xs text-garage-muted mt-1">ถ้ามีรถหรืองานซ่อมที่ผูกอยู่ จะไม่สามารถลบได้</p>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setDelTarget(null)} className="btn-secondary">ยกเลิก</button>
          <button onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
            ลบ
          </button>
        </div>
      </Modal>
    </div>
  )
}
