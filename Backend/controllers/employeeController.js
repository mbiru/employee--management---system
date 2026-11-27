const { db } = require('../config/db')
const {
  isNonEmptyString,
  isPositiveInteger,
  isValidDate,
  sendError,
} = require('../utils/validate')

const EMPLOYEE_SELECT = `
  SELECT e.id,
         e.full_names AS fullNames,
         e.address,
         e.qualifications,
         e.phone_number AS phoneNumber,
         e.join_date AS joinDate,
         e.department_id AS departmentId,
         d.department_name AS department
  FROM employees e
  INNER JOIN departments d ON e.department_id = d.id
`

function validateEmployee(body) {
  const { fullNames, address, qualifications, phoneNumber, joinDate, departmentId } = body || {}

  if (!isNonEmptyString(fullNames)) return 'Full names are required.'
  if (!isNonEmptyString(address)) return 'Address is required.'
  if (!isNonEmptyString(qualifications)) return 'Qualifications are required.'
  if (!isNonEmptyString(phoneNumber)) return 'Phone number is required.'
  if (!isNonEmptyString(joinDate) || !isValidDate(joinDate)) {
    return 'Join date must be a valid date that is not in the future.'
  }
  if (!isPositiveInteger(departmentId)) return 'A valid department is required.'
  return null
}

async function departmentExists(departmentId) {
  const [rows] = await db.execute('SELECT id FROM departments WHERE id = ?', [departmentId])
  return rows.length > 0
}

async function getEmployees(req, res) {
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
    if (req.query.departmentId && isPositiveInteger(req.query.departmentId)) {
      conditions.push('e.department_id = ?')
      params.push(Number(req.query.departmentId))
    }

    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : ''
    const [employees] = await db.execute(
      `${EMPLOYEE_SELECT}${where} ORDER BY e.created_at DESC, e.id DESC`,
      params
    )

    return res.json(employees)
  } catch (error) {
    console.error('Get employees error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function getEmployeeById(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid employee id.')
    }

    const [employees] = await db.execute(`${EMPLOYEE_SELECT} WHERE e.id = ?`, [req.params.id])
    if (employees.length === 0) {
      return sendError(res, 404, 'Employee not found.')
    }

    return res.json(employees[0])
  } catch (error) {
    console.error('Get employee error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function createEmployee(req, res) {
  try {
    const validationError = validateEmployee(req.body)
    if (validationError) return sendError(res, 400, validationError)

    const { fullNames, address, qualifications, phoneNumber, joinDate, departmentId } = req.body

    if (!(await departmentExists(departmentId))) {
      return sendError(res, 400, 'The selected department does not exist.')
    }

    const [result] = await db.execute(
      `INSERT INTO employees
       (full_names, address, qualifications, phone_number, join_date, department_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        fullNames.trim(),
        address.trim(),
        qualifications.trim(),
        phoneNumber.trim(),
        joinDate,
        Number(departmentId),
      ]
    )

    const [employees] = await db.execute(`${EMPLOYEE_SELECT} WHERE e.id = ?`, [result.insertId])
    return res.status(201).json({
      message: 'Employee added successfully.',
      employee: employees[0],
    })
  } catch (error) {
    if (error && error.code === 'ER_NO_REFERENCED_ROW_2') {
      return sendError(res, 400, 'The selected department does not exist.')
    }
    console.error('Create employee error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function updateEmployee(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid employee id.')
    }

    const validationError = validateEmployee(req.body)
    if (validationError) return sendError(res, 400, validationError)

    const { fullNames, address, qualifications, phoneNumber, joinDate, departmentId } = req.body

    const [existing] = await db.execute('SELECT id FROM employees WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return sendError(res, 404, 'Employee not found.')
    }

    if (!(await departmentExists(departmentId))) {
      return sendError(res, 400, 'The selected department does not exist.')
    }

    await db.execute(
      `UPDATE employees
       SET full_names = ?, address = ?, qualifications = ?, phone_number = ?,
           join_date = ?, department_id = ?
       WHERE id = ?`,
      [
        fullNames.trim(),
        address.trim(),
        qualifications.trim(),
        phoneNumber.trim(),
        joinDate,
        Number(departmentId),
        req.params.id,
      ]
    )

    const [employees] = await db.execute(`${EMPLOYEE_SELECT} WHERE e.id = ?`, [req.params.id])
    return res.json({
      message: 'Employee updated successfully.',
      employee: employees[0],
    })
  } catch (error) {
    if (error && error.code === 'ER_NO_REFERENCED_ROW_2') {
      return sendError(res, 400, 'The selected department does not exist.')
    }
    console.error('Update employee error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function deleteEmployee(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid employee id.')
    }

    const [existing] = await db.execute('SELECT id FROM employees WHERE id = ?', [req.params.id])
    if (existing.length === 0) {
      return sendError(res, 404, 'Employee not found.')
    }

    // Count first so the frontend can show an accurate warning. The actual
    // payroll deletion is handled by ON DELETE CASCADE in the database.
    const [payrollRows] = await db.execute(
      'SELECT COUNT(*) AS total FROM payroll WHERE employee_id = ?',
      [req.params.id]
    )

    await db.execute('DELETE FROM employees WHERE id = ?', [req.params.id])

    return res.json({
      message: 'Employee and related payroll records deleted successfully.',
      deletedPayrollRecords: Number(payrollRows[0].total),
    })
  } catch (error) {
    console.error('Delete employee error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
}
