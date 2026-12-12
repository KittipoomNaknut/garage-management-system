import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, RefreshCw, Plus, Calendar, Car, User, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { jobOrdersApi } from '../api'
import StatusBadge from '../components/ui/StatusBadge'
import { JOB_STATUS } from '../utils/constants'

const STATUS_TABS = [
  { key: '',                label: 'ทั้งหมด' },
  { key: 'waiting_inspect', label: 'รอตรวจสภาพ' },
  { key: 'waiting_parts',   label: 'รออะไหล่' },
  { key: 'in_progress',     label: 'กำลังซ่อม' },
  { key: 'waiting_pickup',  label: 'รอลูกค้ารับ' },
  { key: 'completed',       label: 'เสร็จสิ้น' },
]

export default function JobsPage() {
  const navigate = useNavigate()
  const [jobs,       setJobs]       = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)
  const [search,     setSearch]     = useState('')
  const [searchInput,setSearchInput]= useState('')
  const [statusTab,  setStatusTab]  = useState('')

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await jobOrdersApi.list({ search, status: statusTab, limit: 200 })
      setJobs(res.data)
    } catch {
      setError('ไม่สามารถโหลดข้อมูลได้')
    } finally {
      setLoading(false)
    }
  }, [search, statusTab])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput.trim())
  }

  const daysIn = (dateIn) =>
    dateIn ? Math.floor((Date.now() - new Date(dateIn)) / 86400000) : 0

  return (
    <div className="space-y-4">

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-0">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-garage-muted pointer-events-none" />
            <input
              className="input pl-9 text-sm"
              placeholder="ค้นหาเลข Job / ทะเบียน..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-secondary text-sm py-2">ค้นหา</button>
          {search && (
            <button type="button" className="btn-ghost text-sm py-2"
              onClick={() => { setSearch(''); setSearchInput('') }}>
              ล้าง
            </button>
          )}
        </form>
        <div className="flex items-center gap-2">
          <button onClick={fetchJobs} disabled={loading} className="btn-secondary p-2">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => navigate('/jobs/new')} className="btn-primary flex items-center gap-2 text-sm py-2">
            <Plus size={14} strokeWidth={2.5} />
            รับรถใหม่
          </button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {STATUS_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setStatusTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150
              ${statusTab === tab.key
                ? 'bg-brand-700 text-white shadow-brand'
                : 'bg-white text-gray-600 border border-garage-border hover:border-brand-200 hover:text-brand-700'}`}
          >
            {tab.label}
            {tab.key === '' && jobs.length > 0 && (
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full
                ${statusTab === '' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {jobs.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="card border-brand-200 bg-brand-50 px-4 py-3 flex items-center gap-2 text-brand-700">
          <AlertTriangle size={14} />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <RefreshCw size={24} className="animate-spin text-brand-700" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="card px-5 py-12 text-center">
          <p className="text-sm text-garage-muted">ไม่พบรายการที่ค้นหา</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-garage-border bg-gray-50 text-xs text-garage-muted font-semibold uppercase tracking-wide">
                <th className="text-left px-4 py-3">Job No</th>
                <th className="text-left px-4 py-3">รถ</th>
                <th className="text-left px-4 py-3">ลูกค้า</th>
                <th className="text-left px-4 py-3">สถานะ</th>
                <th className="text-left px-4 py-3">วันรับ</th>
                <th className="text-right px-4 py-3">อยู่มา</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garage-border">
              {jobs.map(job => {
                const v = job.vehicle || {}
                const c = v.customer || {}
                const d = daysIn(job.date_in)
                return (
                  <tr
                    key={job.id}
                    onClick={() => navigate(`/jobs/${job.id}`)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-garage-muted">{job.job_no}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold tracking-wide text-gray-800">{v.license_plate || '—'}</p>
                      <p className="text-xs text-garage-muted">
                        {[v.brand, v.model, v.year].filter(Boolean).join(' ')}
                        {v.color && ` · ${v.color}`}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {c.first_name ? (
                        <>
                          <p className="text-gray-800">{c.first_name} {c.last_name}</p>
                          {c.phone && <p className="text-xs text-garage-muted">{c.phone}</p>}
                        </>
                      ) : (
                        <span className="text-garage-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {job.date_in
                        ? format(new Date(job.date_in), 'd MMM yy', { locale: th })
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-md
                        ${d > 7 ? 'bg-red-50 text-brand-700' : 'bg-gray-50 text-gray-500'}`}>
                        {d}d
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && jobs.length > 0 && (
        <p className="text-xs text-garage-muted text-right">{jobs.length} รายการ</p>
      )}
    </div>
  )
}
