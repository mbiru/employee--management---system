import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Wallet,
  Building2,
  LogOut,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employee Profiles', icon: Users },
  { to: '/payroll', label: 'Employee Payroll', icon: Wallet },
  { to: '/departments', label: 'Departments', icon: Building2 },
]

export default function Sidebar({ open, onClose }) {
  const { session, logoutUser } = useApp()

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-charcoal/40 lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-beige-dark bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-beige-dark px-5 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              EMS
            </p>
            <h1 className="text-lg font-semibold text-charcoal">HR Portal</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-brown-light hover:bg-cream lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-terracotta text-white'
                    : 'text-brown hover:bg-cream'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-beige-dark p-4">
          <div className="mb-3 rounded-lg bg-cream px-3 py-2.5">
            <p className="text-xs text-brown-light">Signed in as</p>
            <p className="truncate text-sm font-semibold text-charcoal">
              {session?.fullNames || 'HR User'}
            </p>
          </div>
          <button
            type="button"
            onClick={logoutUser}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-beige-dark px-3 py-2.5 text-sm font-medium text-brown hover:bg-cream"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
