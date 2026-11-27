const express = require('express')
const payrollController = require('../controllers/payrollController')
const { requireAuth } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(requireAuth)

router.get('/', payrollController.getPayroll)
router.get('/:id', payrollController.getPayrollById)
router.post('/', payrollController.createPayroll)
router.put('/:id', payrollController.updatePayroll)
router.delete('/:id', payrollController.deletePayroll)

module.exports = router
