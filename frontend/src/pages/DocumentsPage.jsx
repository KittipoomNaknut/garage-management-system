import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, FileText, RefreshCw, Search, ExternalLink } from 'lucide-react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { jobOrdersApi, pdfApi } from '../api'
import StatusBadge from '../components/ui/StatusBadge'

const STATUS_FILTER = [
  { value: '',              label: 'ทั้งหมด' },
  { value: 'completed',     label: 'เสร็จแล้ว' },
  { value: 'in_progress',   label: 'กำลังซ่อม' },
  { value: 'waiting_pickup',label: 'รอรับรถ' },
]

function DocRow({ job, navigate }) {
  const v    = job.vehicle || {}
  const car  = [v.brand, v.model].filter(Boolean).join(' ') || '—'
  const dateIn = job.date_in
    ? format(new Date(job.date_in), 'd MMM yy', { locale: th })
    : '—'
  const completed = job.status === 'completed'

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <button
          onClick={() => navigate(`/jobs/${job.id}`)}
          className="font-mono text-sm font-semibold text-brand-700 hover:underline flex items-center gap-1"
        >
          {job.job_no} <ExternalLink size={11} />
        </button>
        <p className="text-xs text-gray-400 mt-0.5">{dateIn}</p>
      </td>
      <td className="px-4 py-3">
        <p className="text-sm text-gray-800">{v.license_plate || '—'}</p>
        <p className="text-xs text-gray-400">{car}</p>
      </td>
      <td className="px-4 py-3 hidden sm:table-cell">
        <StatusBadge status={job.status} />
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-2">
          {/* ใบเสร็จ — available for all statuses that have items */}
          <a
            href={pdfApi.receiptUrl(job.id)}
            target="_blank"
            rel="noreferrer"
            title="ดาวน์โหลดใบเสร็จ"
            className="flex items-center gap-1 text-xs text-gray-600 hover:text-brand-700
                       border border-gray-200 hover:border-brand-300 rounded-lg px-2.5 py-1.5
                       transition-colors"
          >
            <Download size={12} /> ใบเสร็จ
          </a>

          {/* ใบรับรถออก — completed only */}
          {completed ? (
            <a
              href={pdfApi.releaseUrl(job.id)}
              target="_blank"
              rel="noreferrer"
              title="ดาวน์โหลดใบรับรถออก"
              className="flex items-center gap-1 text-xs text-white bg-brand-700
                         hover:bg-brand-800 rounded-lg px-2.5 py-1.5 transition-colors"
            >
              <Download size={12} /> ใบรับรถออก
            </a>
          ) : (
            <span className="text-xs text-gray-300 px-2.5 py-1.5">ใบรับรถออก</span>
          )}
        </div>
      </td>
    </tr>
  )
}

export default function DocumentsPage() {
  const navigate = useNavigate()
  const [jobs,       setJobs]       = useState([])
  const [loading,    setLoading]    = useState(true)
  const [search,     setSearch]     = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page,       setPage]       = useState(1)
  const PER_PAGE = 20

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: 200, skip: 0 }
      if (statusFilter) params.status = statusFilter
      const r = await jobOrdersApi.list(params)
      setJobs(r.data)
      setPage(1)
    } catch {
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => { load() }, [load])

  const filtered = jobs.filter(j => {
    if (!search) return true
    const q = search.toLowerCase()
    const v = j.vehicle || {}
    return (
      j.job_no?.toLowerCase().includes(q) ||
      v.license_plate?.toLowerCase().includes(q) ||
      v.brand?.toLowerCase().includes(q) ||
      v.model?.toLowerCase().includes(q)
    )
  })

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-8">

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-garage-text">เอกสาร</h1>
          <p className="text-xs text-garage-muted mt-0.5">ดาวน์โหลด PDF ใบเสร็จ · ใบรับรถออก</p>
        </div>
        <button onClick={load} className="btn-ghost p-2" title="โหลดใหม่">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="ค้นหา เลขงาน · ทะเบียน · ยี่ห้อ"
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm
                       focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {STATUS_FILTER.map(s => (
            <button
              key={s.value}
              onClick={() => { setStatusFilter(s.value); setPage(1) }}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors
                ${statusFilter === s.value
                  ? 'bg-brand-700 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-700'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw size={20} className="animate-spin text-brand-700" />
          </div>
        ) : paged.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FileText size={32} className="text-gray-300" />
            <p className="text-sm text-gray-400">ไม่พบรายการ</p>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">เลขที่งาน</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">รถ</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 hidden sm:table-cell">สถานะ</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500">เอกสาร</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(job => (
                  <DocRow key={job.id} job={job} navigate={navigate} />
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  แสดง {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} จาก {filtered.length} รายการ
                </p>
                <div className="flex gap-1">
                  <button
                    onClick={() => setPage(p => p - 1)}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40
                               hover:border-brand-300 hover:text-brand-700 transition-colors"
                  >← ก่อนหน้า</button>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40
                               hover:border-brand-300 hover:text-brand-700 transition-colors"
                  >ถัดไป →</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

    </div>
  )
}
