const express = require('express')
const departmentController = require('../controllers/departmentController')
const { requireAuth } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(requireAuth)

router.get('/', departmentController.getDepartments)
router.get('/:id/employees', departmentController.getDepartmentEmployees)

module.exports = router
