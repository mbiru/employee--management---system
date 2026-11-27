// Small display/date helpers. Employee, payroll and department data now comes
// from the MySQL backend, so the old localStorage sample data was removed.

export function formatRWF(amount) {
  return `RWF ${Number(amount).toLocaleString('en-US')}`
}

export function todayISO() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function isValidDateOnOrBeforeToday(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const isRealDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  return isRealDate && value <= todayISO()
}
