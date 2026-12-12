import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ShopProvider } from './contexts/ShopContext'
import ToastProvider from './components/ui/ToastProvider'
import ModesPage from './pages/ModesPage'
import TechModePage from './pages/TechModePage'
import DisplayModePage from './pages/DisplayModePage'
import WelcomePage from './pages/WelcomePage'
import Layout from './components/layout/Layout'
import DashboardPage from './pages/DashboardPage'
import NewJobPage from './pages/NewJobPage'
import JobDetailPage from './pages/JobDetailPage'
import JobsPage from './pages/JobsPage'
import CustomersPage from './pages/CustomersPage'
import VehiclesPage from './pages/VehiclesPage'
import MobileUploadPage from './pages/MobileUploadPage'
import VehicleDetailPage from './pages/VehicleDetailPage'
import SettingsPage from './pages/SettingsPage'
import TechniciansPage from './pages/TechniciansPage'
import DocumentsPage from './pages/DocumentsPage'

export default function App() {
  return (
    <ShopProvider>
    <ToastProvider>
    <BrowserRouter>
      <Routes>
        {/* Mobile upload — no Layout wrapper */}
        <Route path="/mobile/:jobId" element={<MobileUploadPage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/modes"   element={<ModesPage />} />
        <Route path="/tech"    element={<TechModePage />} />
        <Route path="/display" element={<DisplayModePage />} />

        <Route path="/" element={<Layout />}>
          <Route index              element={<DashboardPage />} />
          <Route path="jobs"        element={<JobsPage />} />
          <Route path="jobs/new"    element={<NewJobPage />} />
          <Route path="jobs/:id"    element={<JobDetailPage />} />
          <Route path="vehicles"        element={<VehiclesPage />} />
          <Route path="vehicles/:id"    element={<VehicleDetailPage />} />
          <Route path="customers"   element={<CustomersPage />} />
          <Route path="technicians" element={<TechniciansPage />} />
          <Route path="documents"   element={<DocumentsPage />} />

          <Route path="settings"    element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ToastProvider>
    </ShopProvider>
  )
}
