import { useState, useEffect, useCallback, useRef } from 'react'
import { Plus, Pencil, Trash2, Check, X, Printer, Download, Loader2 } from 'lucide-react'
import { laborApi, partsApi, jobOrdersApi, pdfApi } from '../../api'
import ReceiptPrintModal from './ReceiptPrintModal'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n) => Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = (v) => parseFloat(v) || 0

function calcSummary(job, laborItems, partItems) {
  const laborTotal = laborItems.reduce((s, i) => s + num(i.garage_price), 0)
  const partsTotal = partItems.reduce((s, i) => s + num(i.unit_price) * num(i.qty), 0)
  const otherTotal = num(job.other_total)
  const discount   = num(job.discount)
  const vatRate    = job.vat_rate ?? 7
  const subtotal   = laborTotal + partsTotal + otherTotal - discount
  const vatAmount  = Math.round(subtotal * vatRate) / 100
  const grandTotal = Math.round((subtotal + vatAmount) * 100) / 100
  return { laborTotal, partsTotal, otherTotal, discount, vatRate, subtotal, vatAmount, grandTotal }
}

// ─── Inline Input ─────────────────────────────────────────────────────────────

function Cell({ children, className = '' }) {
  return <td className={`px-3 py-2 text-sm ${className}`}>{children}</td>
}

function InlineInput({ value, onChange, type = 'text', placeholder = '', className = '', min }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      min={min}
      className={`w-full border border-gray-200 rounded-md px-2 py-1 text-sm
                  focus:outline-none focus:ring-1 focus:ring-brand-700 bg-white ${className}`}
    />
  )
}

// ─── Labor Table ──────────────────────────────────────────────────────────────

const LABOR_EMPTY = { description: '', garage_price: '' }

