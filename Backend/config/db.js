require('dotenv').config()
const mysql = require('mysql2/promise')

// One shared connection pool. Controllers use db.execute() for prepared
// statements and db.query() for simple statements.
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ems_database',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Keep DATE columns as 'YYYY-MM-DD' strings so the frontend displays the
  // exact stored date instead of a timezone-shifted JavaScript Date.
  dateStrings: true,
})

async function checkDatabaseConnection() {
  try {
    await db.query('SELECT 1')
    console.log('MySQL connection established.')
    return true
  } catch (error) {
    console.error('MySQL connection failed:', error.message)
    console.error('Make sure MySQL is running in XAMPP and the database was imported.')
    return false
  }
}

module.exports = { db, checkDatabaseConnection }
