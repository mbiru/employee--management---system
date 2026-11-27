import { useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { isValidDateOnOrBeforeToday, todayISO } from '../constants'
import { useApp } from '../context/AppContext'

const emptyForm = {
  department: '',
  employeeId: '',
  salary: '',
  payDate: '',
}

export default function PayrollForm({ open, initialData, onSubmit, onClose }) {
  const { employees, departments } = useApp()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    if (initialData) {
      const employee = employees.find((emp) => emp.id === initialData.employeeId)
      setForm({
        department: employee?.department || initialData.department || '',
        employeeId: initialData.employeeId || '',
        salary: initialData.salary?.toString() || '',
        payDate: initialData.payDate || '',
      })
    } else {
      setForm(emptyForm)
    }
    setErrors({})
    // Only reset when the modal opens or the edited record changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData])

  const departmentEmployees = useMemo(() => {
    if (!form.department) return []
    return employees.filter((emp) => emp.department === form.department)
  }, [employees, form.department])

  if (!open) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => {
      if (name === 'department') {
        return { ...prev, department: value, employeeId: '' }
      }
      return { ...prev, [name]: value }
    })
  }

  const validate = () => {
    const next = {}
    if (!form.department) next.department = 'Department is required.'
    if (!form.employeeId) next.employeeId = 'Employee is required.'
    if (!form.salary || Number(form.salary) <= 0) next.salary = 'Enter a valid salary.'
    if (!form.payDate) {
      next.payDate = 'Pay date is required.'
    } else if (!isValidDateOnOrBeforeToday(form.payDate)) {
      next.payDate = 'Pay date must be a valid date that is not in the future.'
    }

    // Select values are strings, while MySQL ids are numbers.
    const employee = employees.find((emp) => String(emp.id) === String(form.employeeId))
    if (form.employeeId && !employee) {
      next.employeeId = 'Selected employee does not exist.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      employeeId: form.employeeId,
      salary: Number(form.salary),
      payDate: form.payDate,
    })
  }

  const isEdit = Boolean(initialData?.id)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-beige-dark px-5 py-4">
          <h3 className="text-lg font-semibold text-charcoal">
            {isEdit ? 'Edit Payroll Record' : 'Add Payroll Record'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-brown-light hover:bg-cream"
            aria-label="Close form"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor="department">
              Department
            </label>
            <select
              id="department"
              name="department"
              value={form.department}
              onChange={handleChange}
              className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm text-charcoal outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            >
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="mt-1 text-xs text-red-600">{errors.department}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor="employeeId">
              Employee
            </label>
            <select
              id="employeeId"
              name="employeeId"
              value={form.employeeId}
              onChange={handleChange}
              disabled={!form.department}
              className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm text-charcoal outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {form.department ? 'Select employee' : 'Select a department first'}
              </option>
              {departmentEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullNames}
                </option>
              ))}
            </select>
            {form.department && departmentEmployees.length === 0 && (
              <p className="mt-1 text-xs text-brown-light">
                No employees found in this department.
              </p>
            )}
            {errors.employeeId && (
              <p className="mt-1 text-xs text-red-600">{errors.employeeId}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor="salary">
              Salary (RWF)
            </label>
            <input
              id="salary"
              name="salary"
              type="number"
              min="1"
              step="any"
              value={form.salary}
              onChange={handleChange}
              className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm text-charcoal outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
            {errors.salary && (
              <p className="mt-1 text-xs text-red-600">{errors.salary}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor="payDate">
              Pay Date
            </label>
            <input
              id="payDate"
              name="payDate"
              type="date"
              max={todayISO()}
              value={form.payDate}
              onChange={handleChange}
              className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm text-charcoal outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
            {errors.payDate && (
              <p className="mt-1 text-xs text-red-600">{errors.payDate}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-beige-dark px-4 py-2.5 text-sm font-medium text-brown hover:bg-cream"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-terracotta px-4 py-2.5 text-sm font-medium text-white hover:bg-terracotta-dark"
            >
              {isEdit ? 'Save Changes' : 'Add Payroll'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
