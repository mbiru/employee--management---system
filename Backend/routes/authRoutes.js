const express = require('express')
const authController = require('../controllers/authController')
const { loginRateLimit } = require('../middleware/rateLimiter')

const router = express.Router()

// Public routes
router.post('/register', authController.register)
router.post('/login', loginRateLimit, authController.login)
router.post('/logout', authController.logout)
router.get('/me', authController.me)

module.exports = router
