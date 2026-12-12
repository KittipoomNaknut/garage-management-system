import axios from 'axios'

// Use relative path so Vite proxy works for both desktop and mobile
const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API Error:', err.response?.data || err.message)
    return Promise.reject(err)
  }
)

// ─── Job Orders ───────────────────────────────────────────────
export const jobOrdersApi = {
  listActive:     ()              => api.get('/job-orders/active'),
  list:           (params)        => api.get('/job-orders/', { params }),
  listByVehicle:  (vehicleId)     => api.get('/job-orders/', { params: { vehicle_id: vehicleId, limit: 200 } }),
  get:            (id)            => api.get(`/job-orders/${id}`),
  getByNo:        (no)            => api.get(`/job-orders/by-no/${no}`),
  create:         (data)          => api.post('/job-orders/', data),
  update:         (id, data)      => api.put(`/job-orders/${id}`, data),
  updateStatus:   (id, status)    => api.patch(`/job-orders/${id}/status?status=${status}`),
  mobileToken:    (id)            => api.get(`/job-orders/${id}/mobile-token`),
}

// ─── Customers ────────────────────────────────────────────────
export const customersApi = {
  list:   (params) => api.get('/customers/', { params }),
  get:    (id)     => api.get(`/customers/${id}`),
  create: (data)   => api.post('/customers/', data),
  update: (id, data)=> api.put(`/customers/${id}`, data),
  delete: (id)     => api.delete(`/customers/${id}`),
}

// ─── Vehicles ─────────────────────────────────────────────────
export const vehiclesApi = {
  list:       (params)   => api.get('/vehicles/', { params }),
  get:        (id)       => api.get(`/vehicles/${id}`),
  getByPlate: (plate)    => api.get(`/vehicles/by-plate/${plate}`),
  create:     (data)     => api.post('/vehicles/', data),
  update:     (id, data) => api.put(`/vehicles/${id}`, data),
}

// ─── Photos ───────────────────────────────────────────────────
export const photosApi = {
  listByJob:     (jobId, type) => api.get(`/photos/job/${jobId}`, { params: type ? { photo_type: type } : {} }),
  listByVehicle: (vehicleId)   => api.get(`/photos/vehicle/${vehicleId}`),
  getUrl:    (photoId)     => `${API_BASE}/photos/file/${photoId}`,
  upload:    (formData)    => api.post('/photos/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update:   (id, data)    => api.put(`/photos/${id}`, null, { params: data }),
  delete:   (id)          => api.delete(`/photos/${id}`),
}

// ─── Config ───────────────────────────────────────────────────
export const configApi = {
  getShopInfo: ()          => api.get('/config/shop/info'),
  getAll:      ()          => api.get('/config/'),
  update:      (key, val)  => api.put(`/config/${key}`, { key, value: val }),
  bulkUpdate:  (items)     => api.post('/config/bulk', items),
}

// ─── Technicians ──────────────────────────────────────────────
export const techniciansApi = {
  list:        (activeOnly = true) => api.get('/technicians/', { params: { active_only: activeOnly } }),
  create:      (data)              => api.post('/technicians/', data),
  update:      (id, data)          => api.put(`/technicians/${id}`, data),
}

// ─── PDF ──────────────────────────────────────────────────────
export const pdfApi = {
  receiptUrl: (jobId) => `${API_BASE}/pdf/receipt/${jobId}`,
  releaseUrl: (jobId) => `${API_BASE}/pdf/release/${jobId}`,
}

// ─── Labor Items ──────────────────────────────────────────────
export const laborApi = {
  listByJob: (jobId)       => api.get(`/labor/job/${jobId}`),
  create:    (data)        => api.post('/labor/', data),
  update:    (id, data)    => api.put(`/labor/${id}`, data),
  delete:    (id)          => api.delete(`/labor/${id}`),
}

// ─── Parts ────────────────────────────────────────────────────
export const partsApi = {
  listByJob: (jobId)       => api.get(`/parts/job/${jobId}`),
  create:    (jobId, data) => api.post(`/parts/job/${jobId}/items`, data),
  update:    (id, data)    => api.put(`/parts/items/${id}`, data),
  delete:    (id)          => api.delete(`/parts/items/${id}`),
}
