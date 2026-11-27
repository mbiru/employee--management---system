import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatRWF } from '../constants'
import PayrollForm from '../components/PayrollForm'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Payroll() {
  const {
    departments,
    getEnrichedPayroll,
    addPayroll,
    updatePayroll,
    deletePayroll,
  } = useApp()
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const enriched = getEnrichedPayroll()

  const filtered = useMemo(() => {
    return enriched.filter((record) => {
      const matchesSearch = record.employeeName
        .toLowerCase()
        .includes(search.toLowerCase())
      const matchesDept = !departmentFilter || record.department === departmentFilter
      return matchesSearch && matchesDept
    })
  }, [enriched, search, departmentFilter])

  const grouped = useMemo(() => {
    return departments.map((dept) => ({
      department: dept.name,
      records: filtered.filter((r) => r.department === dept.name),
    })).filter((group) => group.records.length > 0 || (!search && !departmentFilter))
  }, [departments, filtered, search, departmentFilter])

  const handleSubmit = async (data) => {
    const result = editing
      ? await updatePayroll(editing.id, data)
      : await addPayroll(data)
    if (!result.ok) return
    setFormOpen(false)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-charcoal">Employee Payroll</h1>
          <p className="mt-1 text-sm text-brown-light">
            Manage employee salary records and payment information.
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
          Add Payroll
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-beige-dark bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown-light" />
          <input
            type="text"
            placeholder="Search by employee name..."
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

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-beige-dark bg-white px-4 py-16 text-center shadow-sm">
          <p className="text-sm font-medium text-charcoal">No payroll records found</p>
          <p className="mt-1 text-sm text-brown-light">
            Add a payroll record or adjust your search filters.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ department, records }) =>
            records.length === 0 ? null : (
              <section
                key={department}
                className="overflow-hidden rounded-xl border border-beige-dark bg-white shadow-sm"
              >
                <div className="border-b border-beige-dark bg-beige px-4 py-3">
                  <h2 className="text-sm font-semibold text-charcoal">{department}</h2>
                  <p className="text-xs text-brown-light">
                    {records.length} payroll record{records.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-cream text-brown">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Department</th>
                        <th className="px-4 py-3 font-semibold">Employee Name</th>
                        <th className="px-4 py-3 font-semibold">Salary</th>
                        <th className="px-4 py-3 font-semibold">Pay Date</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-beige">
                      {records.map((record) => (
                        <tr key={record.id} className="hover:bg-cream/70">
                          <td className="px-4 py-3 text-brown">{record.department}</td>
                          <td className="px-4 py-3 font-medium text-charcoal">
                            {record.employeeName}
                          </td>
                          <td className="px-4 py-3 text-brown">{formatRWF(record.salary)}</td>
                          <td className="px-4 py-3 text-brown">{record.payDate}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(record)
                                  setFormOpen(true)
                                }}
                                className="rounded-lg p-2 text-brown hover:bg-beige"
                                title="Edit"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleting(record)}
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
              </section>
            )
          )}
        </div>
      )}

      <PayrollForm
        open={formOpen}
        initialData={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Payroll Record?"
        message={`Are you sure you want to delete the payroll record for ${deleting?.employeeName}? This cannot be undone.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          deletePayroll(deleting.id)
          setDeleting(null)
        }}
      />
    </div>
  )
}
