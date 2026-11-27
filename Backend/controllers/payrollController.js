const { db } = require('../config/db')
const {
  isPositiveInteger,
  isPositiveSalary,
  isValidDate,
  sendError,
} = require('../utils/validate')

// Employee and department details are always fetched with JOINs, never stored
// redundantly in the payroll table.
const PAYROLL_SELECT = `
  SELECT p.id,
         p.employee_id AS employeeId,
         e.full_names AS employeeName,
         e.department_id AS departmentId,
         d.department_name AS department,
         p.salary,
         p.pay_date AS payDate
  FROM payroll p
  INNER JOIN employees e ON p.employee_id = e.id
  INNER JOIN departments d ON e.department_id = d.id
`

function formatPayroll(record) {
  return { ...record, salary: Number(record.salary) }
}

function validatePayroll(body) {
  const { employeeId, salary, payDate } = body || {}

  if (!isPositiveInteger(employeeId)) return 'Please select an existing employee.'
  if (!isPositiveSalary(salary)) return 'Salary must be a positive number.'
  if (!isValidDate(payDate)) return 'Pay date must be a valid date that is not in the future.'
  return null
}

async function employeeExists(employeeId) {
  const [rows] = await db.execute('SELECT id FROM employees WHERE id = ?', [employeeId])
  return rows.length > 0
}

async function getPayroll(req, res) {
  try {
    const conditions = []
    const params = []

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      conditions.push('e.full_names LIKE ?')
      params.push(`%${req.query.search.trim()}%`)
    }
    if (typeof req.query.department === 'string' && req.query.department.trim()) {
      conditions.push('d.department_name = ?')
      params.push(req.query.department.trim())
    }
    if (req.query.employeeId && isPositiveInteger(req.query.employeeId)) {
      conditions.push('p.employee_id = ?')
      params.push(Number(req.query.employeeId))
    }

    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : ''
    const [records] = await db.execute(
      `${PAYROLL_SELECT}${where} ORDER BY p.pay_date DESC, p.created_at DESC, p.id DESC`,
      params
    )

    return res.json(records.map(formatPayroll))
  } catch (error) {
    console.error('Get payroll error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function getPayrollById(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid payroll id.')
    }

    const [records] = await db.execute(`${PAYROLL_SELECT} WHERE p.id = ?`, [req.params.id])
    if (records.length === 0) {
      return sendError(res, 404, 'Payroll record not found.')
    }

    return res.json(formatPayroll(records[0]))
  } catch (error) {
    console.error('Get payroll record error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function createPayroll(req, res) {
  try {
    const validationError = validatePayroll(req.body)
    if (validationError) return sendError(res, 400, validationError)

    const { employeeId, salary, payDate } = req.body
    if (!(await employeeExists(employeeId))) {
      return sendError(res, 404, 'The selected employee does not exist.')
    }

    const [result] = await db.execute(
      'INSERT INTO payroll (employee_id, salary, pay_date) VALUES (?, ?, ?)',
      [Number(employeeId), Number(salary), payDate]
    )

    const [records] = await db.execute(`${PAYROLL_SELECT} WHERE p.id = ?`, [result.insertId])
    return res.status(201).json({
      message: 'Payroll record added successfully.',
      payroll: formatPayroll(records[0]),
    })
  } catch (error) {
    if (error && error.code === 'ER_NO_REFERENCED_ROW_2') {
      return sendError(res, 404, 'The selected employee does not exist.')
    }
    console.error('Create payroll error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function updatePayroll(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid payroll id.')
    }

    const validationError = validatePayroll(req.body)
    if (validationError) return sendError(res, 400, validationError)

    const { employeeId, salary, payDate } = req.body

    const [existing] = await db.execute('SELECT id FROM payroll WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return sendError(res, 404, 'Payroll record not found.')
    }

    if (!(await employeeExists(employeeId))) {
      return sendError(res, 404, 'The selected employee does not exist.')
    }

    await db.execute(
      'UPDATE payroll SET employee_id = ?, salary = ?, pay_date = ? WHERE id = ?',
      [Number(employeeId), Number(salary), payDate, req.params.id]
    )

    const [records] = await db.execute(`${PAYROLL_SELECT} WHERE p.id = ?`, [req.params.id])
    return res.json({
      message: 'Payroll record updated successfully.',
      payroll: formatPayroll(records[0]),
    })
  } catch (error) {
    if (error && error.code === 'ER_NO_REFERENCED_ROW_2') {
      return sendError(res, 404, 'The selected employee does not exist.')
    }
    console.error('Update payroll error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function deletePayroll(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid payroll id.')
    }

    const [existing] = await db.execute('SELECT id FROM payroll WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return sendError(res, 404, 'Payroll record not found.')
    }

    await db.execute('DELETE FROM payroll WHERE id = ?', [req.params.id])
    return res.json({ message: 'Payroll record deleted successfully.' })
  } catch (error) {
    console.error('Delete payroll error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

module.exports = {
  getPayroll,
  getPayrollById,
  createPayroll,
  updatePayroll,
  deletePayroll,
}
