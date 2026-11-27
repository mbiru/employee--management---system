import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { isValidDateOnOrBeforeToday, todayISO } from '../constants'
import { useApp } from '../context/AppContext'

const emptyForm = {
  fullNames: '',
  address: '',
  qualifications: '',
  phoneNumber: '',
  joinDate: '',
  department: '',
}

export default function EmployeeForm({ open, initialData, onSubmit, onClose }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const { departments } = useApp()

  useEffect(() => {
    if (open) {
      setForm(initialData || emptyForm)
      setErrors({})
    }
  }, [open, initialData])

  if (!open) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const next = {}
    if (!form.fullNames.trim()) next.fullNames = 'Full names are required.'
    if (!form.address.trim()) next.address = 'Address is required.'
    if (!form.qualifications.trim()) next.qualifications = 'Qualifications are required.'
    if (!form.phoneNumber.trim()) next.phoneNumber = 'Phone number is required.'
    if (!form.joinDate) {
      next.joinDate = 'Join date is required.'
    } else if (!isValidDateOnOrBeforeToday(form.joinDate)) {
      next.joinDate = 'Join date must be a valid date that is not in the future.'
    }
    if (!form.department) next.department = 'Department is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      fullNames: form.fullNames.trim(),
      address: form.address.trim(),
      qualifications: form.qualifications.trim(),
      phoneNumber: form.phoneNumber.trim(),
      joinDate: form.joinDate,
      department: form.department,
    })
  }

  const isEdit = Boolean(initialData?.id)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-beige-dark px-5 py-4">
          <h3 className="text-lg font-semibold text-charcoal">
            {isEdit ? 'Edit Employee' : 'Add Employee'}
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
          {[
            { name: 'fullNames', label: 'Full Names', type: 'text' },
            { name: 'address', label: 'Address', type: 'text' },
            { name: 'qualifications', label: 'Qualifications', type: 'text' },
            { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
            { name: 'joinDate', label: 'Join Date', type: 'date' },
          ].map((field) => (
            <div key={field.name}>
              <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor={field.name}>
                {field.label}
              </label>
              <input
                id={field.name}
                name={field.name}
                type={field.type}
                value={form[field.name]}
                onChange={handleChange}
                max={field.type === 'date' ? todayISO() : undefined}
                className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm text-charcoal outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
              />
              {errors[field.name] && (
                <p className="mt-1 text-xs text-red-600">{errors[field.name]}</p>
              )}
            </div>
          ))}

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
              {isEdit ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
