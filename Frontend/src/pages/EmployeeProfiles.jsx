import { useMemo, useState } from 'react'
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import EmployeeForm from '../components/EmployeeForm'
import ConfirmDialog from '../components/ConfirmDialog'

export default function EmployeeProfiles() {
  const { employees, departments, addEmployee, updateEmployee, deleteEmployee, payroll } =
    useApp()
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const filtered = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch = emp.fullNames.toLowerCase().includes(search.toLowerCase())
      const matchesDept = !departmentFilter || emp.department === departmentFilter
      return matchesSearch && matchesDept
    })
  }, [employees, search, departmentFilter])

  const relatedPayrollCount = deleting
    ? payroll.filter((p) => p.employeeId === deleting.id).length
    : 0

  const handleSubmit = async (data) => {
    const result = editing
      ? await updateEmployee(editing.id, data)
      : await addEmployee(data)
    if (!result.ok) return
    setFormOpen(false)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-charcoal">Employee Profiles</h1>
          <p className="mt-1 text-sm text-brown-light">
            Manage and maintain employee information.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-terracotta px-4 py-2.5 text-sm font-medium text-white hover:bg-terracotta-dark"
        >
          <Plus size={16} />
          Add Employee
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-beige-dark bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown-light" />
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-beige-dark bg-cream py-2.5 pl-9 pr-3 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
          />
        </div>
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20 sm:w-72"
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.name}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-beige-dark bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="text-sm font-medium text-charcoal">No employees found</p>
            <p className="mt-1 text-sm text-brown-light">
              Try adjusting your search or add a new employee.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-beige text-brown">
                <tr>
                  <th className="px-4 py-3 font-semibold">Full Names</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Address</th>
                  <th className="px-4 py-3 font-semibold">Qualifications</th>
                  <th className="px-4 py-3 font-semibold">Phone Number</th>
                  <th className="px-4 py-3 font-semibold">Join Date</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-cream/70">
                    <td className="px-4 py-3 font-medium text-charcoal">{emp.fullNames}</td>
                    <td className="px-4 py-3 text-brown">{emp.department}</td>
                    <td className="px-4 py-3 text-brown">{emp.address}</td>
                    <td className="px-4 py-3 text-brown">{emp.qualifications}</td>
                    <td className="px-4 py-3 text-brown">{emp.phoneNumber}</td>
                    <td className="px-4 py-3 text-brown">{emp.joinDate}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(emp)}
                          className="rounded-lg p-2 text-brown hover:bg-beige"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(emp)
                            setFormOpen(true)
                          }}
                          className="rounded-lg p-2 text-brown hover:bg-beige"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(emp)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EmployeeForm
        open={formOpen}
        initialData={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSubmit}
      />

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-charcoal">Employee Details</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ['Full Names', viewing.fullNames],
                ['Department', viewing.department],
                ['Address', viewing.address],
                ['Qualifications', viewing.qualifications],
                ['Phone Number', viewing.phoneNumber],
                ['Join Date', viewing.joinDate],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-beige pb-2">
                  <dt className="text-brown-light">{label}</dt>
                  <dd className="text-right font-medium text-charcoal">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-lg bg-terracotta px-4 py-2 text-sm font-medium text-white hover:bg-terracotta-dark"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Employee?"
        message={
          relatedPayrollCount > 0
            ? `Deleting ${deleting?.fullNames} will also permanently remove ${relatedPayrollCount} associated payroll record(s). This cannot be undone.`
            : `Are you sure you want to delete ${deleting?.fullNames}? This cannot be undone.`
        }
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          deleteEmployee(deleting.id)
          setDeleting(null)
        }}
      />
    </div>
  )
}
