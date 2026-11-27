import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Toast from './Toast'

const titles = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employee Profiles',
  '/payroll': 'Employee Payroll',
  '/departments': 'Departments',
}

export default function Layout() {
  const { session, ready } = useApp()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-brown-light">
        Loading...
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  const title = titles[location.pathname] || 'EMS'

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      <Toast />
    </div>
  )
}
