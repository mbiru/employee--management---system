const { db } = require('../config/db')
const { sendError } = require('../utils/validate')

async function getStats(req, res) {
  try {
    // Run the independent queries in parallel and calculate everything from
    // real MySQL data (no hardcoded dashboard numbers).
    const [
      [employeeCountRows],
      [departmentCountRows],
      [payrollCountRows],
      [recentEmployees],
      [recentPayroll],
      [perDepartment],
    ] = await Promise.all([
      db.execute('SELECT COUNT(*) AS total FROM employees'),
      db.execute('SELECT COUNT(*) AS total FROM departments'),
      db.execute('SELECT COUNT(*) AS total FROM payroll'),
      db.execute(`
        SELECT e.id, e.full_names AS fullNames, e.join_date AS joinDate,
               d.department_name AS department
        FROM employees e
        INNER JOIN departments d ON e.department_id = d.id
        ORDER BY e.join_date DESC, e.id DESC
        LIMIT 5
      `),
      db.execute(`
        SELECT p.id, p.salary, p.pay_date AS payDate,
               e.full_names AS employeeName,
               d.department_name AS department
        FROM payroll p
        INNER JOIN employees e ON p.employee_id = e.id
        INNER JOIN departments d ON e.department_id = d.id
        ORDER BY p.pay_date DESC, p.created_at DESC, p.id DESC
        LIMIT 5
      `),
      db.execute(`
        SELECT d.id AS departmentId, d.department_name AS department,
               COUNT(e.id) AS employeeCount
        FROM departments d
        LEFT JOIN employees e ON e.department_id = d.id
        GROUP BY d.id, d.department_name
        ORDER BY d.id
      `),
    ])

    return res.json({
      totalEmployees: Number(employeeCountRows[0].total),
      totalDepartments: Number(departmentCountRows[0].total),
      totalPayrollRecords: Number(payrollCountRows[0].total),
      recentEmployees,
      recentPayroll: recentPayroll.map((record) => ({
        ...record,
        salary: Number(record.salary),
      })),
      employeesPerDepartment: perDepartment.map((row) => ({
        ...row,
        employeeCount: Number(row.employeeCount),
      })),
    })
  } catch (error) {
    console.error('Dashboard stats error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

module.exports = { getStats }
