import { useRef } from 'react'
import { X, Printer } from 'lucide-react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { useShop } from '../../contexts/ShopContext'

const fmt = (n) => Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function ReceiptPrintModal({ job, customer, laborItems, partItems, summary, onClose }) {
  const { shop } = useShop()
  const printRef = useRef(null)

  const handlePrint = () => {
    const content = printRef.current.innerHTML
    const win = window.open('', '_blank', 'width=800,height=900')
    win.document.write(`
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8" />
        <title>ใบเสร็จ ${job.job_no}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Sarabun', 'Tahoma', sans-serif; font-size: 13px; color: #111; background: white; padding: 20px; }
          h1 { font-size: 20px; font-weight: bold; }
          h2 { font-size: 15px; font-weight: bold; margin-bottom: 4px; }
          .shop-header { text-align: center; border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 12px; }
          .shop-name { font-size: 22px; font-weight: bold; }
          .receipt-title { font-size: 17px; font-weight: bold; margin-top: 4px; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 13px; }
          .info-box { border: 1px solid #ccc; border-radius: 4px; padding: 8px 12px; margin-bottom: 12px; }
          .info-row { display: flex; gap: 24px; margin-bottom: 2px; }
          .label { color: #555; min-width: 80px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
          th { background: #f0f0f0; padding: 6px 8px; text-align: left; font-size: 12px; border: 1px solid #ddd; }
          td { padding: 5px 8px; border: 1px solid #ddd; font-size: 13px; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .mono { font-family: 'Courier New', monospace; }
          .summary { margin-left: auto; width: 280px; margin-top: 8px; }
          .summary-row { display: flex; justify-content: space-between; padding: 3px 0; border-bottom: 1px solid #eee; }
          .summary-row.total { border-top: 2px solid #111; border-bottom: 2px solid #111; margin-top: 4px; padding: 5px 0; font-weight: bold; font-size: 16px; }
          .sign-row { display: flex; justify-content: space-between; margin-top: 40px; }
          .sign-box { text-align: center; width: 160px; }
          .sign-line { border-top: 1px solid #111; margin-bottom: 4px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); win.close() }, 400)
  }

  const v = job.vehicle || {}
  const dateIn = job.date_in ? format(new Date(job.date_in), 'd MMMM yyyy', { locale: th }) : '-'

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto py-6 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">

        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">ตัวอย่างใบเสร็จ</h2>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint}
              className="flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white
                         rounded-lg px-4 py-2 text-sm font-medium">
              <Printer size={15} /> พิมพ์
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X size={20} /></button>
          </div>
        </div>

        {/* Print area */}
        <div ref={printRef} className="px-8 py-6 text-sm text-gray-800 font-['Sarabun',sans-serif]">

          {/* Shop header */}
          <div className="shop-header text-center border-b-2 border-gray-900 pb-3 mb-4">
            <p className="shop-name text-xl font-bold">{shop?.shop_name || 'Auto Repair Service'}</p>
            {shop?.shop_address && <p className="text-xs text-gray-500 mt-0.5">{shop.shop_address}</p>}
            {shop?.shop_phone && <p className="text-xs text-gray-500">โทร: {shop.shop_phone}</p>}
            {shop?.shop_tax_id && <p className="text-xs text-gray-500">เลขภาษี: {shop.shop_tax_id}</p>}
            <p className="receipt-title text-base font-bold mt-1">ใบเสร็จรับเงิน</p>
          </div>

          {/* Meta row */}
          <div className="meta flex justify-between mb-3 text-xs text-gray-600">
            <span>เลขที่: <strong className="font-mono">{job.job_no}</strong></span>
            <span>วันที่: {dateIn}</span>
          </div>

          {/* Customer + Vehicle info */}
          <div className="info-box border border-gray-300 rounded-lg px-4 py-3 mb-4 grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
            <div><span className="text-gray-500">ชื่อลูกค้า: </span>
              <span className="font-medium">{customer ? `${customer.first_name} ${customer.last_name}` : '-'}</span>
            </div>
            <div><span className="text-gray-500">เบอร์โทร: </span>
              <span className="font-medium">{customer?.phone || '-'}</span>
            </div>
            <div><span className="text-gray-500">ทะเบียน: </span>
              <span className="font-medium font-mono">{v.license_plate || '-'}</span>
            </div>
            <div><span className="text-gray-500">ยี่ห้อ/รุ่น: </span>
              <span className="font-medium">{[v.brand, v.model].filter(Boolean).join(' ') || '-'}</span>
            </div>
            {job.insurance_company && <>
              <div><span className="text-gray-500">บริษัทประกัน: </span><span className="font-medium">{job.insurance_company}</span></div>
              <div><span className="text-gray-500">เลขที่เคลม: </span><span className="font-medium font-mono">{job.claim_no || '-'}</span></div>
            </>}
          </div>

          {/* Labor table */}
          {laborItems.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">รายการค่าแรง</h3>
              <table className="w-full border border-gray-200 rounded-lg overflow-hidden text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-gray-200 w-8">#</th>
                    <th className="px-3 py-2 text-left border-b border-gray-200">รายการ</th>
                    <th className="px-3 py-2 text-right border-b border-gray-200 w-28">ราคา (บาท)</th>
                  </tr>
                </thead>
                <tbody>
                  {laborItems.map((item, i) => (
                    <tr key={item.id} className="border-b border-gray-100 last:border-0">
                      <td className="px-3 py-1.5 text-gray-400">{i + 1}</td>
                      <td className="px-3 py-1.5">{item.description}</td>
                      <td className="px-3 py-1.5 text-right font-mono">{fmt(item.garage_price)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan={2} className="px-3 py-1.5 text-right text-gray-600">รวมค่าแรง</td>
                    <td className="px-3 py-1.5 text-right font-mono">{fmt(summary.laborTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Parts table */}
          {partItems.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">รายการอะไหล่</h3>
              <table className="w-full border border-gray-200 rounded-lg overflow-hidden text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left border-b border-gray-200 w-8">#</th>
                    <th className="px-3 py-2 text-left border-b border-gray-200">รายการ</th>
                    <th className="px-3 py-2 text-center border-b border-gray-200 w-14">จำนวน</th>
                    <th className="px-3 py-2 text-left border-b border-gray-200 w-14">หน่วย</th>
                    <th className="px-3 py-2 text-right border-b border-gray-200 w-24">ราคา/หน่วย</th>
                    <th className="px-3 py-2 text-right border-b border-gray-200 w-24">รวม</th>
                  </tr>
                </thead>
                <tbody>
                  {partItems.map((item, i) => (
                    <tr key={item.id} className="border-b border-gray-100 last:border-0">
                      <td className="px-3 py-1.5 text-gray-400">{i + 1}</td>
                      <td className="px-3 py-1.5">{item.part_name}</td>
                      <td className="px-3 py-1.5 text-center">{item.qty}</td>
                      <td className="px-3 py-1.5 text-gray-500">{item.unit || '-'}</td>
                      <td className="px-3 py-1.5 text-right font-mono">{fmt(item.unit_price)}</td>
                      <td className="px-3 py-1.5 text-right font-mono font-medium">{fmt(item.unit_price * item.qty)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan={5} className="px-3 py-1.5 text-right text-gray-600">รวมค่าอะไหล่</td>
                    <td className="px-3 py-1.5 text-right font-mono">{fmt(summary.partsTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Summary */}
          <div className="ml-auto w-64 border border-gray-200 rounded-lg overflow-hidden text-sm">
            {[
              { label: 'ค่าแรงรวม',   value: fmt(summary.laborTotal) },
              { label: 'ค่าอะไหล่รวม', value: fmt(summary.partsTotal) },
              summary.otherTotal > 0 && { label: 'ค่าอื่นๆ',  value: fmt(summary.otherTotal) },
              summary.discount   > 0 && { label: 'ส่วนลด',    value: `-${fmt(summary.discount)}`, red: true },
              { label: 'ยอดก่อน VAT', value: fmt(summary.subtotal), bold: true },
              { label: `VAT ${summary.vatRate}%`, value: fmt(summary.vatAmount) },
            ].filter(Boolean).map((row, i) => (
              <div key={i} className={`flex justify-between px-3 py-1.5 text-xs border-b border-gray-100
                ${row.bold ? 'bg-gray-50 font-semibold' : ''}`}>
                <span className="text-gray-600">{row.label}</span>
                <span className={`font-mono ${row.red ? 'text-red-500' : ''}`}>{row.value}</span>
              </div>
            ))}
            <div className="flex justify-between px-3 py-2.5 bg-brand-700 text-white font-bold">
              <span>ยอดรวมทั้งสิ้น</span>
              <span className="font-mono text-base">{fmt(summary.grandTotal)}</span>
            </div>
          </div>

          {/* Signature */}
          <div className="flex justify-between mt-12 text-xs text-gray-600">
            <div className="text-center w-40">
              <div className="border-t border-gray-500 mb-1 mt-8"></div>
              <p>ลายเซ็นลูกค้า</p>
              <p className="text-gray-400 mt-0.5">วันที่ _______________</p>
            </div>
            <div className="text-center w-40">
              <div className="border-t border-gray-500 mb-1 mt-8"></div>
              <p>ลายเซ็นพนักงาน</p>
              <p className="text-gray-400 mt-0.5">วันที่ _______________</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
