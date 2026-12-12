import { useState, useEffect } from 'react'
import { Save, RefreshCw, Store, MapPin, Phone, Mail, FileText, Percent, Folder, CheckCircle } from 'lucide-react'
import { configApi } from '../api'
import { useShop } from '../contexts/ShopContext'

function Field({ label, icon: Icon, name, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon size={14} className="text-gray-400" />
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full border border-gray-300 rounded-lg py-2 text-sm text-gray-800
            focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
            ${Icon ? 'pl-9 pr-3' : 'px-3'}`}
        />
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="card px-5 py-4 space-y-4">
      <h2 className="font-semibold text-sm text-gray-700 border-b border-gray-100 pb-2">{title}</h2>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const { shop, refresh } = useShop()
  const [form, setForm] = useState({
    shop_name:    '',
    shop_address: '',
    shop_phone:   '',
    shop_email:   '',
    shop_tax_id:  '',
    vat_rate:     '7',
    photo_base_dir: '',
  })
  const [saving,  setSaving]  = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState('')

  useEffect(() => {
    if (shop) {
      setForm({
        shop_name:      shop.shop_name      || '',
        shop_address:   shop.shop_address   || '',
        shop_phone:     shop.shop_phone     || '',
        shop_email:     shop.shop_email     || '',
        shop_tax_id:    shop.shop_tax_id    || '',
        vat_rate:       shop.vat_rate       || '7',
        photo_base_dir: shop.photo_base_dir || '',
      })
    }
  }, [shop])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    setSaved(false)
    setError('')
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const items = Object.entries(form).map(([key, value]) => ({ key, value }))
      await configApi.bulkUpdate(items)
      refresh()
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError('บันทึกไม่สำเร็จ: ' + (e?.response?.data?.detail || e.message))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8">

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-garage-text">ตั้งค่าระบบ</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2 text-sm py-2"
        >
          {saving
            ? <RefreshCw size={14} className="animate-spin" />
            : saved
              ? <CheckCircle size={14} />
              : <Save size={14} />}
          {saved ? 'บันทึกแล้ว' : 'บันทึก'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <Section title="ข้อมูลร้าน">
        <Field label="ชื่อร้าน" icon={Store}   name="shop_name"    value={form.shop_name}    onChange={handleChange} placeholder="ชื่อร้านซ่อมรถ" />
        <Field label="ที่อยู่"  icon={MapPin}  name="shop_address" value={form.shop_address} onChange={handleChange} placeholder="ที่อยู่ร้าน" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="เบอร์โทร"  icon={Phone} name="shop_phone" value={form.shop_phone} onChange={handleChange} placeholder="02-xxx-xxxx" />
          <Field label="อีเมล"     icon={Mail}  name="shop_email" value={form.shop_email} onChange={handleChange} placeholder="shop@example.com" type="email" />
        </div>
        <Field label="เลขผู้เสียภาษี" icon={FileText} name="shop_tax_id" value={form.shop_tax_id} onChange={handleChange} placeholder="0-0000-00000-00-0" />
      </Section>

      <Section title="การเงิน">
        <div className="max-w-xs">
          <Field label="อัตรา VAT (%)" icon={Percent} name="vat_rate" value={form.vat_rate} onChange={handleChange} type="number" placeholder="7" />
        </div>
      </Section>

      <Section title="ที่เก็บรูปภาพ">
        <Field label="โฟลเดอร์รูปภาพ" icon={Folder} name="photo_base_dir" value={form.photo_base_dir} onChange={handleChange} placeholder="/home/user/Pictures/AutoRepairService" />
        <p className="text-xs text-garage-muted">รูปที่อัพโหลดจะถูกเก็บในโฟลเดอร์นี้ แบ่งย่อยตามเลขที่ Job Order</p>
      </Section>

    </div>
  )
}
