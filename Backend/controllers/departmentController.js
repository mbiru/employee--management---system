const { db } = require('../config/db')
const { isPositiveInteger, sendError } = require('../utils/validate')

async function getDepartments(req, res) {
  try {
    const [departments] = await db.execute(`
      SELECT d.id,
             d.department_name AS name,
             COUNT(e.id) AS employeeCount
      FROM departments d
      LEFT JOIN employees e ON e.department_id = d.id
      GROUP BY d.id, d.department_name
      ORDER BY d.id
    `)

    return res.json(
      departments.map((department) => ({
        ...department,
        employeeCount: Number(department.employeeCount),
      }))
    )
  } catch (error) {
    console.error('Get departments error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function getDepartmentEmployees(req, res) {
  try {
    if (!isPositiveInteger(req.params.id)) {
      return sendError(res, 400, 'Invalid department id.')
    }

    const [departments] = await db.execute('SELECT id FROM departments WHERE id = ?', [
      req.params.id,
    ])
    if (departments.length === 0) {
      return sendError(res, 404, 'Department not found.')
    }

    const [employees] = await db.execute(
      `SELECT e.id,
              e.full_names AS fullNames,
              e.address,
              e.qualifications,
              e.phone_number AS phoneNumber,
              e.join_date AS joinDate,
              e.department_id AS departmentId,
              d.department_name AS department
       FROM employees e
       INNER JOIN departments d ON e.department_id = d.id
       WHERE d.id = ?
       ORDER BY e.join_date DESC, e.id DESC`,
      [req.params.id]
    )

    return res.json(employees)
  } catch (error) {
    console.error('Get department employees error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

module.exports = { getDepartments, getDepartmentEmployees }
