const bcrypt = require('bcrypt')
const { db } = require('../config/db')
const { isNonEmptyString, isValidEmail, sendError } = require('../utils/validate')

const SALT_ROUNDS = 10
const isProduction = process.env.NODE_ENV === 'production'

// Must match the cookie settings used by express-session in server.js.
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: isProduction ? 'none' : 'lax',
  secure: isProduction,
  path: '/',
}

function publicUser(user) {
  return {
    id: user.id,
    fullNames: user.full_names || user.fullNames,
    email: user.email,
  }
}

async function register(req, res) {
  try {
    const { fullNames, email, password, confirmPassword } = req.body || {}

    if (!isNonEmptyString(fullNames)) {
      return sendError(res, 400, 'Full names are required.')
    }
    if (!isNonEmptyString(email) || !isValidEmail(email.trim())) {
      return sendError(res, 400, 'Enter a valid email address.')
    }
    if (!isNonEmptyString(password)) {
      return sendError(res, 400, 'Password is required.')
    }
    if (password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters.')
    }
    if (password !== confirmPassword) {
      return sendError(res, 400, 'Passwords do not match.')
    }

    const normalizedEmail = email.trim().toLowerCase()

    const [existing] = await db.execute(
      'SELECT id FROM hr_users WHERE email = ?',
      [normalizedEmail]
    )
    if (existing.length > 0) {
      return sendError(res, 409, 'An account with this email already exists.')
    }

    // Never store a plaintext password.
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

    const [result] = await db.execute(
      'INSERT INTO hr_users (full_names, email, password) VALUES (?, ?, ?)',
      [fullNames.trim(), normalizedEmail, passwordHash]
    )

    return res.status(201).json({
      message: 'Registration successful. Please log in.',
      user: {
        id: result.insertId,
        fullNames: fullNames.trim(),
        email: normalizedEmail,
      },
    })
  } catch (error) {
    if (error && error.code === 'ER_DUP_ENTRY') {
      return sendError(res, 409, 'An account with this email already exists.')
    }
    console.error('Registration error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function login(req, res) {
  try {
    const { fullNames, password } = req.body || {}

    if (!isNonEmptyString(fullNames) || !isNonEmptyString(password)) {
      return sendError(res, 400, 'Full names and password are required.')
    }

    // The frontend login only asks for full names, so we must be careful:
    // a name shared by two accounts must never log in an arbitrary user.
    const [users] = await db.execute(
      'SELECT id, full_names, email, password FROM hr_users WHERE LOWER(full_names) = LOWER(?)',
      [fullNames.trim()]
    )

    if (users.length === 0) {
      return sendError(res, 401, 'Invalid full names or password.')
    }

    if (users.length > 1) {
      return sendError(
        res,
        409,
        'This name matches more than one HR account. Please contact the administrator to make the name unique before logging in.'
      )
    }

    const user = users[0]
    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
      return sendError(res, 401, 'Invalid full names or password.')
    }

    // Regenerate the session id after login to prevent session fixation.
    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => (error ? reject(error) : resolve()))
    })

    // Store only non-sensitive information in the session.
    req.session.hr = { id: user.id, fullNames: user.full_names }

    return res.json({
      message: 'Login successful.',
      user: publicUser(user),
    })
  } catch (error) {
    console.error('Login error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function logout(req, res) {
  try {
    if (!req.session || !req.session.hr) {
      res.clearCookie('connect.sid', COOKIE_OPTIONS)
      return res.json({ message: 'You are already logged out.' })
    }

    await new Promise((resolve, reject) => {
      req.session.destroy((error) => (error ? reject(error) : resolve()))
    })

    res.clearCookie('connect.sid', COOKIE_OPTIONS)
    return res.json({ message: 'Logged out successfully.' })
  } catch (error) {
    console.error('Logout error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

async function me(req, res) {
  try {
    if (!req.session || !req.session.hr) {
      return sendError(res, 401, 'No active session.')
    }

    const [users] = await db.execute(
      'SELECT id, full_names, email FROM hr_users WHERE id = ?',
      [req.session.hr.id]
    )

    if (users.length === 0) {
      return sendError(res, 401, 'No active session.')
    }

    return res.json({ user: publicUser(users[0]) })
  } catch (error) {
    console.error('Session check error:', error.message)
    return sendError(res, 500, 'Server error. Please try again later.')
  }
}

module.exports = { register, login, logout, me }
