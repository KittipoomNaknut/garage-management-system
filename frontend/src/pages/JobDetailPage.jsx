import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, RefreshCw, User, Car, Calendar, Building2, ClipboardList, Smartphone, Download } from 'lucide-react'
import { format } from 'date-fns'
import { th } from 'date-fns/locale'
import { jobOrdersApi, customersApi, pdfApi } from '../api'
import StatusBadge from '../components/ui/StatusBadge'
import IntakeChecklist from '../components/job/IntakeChecklist'
import PhotoSection from '../components/job/PhotoSection'
import ReceiptSection from '../components/job/ReceiptSection'
import QRModal from '../components/job/QRModal'
import { JOB_STATUS } from '../utils/constants'
import Plate from '../components/ui/Plate'

const NEXT_STATUS = {
  waiting_inspect: 'waiting_parts',
  waiting_parts:   'in_progress',
  in_progress:     'waiting_pickup',
  waiting_pickup:  'completed',
}

const FUEL_LABELS = {
  empty: 'E (ว่างเกือบหมด)',
  '1/4': '¼',
  '1/2': '½',
  '3/4': '¾',
  full:  'F (เต็ม)',
}

function InfoRow({ label, value, mono = false }) {
  if (value == null || value === '') return null
  return (
    <div>
      <p className="text-xs text-garage-muted mb-0.5">{label}</p>
      <p className={`text-sm font-medium text-gray-800 ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  )
}

function CardSection({ icon: Icon, title, children }) {
  return (
    <div className="card px-5 py-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className="text-garage-muted" />
        <h2 className="font-semibold text-sm text-gray-700">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job,       setJob]       = useState(null)
  const [customer,  setCustomer]  = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)
  const [advancing, setAdvancing] = useState(false)
  const [showQR,    setShowQR]    = useState(false)

  const loadJob = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError(null)
    try {
      const res = await jobOrdersApi.get(id)
      setJob(res.data)
      if (res.data.vehicle?.customer_id) {
        customersApi.get(res.data.vehicle.customer_id)
          .then(cr => setCustomer(cr.data))
          .catch(() => {})
      }
    } catch {
      if (!silent) setError('ไม่พบข้อมูล Job Order นี้')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [id])

  useEffect(() => { loadJob() }, [loadJob])

  const handleAdvance = async () => {
    const next = NEXT_STATUS[job.status]
    if (!next) return
    setAdvancing(true)
    try {
      await jobOrdersApi.updateStatus(job.id, next)
      await loadJob()
    } finally {
      setAdvancing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw size={24} className="animate-spin text-brand-700" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="card px-5 py-8 text-center max-w-md mx-auto">
        <p className="text-sm text-gray-500 mb-4">{error || 'ไม่พบข้อมูล'}</p>
        <button onClick={() => navigate(-1)} className="btn-secondary">← กลับ</button>
      </div>
    )
  }

  const v = job.vehicle || {}
  const nextStatus = NEXT_STATUS[job.status]
  const checklist  = (() => {
    try { return job.intake_checklist ? JSON.parse(job.intake_checklist) : {} }
    catch { return {} }
  })()
  const hasChecklist = Object.values(checklist).some(Boolean)

  return (
    <>
    <div className="max-w-2xl mx-auto space-y-4 pb-8">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold font-mono text-garage-text">{job.job_no}</h1>
              <StatusBadge status={job.status} />
            </div>
            {job.date_in && (
              <p className="text-xs text-garage-muted mt-0.5">
                รับรถ {format(new Date(job.date_in), 'd MMM yyyy · HH:mm น.', { locale: th })}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
          {job.status === 'completed' && (
            <a href={pdfApi.releaseUrl(job.id)} target="_blank" rel="noreferrer"
              className="btn-secondary flex items-center gap-1.5 text-sm py-2">
              <Download size={14} /> ใบรับรถออก
            </a>
          )}
          <button
            onClick={() => setShowQR(true)}
            className="btn-secondary flex items-center gap-1.5 text-sm py-2"
            title="อัพโหลดรูปจากมือถือ"
          >
            <Smartphone size={15} />
            มือถือ
          </button>
          {nextStatus && (
            <button
              onClick={handleAdvance}
              disabled={advancing}
              className="btn-primary flex items-center gap-2 text-sm py-2"
            >
              {advancing
                ? <RefreshCw size={13} className="animate-spin" />
                : '→'}
              {JOB_STATUS[nextStatus]?.label}
            </button>
          )}
        </div>
      </div>

      {/* Customer */}
      {customer && (
        <CardSection icon={User} title="ข้อมูลลูกค้า">
          <div className="grid grid-cols-2 gap-3">
            <InfoRow label="ชื่อ-นามสกุล" value={`${customer.first_name} ${customer.last_name}`} />
            <InfoRow label="เบอร์โทร" value={customer.phone} />
            <InfoRow label="เบอร์สำรอง" value={customer.phone_alt} />
            <InfoRow label="ที่อยู่" value={customer.address} />
          </div>
        </CardSection>
      )}

      {/* Vehicle */}
      <CardSection icon={Car} title="ข้อมูลรถ">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-garage-muted mb-1">ทะเบียน</p>
            <Plate number={v.license_plate} province={v.province_reg} />
          </div>
          <InfoRow label="ยี่ห้อ / รุ่น"
            value={[v.brand, v.model, v.sub_model].filter(Boolean).join(' ') || null} />
          <InfoRow label="ปี" value={v.year} />
          <InfoRow label="สี" value={v.color} />
          <InfoRow label="เลขตัวถัง" value={v.chassis_no} mono />
        </div>
      </CardSection>

      {/* Job details */}
      <CardSection icon={Calendar} title="ข้อมูลรับรถ">
        <div className="grid grid-cols-2 gap-3">
          <InfoRow label="วันที่รับรถ"
            value={job.date_in
              ? format(new Date(job.date_in), 'd MMM yyyy · HH:mm น.', { locale: th })
              : null} />
          <InfoRow label="วันนัดรับรถ"
            value={job.date_promised
              ? format(new Date(job.date_promised + 'T00:00:00'), 'd MMM yyyy', { locale: th })
              : null} />
          <InfoRow label="เลขไมล์"
            value={job.mileage_in != null ? `${job.mileage_in.toLocaleString()} กม.` : null} />
          <InfoRow label="ระดับน้ำมัน"
            value={job.fuel_level ? (FUEL_LABELS[job.fuel_level] ?? job.fuel_level) : null} />
        </div>
      </CardSection>

      {/* Insurance */}
      {job.insurance_company && (
        <CardSection icon={Building2} title="ประกันภัย">
          <div className="grid grid-cols-2 gap-3">
            <InfoRow label="บริษัทประกัน" value={job.insurance_company} />
            <InfoRow label="เลขที่เคลม" value={job.claim_no} mono />
            <InfoRow label="เลขที่กรมธรรม์" value={job.policy_no} mono />
            <InfoRow label="ค่าเสียหายส่วนแรก"
              value={job.deductible > 0 ? `${job.deductible.toLocaleString()} บาท` : null} />
          </div>
        </CardSection>
      )}

      {/* Checklist */}
      {hasChecklist && (
        <CardSection icon={ClipboardList} title="ใบรับรถ — รายการตรวจสอบ">
          <IntakeChecklist value={checklist} readOnly />
        </CardSection>
      )}

      {/* Notes */}
      {job.note && (
        <div className="card px-5 py-4">
          <h2 className="font-semibold text-sm text-gray-700 mb-2">หมายเหตุ / อาการเสีย</h2>
          <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{job.note}</p>
        </div>
      )}

      {/* Receipt */}
      <ReceiptSection jobId={job.id} job={job} customer={customer} onRefresh={() => loadJob(true)} />

      {/* Photos */}
      <PhotoSection jobId={job.id} />

    </div>
    {showQR && <QRModal job={job} onClose={() => setShowQR(false)} />}
    </>
  )
}