function LaborTable({ jobId, items, onChanged }) {
  const [editId,  setEditId]  = useState(null)
  const [editRow, setEditRow] = useState({})
  const [adding,  setAdding]  = useState(false)
  const [newRow,  setNewRow]  = useState(LABOR_EMPTY)
  const [busy,    setBusy]    = useState(false)

  const startEdit = (item) => { setEditId(item.id); setEditRow({ description: item.description, garage_price: item.garage_price }) }
  const cancelEdit = () => { setEditId(null); setEditRow({}) }

  const saveEdit = async () => {
    if (!editRow.description?.trim()) return
    setBusy(true)
    try {
      await laborApi.update(editId, { description: editRow.description.trim(), garage_price: num(editRow.garage_price) })
      await onChanged()
      cancelEdit()
    } finally { setBusy(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('ลบรายการนี้?')) return
    setBusy(true)
    try { await laborApi.delete(id); await onChanged() }
    finally { setBusy(false) }
  }

  const handleAdd = async () => {
    if (!newRow.description?.trim()) return
    setBusy(true)
    try {
      await laborApi.create({ job_order_id: jobId, description: newRow.description.trim(), garage_price: num(newRow.garage_price) })
      await onChanged()
      setNewRow(LABOR_EMPTY)
      setAdding(false)
    } finally { setBusy(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm text-gray-700">รายการค่าแรง</h3>
        <button onClick={() => setAdding(true)} disabled={adding}
          className="flex items-center gap-1 text-xs text-brand-700 hover:text-brand-900 font-medium disabled:opacity-40">
          <Plus size={13} /> เพิ่มรายการ
        </button>
      </div>
      <div className="rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              <th className="px-3 py-2 w-8">#</th>
              <th className="px-3 py-2">รายการ</th>
              <th className="px-3 py-2 text-right w-32">ราคา (บาท)</th>
              <th className="px-3 py-2 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.length === 0 && !adding && (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-xs text-gray-400">ยังไม่มีรายการ</td></tr>
            )}
            {items.map((item, i) => (
              <tr key={item.id} className="hover:bg-gray-50">
                {editId === item.id ? (
                  <>
                    <Cell className="text-gray-400">{i + 1}</Cell>
                    <Cell><InlineInput value={editRow.description} onChange={v => setEditRow(r => ({ ...r, description: v }))} placeholder="รายการ" /></Cell>
                    <Cell><InlineInput value={editRow.garage_price} onChange={v => setEditRow(r => ({ ...r, garage_price: v }))} type="number" min="0" placeholder="0.00" className="text-right" /></Cell>
                    <Cell>
                      <div className="flex gap-1 justify-end">
                        <button onClick={saveEdit} disabled={busy} className="text-green-600 hover:text-green-800"><Check size={14} /></button>
                        <button onClick={cancelEdit} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                      </div>
                    </Cell>
                  </>
                ) : (
                  <>
                    <Cell className="text-gray-400">{i + 1}</Cell>
                    <Cell className="text-gray-800">{item.description}</Cell>
                    <Cell className="text-right font-mono text-gray-800">{fmt(item.garage_price)}</Cell>
                    <Cell>
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => startEdit(item)} className="text-gray-400 hover:text-blue-600"><Pencil size={13} /></button>
                        <button onClick={() => handleDelete(item.id)} disabled={busy} className="text-gray-400 hover:text-red-600"><Trash2 size={13} /></button>
                      </div>
                    </Cell>
                  </>
                )}
              </tr>
            ))}
            {adding && (
              <tr className="bg-blue-50/40">
                <Cell className="text-gray-400">+</Cell>
                <Cell><InlineInput value={newRow.description} onChange={v => setNewRow(r => ({ ...r, description: v }))} placeholder="รายการค่าแรง" autoFocus /></Cell>
                <Cell><InlineInput value={newRow.garage_price} onChange={v => setNewRow(r => ({ ...r, garage_price: v }))} type="number" min="0" placeholder="0.00" className="text-right" /></Cell>
                <Cell>
                  <div className="flex gap-1 justify-end">
                    <button onClick={handleAdd} disabled={busy || !newRow.description?.trim()} className="text-green-600 hover:text-green-800 disabled:opacity-40"><Check size={14} /></button>
                    <button onClick={() => { setAdding(false); setNewRow(LABOR_EMPTY) }} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                  </div>
                </Cell>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Parts Table ──────────────────────────────────────────────────────────────

const PART_EMPTY = { part_name: '', qty: '1', unit: 'ชิ้น', unit_price: '' }

function PartsTable({ jobId, items, onChanged }) {
  const [editId,  setEditId]  = useState(null)
  const [editRow, setEditRow] = useState({})
  const [adding,  setAdding]  = useState(false)
  const [newRow,  setNewRow]  = useState(PART_EMPTY)
  const [busy,    setBusy]    = useState(false)

  const startEdit = (item) => {
    setEditId(item.id)
    setEditRow({ part_name: item.part_name, qty: item.qty, unit: item.unit || 'ชิ้น', unit_price: item.unit_price })
  }
  const cancelEdit = () => { setEditId(null); setEditRow({}) }

  const saveEdit = async () => {
    if (!editRow.part_name?.trim()) return
    setBusy(true)
    try {
      await partsApi.update(editId, { part_name: editRow.part_name.trim(), qty: Math.max(1, parseInt(editRow.qty) || 1), unit: editRow.unit, unit_price: num(editRow.unit_price) })
      await onChanged()
      cancelEdit()
    } finally { setBusy(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('ลบรายการนี้?')) return
    setBusy(true)
    try { await partsApi.delete(id); await onChanged() }
    finally { setBusy(false) }
  }

  const handleAdd = async () => {
    if (!newRow.part_name?.trim()) return
    setBusy(true)
    try {
      await partsApi.create(jobId, { part_name: newRow.part_name.trim(), qty: Math.max(1, parseInt(newRow.qty) || 1), unit: newRow.unit, unit_price: num(newRow.unit_price) })
      await onChanged()
      setNewRow(PART_EMPTY)
      setAdding(false)
    } finally { setBusy(false) }
  }

  const rowTotal = (item) => num(item.unit_price) * num(item.qty)

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm text-gray-700">รายการอะไหล่</h3>
        <button onClick={() => setAdding(true)} disabled={adding}
          className="flex items-center gap-1 text-xs text-brand-700 hover:text-brand-900 font-medium disabled:opacity-40">
          <Plus size={13} /> เพิ่มรายการ
        </button>
      </div>
      <div className="rounded-xl border border-gray-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-left min-w-[480px]">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              <th className="px-3 py-2 w-8">#</th>
              <th className="px-3 py-2">รายการอะไหล่</th>
              <th className="px-3 py-2 w-16 text-center">จำนวน</th>
              <th className="px-3 py-2 w-16">หน่วย</th>
              <th className="px-3 py-2 w-28 text-right">ราคา/หน่วย</th>
              <th className="px-3 py-2 w-28 text-right">รวม</th>
              <th className="px-3 py-2 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.length === 0 && !adding && (
              <tr><td colSpan={7} className="px-3 py-4 text-center text-xs text-gray-400">ยังไม่มีรายการ</td></tr>
            )}
            {items.map((item, i) => (
              <tr key={item.id} className="hover:bg-gray-50">
                {editId === item.id ? (
                  <>
                    <Cell className="text-gray-400">{i + 1}</Cell>
                    <Cell><InlineInput value={editRow.part_name} onChange={v => setEditRow(r => ({ ...r, part_name: v }))} placeholder="ชื่ออะไหล่" /></Cell>
                    <Cell><InlineInput value={editRow.qty} onChange={v => setEditRow(r => ({ ...r, qty: v }))} type="number" min="1" className="text-center" /></Cell>
                    <Cell><InlineInput value={editRow.unit} onChange={v => setEditRow(r => ({ ...r, unit: v }))} placeholder="ชิ้น" /></Cell>
                    <Cell><InlineInput value={editRow.unit_price} onChange={v => setEditRow(r => ({ ...r, unit_price: v }))} type="number" min="0" placeholder="0.00" className="text-right" /></Cell>
                    <Cell className="text-right font-mono text-gray-500">{fmt(num(editRow.unit_price) * (parseInt(editRow.qty) || 1))}</Cell>
                    <Cell>
                      <div className="flex gap-1 justify-end">
                        <button onClick={saveEdit} disabled={busy} className="text-green-600 hover:text-green-800"><Check size={14} /></button>
                        <button onClick={cancelEdit} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                      </div>
                    </Cell>
                  </>
                ) : (
                  <>
                    <Cell className="text-gray-400">{i + 1}</Cell>
                    <Cell className="text-gray-800">{item.part_name}</Cell>
                    <Cell className="text-center text-gray-700">{item.qty}</Cell>
                    <Cell className="text-gray-500">{item.unit || '-'}</Cell>
                    <Cell className="text-right font-mono text-gray-700">{fmt(item.unit_price)}</Cell>
                    <Cell className="text-right font-mono font-medium text-gray-800">{fmt(rowTotal(item))}</Cell>
                    <Cell>
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => startEdit(item)} className="text-gray-400 hover:text-blue-600"><Pencil size={13} /></button>
                        <button onClick={() => handleDelete(item.id)} disabled={busy} className="text-gray-400 hover:text-red-600"><Trash2 size={13} /></button>
                      </div>
                    </Cell>
                  </>
                )}
              </tr>
            ))}
            {adding && (
              <tr className="bg-blue-50/40">
                <Cell className="text-gray-400">+</Cell>
                <Cell><InlineInput value={newRow.part_name} onChange={v => setNewRow(r => ({ ...r, part_name: v }))} placeholder="ชื่ออะไหล่" /></Cell>
                <Cell><InlineInput value={newRow.qty} onChange={v => setNewRow(r => ({ ...r, qty: v }))} type="number" min="1" className="text-center" /></Cell>
                <Cell><InlineInput value={newRow.unit} onChange={v => setNewRow(r => ({ ...r, unit: v }))} placeholder="ชิ้น" /></Cell>
                <Cell><InlineInput value={newRow.unit_price} onChange={v => setNewRow(r => ({ ...r, unit_price: v }))} type="number" min="0" placeholder="0.00" className="text-right" /></Cell>
                <Cell className="text-right font-mono text-gray-500">{fmt(num(newRow.unit_price) * (parseInt(newRow.qty) || 1))}</Cell>
                <Cell>
                  <div className="flex gap-1 justify-end">
                    <button onClick={handleAdd} disabled={busy || !newRow.part_name?.trim()} className="text-green-600 hover:text-green-800 disabled:opacity-40"><Check size={14} /></button>
                    <button onClick={() => { setAdding(false); setNewRow(PART_EMPTY) }} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                  </div>
                </Cell>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Summary Box ──────────────────────────────────────────────────────────────

function SummaryRow({ label, value, sub, bold, big, negative }) {
  return (
    <div className={`flex justify-between items-baseline py-1.5 ${sub ? 'border-t border-gray-200 mt-1' : ''}`}>
      <span className={`text-sm ${bold ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>{label}</span>
      <span className={`font-mono ${big ? 'text-xl font-bold text-brand-700' : bold ? 'text-base font-semibold text-gray-800' : 'text-sm text-gray-700'} ${negative ? 'text-red-500' : ''}`}>
        {negative && value !== '0.00' ? '-' : ''}{value}
      </span>
    </div>
  )
}

function SummarySection({ job, laborItems, partItems, onJobUpdated }) {
  const s = calcSummary(job, laborItems, partItems)

  const [otherInput,   setOtherInput]   = useState(String(job.other_total || 0))
  const [discountInput, setDiscountInput] = useState(String(job.discount || 0))
  const [saving,       setSaving]       = useState(false)

  useEffect(() => { setOtherInput(String(job.other_total || 0)) }, [job.other_total])
  useEffect(() => { setDiscountInput(String(job.discount || 0)) }, [job.discount])

  const saveField = async (field, value) => {
    setSaving(true)
    try {
      await jobOrdersApi.update(job.id, { [field]: num(value) })
      await onJobUpdated()
    } finally { setSaving(false) }
  }

  return (
    <div className="bg-gray-50 rounded-xl border border-gray-200 px-5 py-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm text-gray-700">สรุปยอด</h3>
        {saving && <Loader2 size={13} className="animate-spin text-gray-400" />}
      </div>

      <SummaryRow label="ค่าแรงรวม" value={fmt(s.laborTotal)} />
      <SummaryRow label="ค่าอะไหล่รวม" value={fmt(s.partsTotal)} />

      {/* ค่าอื่นๆ — editable */}
      <div className="flex justify-between items-center py-1.5">
        <span className="text-sm text-gray-500">ค่าอื่นๆ</span>
        <input
          type="number" min="0" value={otherInput}
          onChange={e => setOtherInput(e.target.value)}
          onBlur={() => saveField('other_total', otherInput)}
          className="w-28 text-right text-sm font-mono border border-gray-200 rounded-md px-2 py-0.5
                     focus:outline-none focus:ring-1 focus:ring-brand-700 bg-white"
        />
      </div>

      {/* ส่วนลด — editable */}
      <div className="flex justify-between items-center py-1.5">
        <span className="text-sm text-gray-500">ส่วนลด</span>
        <input
          type="number" min="0" value={discountInput}
          onChange={e => setDiscountInput(e.target.value)}
          onBlur={() => saveField('discount', discountInput)}
          className="w-28 text-right text-sm font-mono border border-gray-200 rounded-md px-2 py-0.5
                     focus:outline-none focus:ring-1 focus:ring-brand-700 bg-white"
        />
      </div>

      <SummaryRow label={`ยอดก่อน VAT`} value={fmt(s.subtotal)} sub bold />
      <SummaryRow label={`ภาษีมูลค่าเพิ่ม ${s.vatRate}%`} value={fmt(s.vatAmount)} />
      <SummaryRow label="ยอดรวมทั้งสิ้น" value={fmt(s.grandTotal)} sub bold big />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ReceiptSection({ jobId, job, customer, onRefresh }) {
  const [laborItems, setLaborItems] = useState([])
  const [partItems,  setPartItems]  = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showPrint,  setShowPrint]  = useState(false)

  const loadItems = useCallback(async () => {
    try {
      const [lr, pr] = await Promise.all([
        laborApi.listByJob(jobId),
        partsApi.listByJob(jobId),
      ])
      setLaborItems(lr.data)
      setPartItems(pr.data)
    } finally {
      setLoading(false)
    }
  }, [jobId])

  useEffect(() => { loadItems() }, [loadItems])

  const handleChanged = async () => {
    await Promise.all([loadItems(), onRefresh()])
  }

  if (loading) return (
    <div className="card px-5 py-6 flex justify-center">
      <Loader2 size={20} className="animate-spin text-gray-400" />
    </div>
  )

  const summary = calcSummary(job, laborItems, partItems)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-bold text-base text-gray-800">ใบเสร็จ / ค่าใช้จ่าย</h2>
        <div className="flex items-center gap-2">
          <a
            href={pdfApi.receiptUrl(jobId)}
            target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 text-sm font-medium text-white
                       bg-brand-700 hover:bg-brand-800 rounded-lg px-3 py-1.5 transition-colors"
          >
            <Download size={14} /> PDF ใบเสร็จ
          </a>
          <button
            onClick={() => setShowPrint(true)}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600
                       border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50"
          >
            <Printer size={14} /> พิมพ์
          </button>
        </div>
      </div>

      <div className="card px-5 py-5 space-y-5">
        <LaborTable jobId={jobId} items={laborItems} onChanged={handleChanged} />
        <PartsTable jobId={jobId} items={partItems}  onChanged={handleChanged} />
        <SummarySection job={job} laborItems={laborItems} partItems={partItems} onJobUpdated={onRefresh} />
      </div>

      {showPrint && (
        <ReceiptPrintModal
          job={job}
          customer={customer}
          laborItems={laborItems}
          partItems={partItems}
          summary={summary}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  )
}
