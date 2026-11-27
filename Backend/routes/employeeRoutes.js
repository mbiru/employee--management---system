const express = require('express')
const employeeController = require('../controllers/employeeController')
const { requireAuth } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(requireAuth)

router.get('/', employeeController.getEmployees)
router.get('/:id', employeeController.getEmployeeById)
router.post('/', employeeController.createEmployee)
router.put('/:id', employeeController.updateEmployee)
router.delete('/:id', employeeController.deleteEmployee)

module.exports = router
