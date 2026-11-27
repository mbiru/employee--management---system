import { Link } from 'react-router-dom'
import { Users, Building2, Wallet, ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import StatCard from '../components/StatCard'
import { formatRWF } from '../constants'

export default function Dashboard() {
  const { stats, session } = useApp()
  // Statistics and recent records are calculated by the backend (MySQL).
  const recentEmployees = stats?.recentEmployees || []
  const recentPayroll = stats?.recentPayroll || []

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-beige-dark bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-charcoal sm:text-3xl">Welcome to EMS</h1>
        <p className="mt-2 max-w-2xl text-sm text-brown-light sm:text-base">
          Manage your employees, payroll, and departments efficiently from one place.
          {session?.fullNames ? ` You are signed in as ${session.fullNames}.` : ''}
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Employees" value={stats?.totalEmployees ?? 0} icon={Users} />
        <StatCard
          title="Total Departments"
          value={stats?.totalDepartments ?? 0}
          icon={Building2}
          accent="brown"
        />
        <StatCard
          title="Total Payroll Records"
          value={stats?.totalPayrollRecords ?? 0}
          icon={Wallet}
          accent="green"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-beige-dark bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-charcoal">Recent Employees</h2>
            <Link to="/employees" className="text-sm font-medium text-terracotta hover:underline">
              View all
            </Link>
          </div>
          {recentEmployees.length === 0 ? (
            <p className="rounded-lg bg-cream px-4 py-8 text-center text-sm text-brown-light">
              No employees yet. Add your first employee profile.
            </p>
          ) : (
            <ul className="divide-y divide-beige">
              {recentEmployees.map((emp) => (
                <li key={emp.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-charcoal">{emp.fullNames}</p>
                    <p className="text-xs text-brown-light">{emp.department}</p>
                  </div>
                  <span className="text-xs text-brown-light">{emp.joinDate}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-beige-dark bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-charcoal">Recent Payroll</h2>
            <Link to="/payroll" className="text-sm font-medium text-terracotta hover:underline">
              View all
            </Link>
          </div>
          {recentPayroll.length === 0 ? (
            <p className="rounded-lg bg-cream px-4 py-8 text-center text-sm text-brown-light">
              No payroll records yet.
            </p>
          ) : (
            <ul className="divide-y divide-beige">
              {recentPayroll.map((record) => (
                <li key={record.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-charcoal">{record.employeeName}</p>
                    <p className="text-xs text-brown-light">{record.payDate}</p>
                  </div>
                  <span className="text-sm font-medium text-charcoal">
                    {formatRWF(record.salary)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-beige-dark bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-charcoal">Quick Navigation</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { to: '/employees', label: 'Employee Profiles', desc: 'Add and manage staff' },
            { to: '/payroll', label: 'Employee Payroll', desc: 'Track salary records' },
            { to: '/departments', label: 'Departments', desc: 'View team distribution' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center justify-between rounded-lg border border-beige-dark bg-cream px-4 py-4 transition-colors hover:border-terracotta/40 hover:bg-terracotta-light/40"
            >
              <div>
                <p className="text-sm font-semibold text-charcoal">{item.label}</p>
                <p className="mt-1 text-xs text-brown-light">{item.desc}</p>
              </div>
              <ArrowRight size={16} className="text-terracotta opacity-70 group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
