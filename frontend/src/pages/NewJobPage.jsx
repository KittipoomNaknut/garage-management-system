import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Search, Car, AlertCircle, ChevronDown, ChevronUp, X, Plus, CheckCircle2, ArrowRight } from 'lucide-react'
import { format } from 'date-fns'
import { customersApi, vehiclesApi, jobOrdersApi, techniciansApi } from '../api'
import CustomerSection from '../components/job/CustomerSection'
import FuelLevelSelector from '../components/job/FuelLevelSelector'
import IntakeChecklist from '../components/job/IntakeChecklist'
import PhotoSection from '../components/job/PhotoSection'

function Section({ title, children }) {
  return (
    <div className="card">
      <div className="px-5 py-3 border-b border-garage-border">
        <h2 className="font-semibold text-sm text-gray-700">{title}</h2>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  )
}

const EMPTY_VEHICLE_FORM = {
  license_plate: '', brand: '', model: '', sub_model: '',
  year: '', color: '', province_reg: '', chassis_no: '',
}

export default function NewJobPage() {
  const navigate = useNavigate()

  // ── Vehicle lookup ─────────────────────────────────────────────
  const [plate,          setPlate]          = useState('')
  const [plateSearching, setPlateSearching] = useState(false)
  const [vehicleMode,    setVehicleMode]    = useState('idle')   // idle | found | notFound | creating
  const [vehicleData,    setVehicleData]    = useState(null)     // existing vehicle object
  const [vehicleForm,    setVehicleForm]    = useState(EMPTY_VEHICLE_FORM)
  const [autoCustomer,   setAutoCustomer]   = useState(null)     // auto-loaded from existing vehicle

  // ── Customer (only for new vehicle) ───────────────────────────
  const [customerState, setCustomerState] = useState({ mode: 'none' })

  // ── Job fields ─────────────────────────────────────────────────
  const [dateIn,       setDateIn]       = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"))
  const [datePromised, setDatePromised] = useState('')
  const [technicianId, setTechnicianId] = useState('')
  const [mileageIn,    setMileageIn]    = useState('')
  const [fuelLevel,    setFuelLevel]    = useState(null)

  // ── Insurance ──────────────────────────────────────────────────
  const [showIns,     setShowIns]     = useState(false)
  const [insCompany,  setInsCompany]  = useState('')
  const [claimNo,     setClaimNo]     = useState('')
  const [policyNo,    setPolicyNo]    = useState('')
  const [deductible,  setDeductible]  = useState('')

  // ── Checklist & notes ─────────────────────────────────────────
  const [checklist, setChecklist] = useState({})
  const [note,      setNote]      = useState('')

  // ── UI ────────────────────────────────────────────────────────
  const [technicians, setTechnicians] = useState([])
  const [saving,      setSaving]      = useState(false)
  const [error,       setError]       = useState(null)
  const [savedJob,    setSavedJob]    = useState(null)   // set after save → shows photo step

  useEffect(() => {
    techniciansApi.list()
      .then(r => setTechnicians(r.data.filter(t => t.is_active)))
      .catch(() => {})
  }, [])

  // ── Plate search ───────────────────────────────────────────────
  const searchPlate = async () => {
    const cleaned = plate.trim().toUpperCase()
    if (!cleaned) return
    setPlateSearching(true)
    setError(null)
    try {
      const res = await vehiclesApi.getByPlate(cleaned)
      setVehicleData(res.data)
      setVehicleMode('found')
      // auto-load customer from vehicle
      if (res.data.customer_id) {
        customersApi.get(res.data.customer_id)
          .then(cr => setAutoCustomer(cr.data))
          .catch(() => {})
      }
    } catch (e) {
      if (e.response?.status === 404) {
        setVehicleMode('notFound')
        setVehicleForm({ ...EMPTY_VEHICLE_FORM, license_plate: cleaned })
      } else {
        setError('เกิดข้อผิดพลาดในการค้นหา')
      }
    } finally {
      setPlateSearching(false)
    }
  }

  const clearVehicle = () => {
    setVehicleMode('idle')
    setVehicleData(null)
    setAutoCustomer(null)
    setVehicleForm(EMPTY_VEHICLE_FORM)
    setCustomerState({ mode: 'none' })
    setPlate('')
  }

  const updateVehicleForm = (field, val) => {
    setVehicleForm(f => ({ ...f, [field]: val }))
  }

  // ── Validation ────────────────────────────────────────────────
  const vehicleReady = vehicleMode === 'found' ||
    (vehicleMode === 'notFound' && vehicleForm.license_plate)

  const customerReady = vehicleMode === 'found' ||                                   // auto from vehicle
    (vehicleMode === 'notFound' &&
      (customerState.mode === 'existing' ||
        (customerState.mode === 'new' &&
          customerState.form?.first_name && customerState.form?.last_name)))

  const canSave = vehicleReady && customerReady

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canSave) return
    setSaving(true)
    setError(null)

    try {
      let resolvedVehicleId

      if (vehicleMode === 'found') {
        resolvedVehicleId = vehicleData.id
      } else {
        // Need to resolve customer first
        let resolvedCustomerId
        if (customerState.mode === 'existing') {
          resolvedCustomerId = customerState.id
        } else {
          const cr = await customersApi.create(customerState.form)
          resolvedCustomerId = cr.data.id
        }
        const vForm = {
          ...vehicleForm,
          customer_id: resolvedCustomerId,
          year: vehicleForm.year ? parseInt(vehicleForm.year) : null,
        }
        const vr = await vehiclesApi.create(vForm)
        resolvedVehicleId = vr.data.id
      }

      const jr = await jobOrdersApi.create({
        vehicle_id:        resolvedVehicleId,
        technician_id:     technicianId ? parseInt(technicianId) : null,
        date_in:           dateIn ? new Date(dateIn).toISOString() : null,
        date_promised:     datePromised || null,
        mileage_in:        mileageIn ? parseInt(mileageIn) : null,
        fuel_level:        fuelLevel || null,
        insurance_company: insCompany || null,
        claim_no:          claimNo   || null,
        policy_no:         policyNo  || null,
        deductible:        deductible ? parseFloat(deductible) : 0,
        intake_checklist:  JSON.stringify(checklist),
        note:              note || null,
      })

      setSavedJob(jr.data)          // → แสดง step 2 อัพโหลดรูปก่อนซ่อม
    } catch (e) {
      setError(e.response?.data?.detail || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
    } finally {
      setSaving(false)
    }
  }

  // ── Step 2: อัพโหลดรูปก่อนซ่อม ───────────────────────────────
  if (savedJob) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 pb-8">
        {/* Success header */}
        <div className="card px-5 py-4 border-emerald-200 bg-emerald-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-emerald-800">รับรถสำเร็จ!</p>
              <p className="text-sm text-emerald-600 font-mono">{savedJob.job_no}</p>
            </div>
          </div>
        </div>

        {/* Before-repair photos */}
        <div>
          <p className="text-xs text-garage-muted mb-2 px-1">
            ถ่ายรูปสภาพรถก่อนซ่อมไว้เป็นหลักฐาน (ข้ามได้)
          </p>
          <PhotoSection jobId={savedJob.id} defaultTab="before_repair" />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="btn-secondary text-sm"
          >
            กลับ Dashboard
          </button>
          <button
            onClick={() => navigate(`/jobs/${savedJob.id}`)}
            className="btn-primary flex items-center gap-2"
          >
            ดูรายละเอียด Job
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="btn-ghost p-2">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-garage-text">รับรถใหม่</h1>
          <p className="text-xs text-garage-muted">สร้างใบรับรถเข้าซ่อม</p>
        </div>
      </div>

      {error && (
        <div className="card border-brand-200 bg-brand-50 px-4 py-3 flex items-center gap-2 text-brand-700">
          <AlertCircle size={15} className="shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* ── Section 1: Vehicle ── */}
        <Section title="ข้อมูลรถ">

          {/* Plate search */}
          {vehicleMode === 'idle' && (
            <div className="flex gap-2">
              <input
                className="input font-mono uppercase flex-1 tracking-widest"
                placeholder="ทะเบียนรถ เช่น กข 1234"
                value={plate}
                onChange={e => setPlate(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), searchPlate())}
              />
              <button type="button" onClick={searchPlate} disabled={!plate.trim() || plateSearching}
                className="btn-secondary flex items-center gap-2 shrink-0 disabled:opacity-50">
                <Search size={14} />
                {plateSearching ? 'กำลังค้นหา...' : 'ค้นหา'}
              </button>
            </div>
          )}

          {/* Found vehicle */}
          {vehicleMode === 'found' && vehicleData && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <Car size={15} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-base text-gray-800 tracking-wide font-mono">
                      {vehicleData.license_plate}
                    </p>
                    <p className="text-xs text-gray-500">
                      {[vehicleData.brand, vehicleData.model, vehicleData.year].filter(Boolean).join(' ')}
                      {vehicleData.color && ` · ${vehicleData.color}`}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={clearVehicle} className="text-gray-400 hover:text-gray-600 p-1">
                  <X size={15} />
                </button>
              </div>
              {autoCustomer && (
                <div className="bg-gray-50 border border-garage-border rounded-lg px-3 py-2 text-sm text-gray-600">
                  เจ้าของ: <span className="font-medium text-gray-800">
                    {autoCustomer.first_name} {autoCustomer.last_name}
                  </span>
                  {autoCustomer.phone && <span className="ml-2 text-garage-muted">{autoCustomer.phone}</span>}
                </div>
              )}
            </div>
          )}

          {/* Not found — create form */}
          {(vehicleMode === 'notFound') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <p className="text-sm text-amber-700">
                  ไม่พบทะเบียน <strong>{vehicleForm.license_plate}</strong> — กรอกข้อมูลรถใหม่
                </p>
                <button type="button" onClick={clearVehicle} className="text-gray-400 hover:text-gray-600 p-1 ml-2">
                  <X size={14} />
                </button>
              </div>

              {/* Vehicle fields */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">ทะเบียน <span className="text-brand-700">*</span></label>
                  <input className="input font-mono uppercase tracking-widest" value={vehicleForm.license_plate}
                    onChange={e => updateVehicleForm('license_plate', e.target.value.toUpperCase())} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">จังหวัดที่จด</label>
                  <input className="input" placeholder="กรุงเทพมหานคร" value={vehicleForm.province_reg}
                    onChange={e => updateVehicleForm('province_reg', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">ยี่ห้อ</label>
                  <input className="input" placeholder="Toyota" value={vehicleForm.brand}
                    onChange={e => updateVehicleForm('brand', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">รุ่น</label>
                  <input className="input" placeholder="Camry" value={vehicleForm.model}
                    onChange={e => updateVehicleForm('model', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">ปี</label>
                  <input className="input" type="number" placeholder="2020" value={vehicleForm.year}
                    onChange={e => updateVehicleForm('year', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">สี</label>
                  <input className="input" placeholder="สีขาว" value={vehicleForm.color}
                    onChange={e => updateVehicleForm('color', e.target.value)} />
                </div>
              </div>

              {/* Customer for new vehicle */}
              <div className="pt-1">
                <label className="text-xs text-gray-500 mb-2 block font-medium">
                  เจ้าของรถ <span className="text-brand-700">*</span>
                </label>
                <CustomerSection onChange={setCustomerState} />
              </div>
            </div>
          )}
        </Section>

        {/* ── Section 2: Job info ── */}
        <Section title="ข้อมูลรับรถ">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">วันที่รับรถ</label>
              <input className="input" type="datetime-local" value={dateIn}
                onChange={e => setDateIn(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">วันที่นัดรับ</label>
              <input className="input" type="date" value={datePromised}
                onChange={e => setDatePromised(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">ช่างที่รับผิดชอบ</label>
              <select className="input" value={technicianId} onChange={e => setTechnicianId(e.target.value)}>
                <option value="">— ยังไม่ระบุ —</option>
                {technicians.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.first_name} {t.last_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">เลขไมล์ (กม.)</label>
              <input className="input" type="number" placeholder="0" value={mileageIn}
                onChange={e => setMileageIn(e.target.value)} />
            </div>
          </div>
          <div className="mt-4">
            <label className="text-xs text-gray-500 mb-2 block">ระดับน้ำมัน</label>
            <FuelLevelSelector value={fuelLevel} onChange={setFuelLevel} />
          </div>
        </Section>

        {/* ── Section 3: Insurance (collapsible) ── */}
        <div className="card">
          <button type="button" onClick={() => setShowIns(!showIns)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left">
            <span className="font-semibold text-sm text-gray-700">
              ประกันภัย
              {insCompany && (
                <span className="ml-2 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {insCompany}
                </span>
              )}
            </span>
            {showIns
              ? <ChevronUp size={15} className="text-gray-400" />
              : <ChevronDown size={15} className="text-gray-400" />}
          </button>
          {showIns && (
            <div className="px-5 pb-4 pt-3 border-t border-garage-border grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-xs text-gray-500 mb-1 block">บริษัทประกัน</label>
                <input className="input" placeholder="เช่น วิริยะประกันภัย" value={insCompany}
                  onChange={e => setInsCompany(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">เลขที่เคลม</label>
                <input className="input font-mono" placeholder="CLM-XXXX" value={claimNo}
                  onChange={e => setClaimNo(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">เลขที่กรมธรรม์</label>
                <input className="input font-mono" placeholder="POL-XXXX" value={policyNo}
                  onChange={e => setPolicyNo(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">ค่าเสียหายส่วนแรก (บาท)</label>
                <input className="input" type="number" placeholder="0" value={deductible}
                  onChange={e => setDeductible(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        {/* ── Section 4: Checklist ── */}
        <Section title="ใบรับรถ — ตรวจสอบรายการ">
          <IntakeChecklist value={checklist} onChange={setChecklist} />
        </Section>

        {/* ── Section 5: Notes ── */}
        <Section title="หมายเหตุ / อาการเสีย">
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="อาการเสียที่ลูกค้าแจ้ง หรือหมายเหตุเพิ่มเติม..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </Section>

        {/* ── Actions ── */}
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={!canSave || saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={15} />
            {saving ? 'กำลังบันทึก...' : 'บันทึกรับรถ'}
          </button>
        </div>

      </form>
    </div>
  )
}
