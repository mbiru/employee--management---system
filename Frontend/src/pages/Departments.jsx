import { useEffect } from 'react'
import { Building2, Users } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Departments() {
  const { departments, departmentEmployees, loadDepartmentEmployees } = useApp()
  const totalEmployees = departments.reduce((sum, dept) => sum + dept.employeeCount, 0)
  const total = totalEmployees || 1

  // Employee lists are read from /api/departments/:id/employees (MySQL).
  useEffect(() => {
    departments.forEach((dept) => loadDepartmentEmployees(dept.id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departments])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-charcoal">Departments</h1>
        <p className="mt-1 text-sm text-brown-light">
          View and manage employee distribution across departments.
        </p>
      </div>

      <div className="rounded-xl border border-beige-dark bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-charcoal">Employee Distribution</h2>
        <div className="space-y-3">
          {departments.map((dept) => {
            const count = dept.employeeCount
            const percent = Math.round((count / total) * 100)
            return (
              <div key={dept.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-brown">{dept.name}</span>
                  <span className="font-medium text-charcoal">
                    {count} ({totalEmployees === 0 ? 0 : percent}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-beige">
                  <div
                    className="h-full rounded-full bg-terracotta transition-all"
                    style={{ width: `${totalEmployees === 0 ? 0 : percent}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {departments.map((dept) => {
          const deptEmployees = departmentEmployees[dept.id] || []
          return (
            <section
              key={dept.id}
              className="rounded-xl border border-beige-dark bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-start gap-3">
                <div className="rounded-lg bg-terracotta-light p-2.5 text-terracotta">
                  <Building2 size={18} />
                </div>
                <div>
                  <h2 className="font-semibold text-charcoal">{dept.name}</h2>
                  <p className="mt-1 flex items-center gap-1 text-sm text-brown-light">
                    <Users size={14} />
                    {dept.employeeCount} employee{dept.employeeCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              {deptEmployees.length === 0 ? (
                <p className="rounded-lg bg-cream px-3 py-6 text-center text-sm text-brown-light">
                  No employees assigned to this department.
                </p>
              ) : (
                <ul className="space-y-2">
                  {deptEmployees.map((emp) => (
                    <li
                      key={emp.id}
                      className="rounded-lg border border-beige bg-cream px-3 py-2.5"
                    >
                      <p className="text-sm font-medium text-charcoal">{emp.fullNames}</p>
                      <p className="text-xs text-brown-light">{emp.phoneNumber}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
