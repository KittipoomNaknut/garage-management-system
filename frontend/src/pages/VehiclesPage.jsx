import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, RefreshCw, Pencil, AlertTriangle, Car } from 'lucide-react'
import { vehiclesApi, customersApi } from '../api'
import Modal from '../components/ui/Modal'
import CustomerSection from '../components/job/CustomerSection'

const EMPTY_FORM = {
  license_plate: '', brand: '', model: '', sub_model: '',
  year: '', color: '', chassis_no: '', engine_no: '',
  province_reg: '', note: '',
}

function VehicleForm({ form, onChange }) {
  const f = (field) => ({
    value: form[field],
    onChange: e => onChange({ ...form, [field]: e.target.value }),
  })
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-xs text-gray-500 mb-1 block">ทะเบียน <span className="text-brand-700">*</span></label>
        <input className="input font-mono uppercase tracking-widest" placeholder="กข 1234"
          value={form.license_plate}
          onChange={e => onChange({ ...form, license_plate: e.target.value.toUpperCase() })} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">จังหวัดที่จด</label>
        <input className="input" placeholder="กรุงเทพมหานคร" {...f('province_reg')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">ยี่ห้อ</label>
        <input className="input" placeholder="Toyota" {...f('brand')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">รุ่น</label>
        <input className="input" placeholder="Camry" {...f('model')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">รุ่นย่อย</label>
        <input className="input" placeholder="2.0 G" {...f('sub_model')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">ปี</label>
        <input className="input" type="number" placeholder="2020" {...f('year')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">สี</label>
        <input className="input" placeholder="สีขาว" {...f('color')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">เลขตัวถัง</label>
        <input className="input font-mono text-xs" placeholder="XXXXXXXXXXXXXXXXX" {...f('chassis_no')} />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">เลขเครื่องยนต์</label>
        <input className="input font-mono text-xs" placeholder="XXXXXXXXX" {...f('engine_no')} />
      </div>
      <div className="col-span-2">
        <label className="text-xs text-gray-500 mb-1 block">หมายเหตุ</label>
        <textarea className="input resize-none" rows={2} placeholder="หมายเหตุ..." {...f('note')} />
      </div>
    </div>
  )
}

export default function VehiclesPage() {
  const navigate = useNavigate()
  const [vehicles,    setVehicles]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [search,      setSearch]      = useState('')

  const [modal,         setModal]         = useState(null)  // null | 'create' | 'edit'
  const [editing,       setEditing]       = useState(null)  // vehicle object
  const [form,          setForm]          = useState(EMPTY_FORM)
  const [customerState, setCustomerState] = useState({ mode: 'none' })
  const [saving,        setSaving]        = useState(false)
  const [formErr,       setFormErr]       = useState(null)

  const fetchVehicles = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await vehiclesApi.list({ search, limit: 200 })
      // fetch customers for each vehicle in one batch — collect unique customer_ids
      const ids = [...new Set(res.data.map(v => v.customer_id).filter(Boolean))]
      const customerMap = {}
      await Promise.all(ids.map(id =>
        customersApi.get(id).then(r => { customerMap[id] = r.data }).catch(() => {})
      ))
      setVehicles(res.data.map(v => ({ ...v, _customer: customerMap[v.customer_id] || null })))
    } catch {
      setError('ไม่สามารถโหลดข้อมูลได้')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { fetchVehicles() }, [fetchVehicles])

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setCustomerState({ mode: 'none' })
    setFormErr(null)
    setEditing(null)
    setModal('create')
  }

  const openEdit = (v) => {
    setForm({
      license_plate: v.license_plate || '', brand: v.brand || '',
      model: v.model || '', sub_model: v.sub_model || '',
      year: v.year ? String(v.year) : '', color: v.color || '',
      chassis_no: v.chassis_no || '', engine_no: v.engine_no || '',
      province_reg: v.province_reg || '', note: v.note || '',
    })
    setFormErr(null)
    setEditing(v)
    setModal('edit')
  }

  const handleSave = async () => {
    if (!form.license_plate.trim()) {
      setFormErr('กรุณากรอกทะเบียนรถ')
      return
    }
    if (modal === 'create' && customerState.mode === 'none') {
      setFormErr('กรุณาเลือกหรือสร้างเจ้าของรถ')
      return
    }
    setSaving(true)
    setFormErr(null)
    try {
      if (modal === 'create') {
        let customerId
        if (customerState.mode === 'existing') {
          customerId = customerState.id
        } else {
          const cr = await customersApi.create(customerState.form)
          customerId = cr.data.id
        }
        await vehiclesApi.create({
          ...form,
          customer_id: customerId,
          year: form.year ? parseInt(form.year) : null,
        })
      } else {
        await vehiclesApi.update(editing.id, {
          ...form,
          year: form.year ? parseInt(form.year) : null,
          customer_id: editing.customer_id,
        })
      }
      setModal(null)
      fetchVehicles()
    } catch (e) {
      setFormErr(e.response?.data?.detail || 'เกิดข้อผิดพลาด')
    } finally {
      setSaving(false)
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
            <input className="input pl-9 text-sm" placeholder="ค้นหาทะเบียน / ยี่ห้อ / รุ่น..."
              value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          </div>
          <button type="submit" className="btn-secondary text-sm py-2">ค้นหา</button>
          {search && (
            <button type="button" className="btn-ghost text-sm py-2"
              onClick={() => { setSearch(''); setSearchInput('') }}>ล้าง</button>
          )}
        </form>
        <div className="flex gap-2 ml-auto">
          <button onClick={fetchVehicles} disabled={loading} className="btn-secondary p-2">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2">
            <Plus size={14} strokeWidth={2.5} />
            เพิ่มรถ
          </button>
        </div>
      </div>

      {error && (
        <div className="card border-brand-200 bg-brand-50 px-4 py-3 flex items-center gap-2 text-brand-700">
          <AlertTriangle size={14} /><span className="text-sm">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <RefreshCw size={24} className="animate-spin text-brand-700" />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="card px-5 py-12 text-center">
          <Car size={32} className="text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-garage-muted">ยังไม่มีข้อมูลรถ</p>
          <button onClick={openCreate} className="btn-primary mt-4 text-sm py-2">+ เพิ่มรถใหม่</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-garage-border bg-gray-50 text-xs text-garage-muted font-semibold uppercase tracking-wide">
                <th className="text-left px-4 py-3">ทะเบียน</th>
                <th className="text-left px-4 py-3">รถ</th>
                <th className="text-left px-4 py-3">เจ้าของ</th>
                <th className="text-left px-4 py-3">สี</th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garage-border">
              {vehicles.map(v => (
                <tr key={v.id}
                  onClick={() => navigate(`/vehicles/${v.id}`)}
                  className="hover:bg-gray-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3">
                    <p className="font-bold tracking-wide text-gray-800 font-mono">{v.license_plate}</p>
                    {v.province_reg && <p className="text-xs text-garage-muted">{v.province_reg}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-800">
                      {[v.brand, v.model, v.sub_model].filter(Boolean).join(' ') || '—'}
                    </p>
                    {v.year && <p className="text-xs text-garage-muted">ปี {v.year}</p>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {v._customer
                      ? <>
                          <p>{v._customer.first_name} {v._customer.last_name}</p>
                          {v._customer.phone && <p className="text-xs text-garage-muted">{v._customer.phone}</p>}
                        </>
                      : <span className="text-garage-muted">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{v.color || '—'}</td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <button onClick={() => openEdit(v)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-brand-700 hover:bg-brand-50 transition-colors">
                      <Pencil size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && vehicles.length > 0 && (
        <p className="text-xs text-garage-muted text-right">{vehicles.length} รายการ</p>
      )}

      {/* Create / Edit modal */}
      <Modal
        open={modal === 'create' || modal === 'edit'}
        title={modal === 'create' ? 'เพิ่มรถใหม่' : 'แก้ไขข้อมูลรถ'}
        onClose={() => setModal(null)}
        size="lg"
      >
        <VehicleForm form={form} onChange={setForm} />

        {modal === 'create' && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-garage-muted uppercase tracking-wider mb-2">
              เจ้าของรถ <span className="text-brand-700">*</span>
            </p>
            <CustomerSection onChange={setCustomerState} />
          </div>
        )}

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
    </div>
  )
}
