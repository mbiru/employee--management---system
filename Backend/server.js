require('dotenv').config()

const express = require('express')
const cors = require('cors')
const session = require('express-session')
const MySQLStore = require('express-mysql-session')(session)

const { db, checkDatabaseConnection } = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const employeeRoutes = require('./routes/employeeRoutes')
const payrollRoutes = require('./routes/payrollRoutes')
const departmentRoutes = require('./routes/departmentRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')

const app = express()
const isProduction = process.env.NODE_ENV === 'production'
const PORT = Number(process.env.PORT) || 5000
const SESSION_MAX_AGE = 24 * 60 * 60 * 1000 // 24 hours

// Needed when deployed behind a reverse proxy (HTTPS termination).
if (isProduction) {
  app.set('trust proxy', 1)
}

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

// Persistent MySQL-backed session store (never Express MemoryStore).
// It reuses the same connection pool as the controllers.
const sessionStore = new MySQLStore(
  {
    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: SESSION_MAX_AGE,
    createDatabaseTable: true,
    schema: {
      tableName: 'sessions',
      columnNames: {
        session_id: 'session_id',
        expires: 'expires',
        data: 'data',
      },
    },
  },
  db
)
sessionStore.on('error', (error) => {
  console.error('Session store error:', error.message)
})

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'replace_with_a_long_random_secret',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: SESSION_MAX_AGE,
      path: '/',
    },
  })
)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'EMS API is running.' })
})

app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/payroll', payrollRoutes)
app.use('/api/departments', departmentRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Endpoint not found.' })
})

// Generic error handler: no internal SQL details are sent to the client.
app.use((error, req, res, next) => {
  console.error('Unhandled server error:', error.message)
  if (res.headersSent) return next(error)
  return res.status(500).json({ message: 'Internal server error.' })
})

async function start() {
  const connected = await checkDatabaseConnection()
  if (!connected) {
    console.error('Server stopped: database connection unavailable.')
    process.exit(1)
  }

  try {
    await sessionStore.onReady()
    console.log('MySQL session store ready.')
  } catch (error) {
    console.error('Session store failed to start:', error.message)
    process.exit(1)
  }

  const server = app.listen(PORT, () => {
    console.log(`EMS backend running at http://localhost:${PORT}`)
    console.log(`Accepting requests from ${process.env.CLIENT_URL || 'http://localhost:5173'}`)
  })

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other server or change PORT in .env.`)
    } else {
      console.error('Server error:', error.message)
    }
    process.exit(1)
  })
}

start()
