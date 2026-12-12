import Sidebar from './Sidebar'
import Header from './Header'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { getMode, MODES } from '../../utils/mode'

export default function Layout() {
  const { pathname } = useLocation()
  // Opening the app at "/" follows the chosen mode; first launch shows the welcome page.
  if (pathname === '/') {
    const mode = getMode()
    if (!mode) return <Navigate to="/welcome" replace />
    if (mode !== 'desk' && MODES[mode]) return <Navigate to={MODES[mode].path} replace />
  }

  return (
    <div className="flex h-screen overflow-hidden bg-garage-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto px-8 py-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
