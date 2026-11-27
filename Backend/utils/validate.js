// Small shared validation helpers. No external validation package needed.

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isPositiveInteger(value) {
  return /^\d+$/.test(String(value).trim()) && Number(value) > 0
}

function isPositiveSalary(value) {
  if (value === '' || value === null || value === undefined) return false
  const salary = Number(value)
  return Number.isFinite(salary) && salary > 0 && salary <= 999999999.99
}

// Accepts YYYY-MM-DD only, rejects impossible dates and (optionally) future dates.
function isValidDate(value, allowFuture = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false
  const [year, month, day] = String(value).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const isRealDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  if (!isRealDate) return false
  if (allowFuture) return true

  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return String(value) <= today
}

function sendError(res, status, message) {
  return res.status(status).json({ message })
}

module.exports = {
  isNonEmptyString,
  isValidEmail,
  isPositiveInteger,
  isPositiveSalary,
  isValidDate,
  sendError,
}
