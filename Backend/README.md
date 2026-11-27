# EMS Backend (Node.js + Express + MySQL)

Backend API for the existing React Employee Management System. Uses only Node.js,
Express, MySQL (`mysql2`), `express-session` with a MySQL session store, and bcrypt.

## 1. Requirements

- XAMPP (Apache not required for the API, MySQL is)
- Node.js 18+ and npm
- Your existing React frontend in `../Frontend`

## 2. Import the database (phpMyAdmin)

1. Open XAMPP Control Panel and start **MySQL**.
2. Open `http://localhost/phpmyadmin`.
3. Click **Import**.
4. Choose `Backend/database/ems_database.sql`.
5. Click **Import** (no manual database or table creation is needed).

The file creates `ems_database`, all four application tables, the `sessions`
table, the three departments, sample employees/payroll, and one demo HR account.
It is safe to import again — seed inserts are idempotent.

### Demo HR account (for testing only)

| Field | Value |
|---|---|
| Full Names | `Admin User` |
| Password | `Admin123` |
| Email | `admin@ems.rw` |

The stored password is a bcrypt hash. You can also register your own HR account
from the frontend registration page.

## 3. Environment variables

`Backend/.env` already contains working local defaults. `.env.example` lists
every variable:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ems_database
SESSION_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
PORT=5000
NODE_ENV=development
```

For XAMPP the usual values are `root` with an empty password. Change
`SESSION_SECRET` to a long random string. For HTTPS production set
`NODE_ENV=production`, use a strong database password, and set `CLIENT_URL` to
your frontend origin (cookies then use `Secure; SameSite=None`).

## 4. Install and run

```bash
# Backend
cd Backend
npm install
npm start          # or: npm run dev  (auto-restart on file changes)
```

Backend runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

```bash
# Frontend (separate terminal)
cd Frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. If you change the backend port, update
`VITE_API_URL` in `Frontend/.env` (see `Frontend/.env.example`).

## 5. API endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register HR (bcrypt hash) |
| POST | `/api/auth/login` | No | Login by **Full Names + Password** |
| POST | `/api/auth/logout` | No | Destroy session + clear cookie |
| GET | `/api/auth/me` | No | Check current session (401 if absent) |
| GET | `/api/employees` | Yes | List / search `?search=` / filter `?department=` |
| GET | `/api/employees/:id` | Yes | One employee |
| POST | `/api/employees` | Yes | Add employee |
| PUT | `/api/employees/:id` | Yes | Update employee (department can change) |
| DELETE | `/api/employees/:id` | Yes | Delete employee + cascaded payroll |
| GET | `/api/payroll` | Yes | List joined payroll records |
| GET | `/api/payroll/:id` | Yes | One payroll record |
| POST | `/api/payroll` | Yes | Add payroll |
| PUT | `/api/payroll/:id` | Yes | Update payroll |
| DELETE | `/api/payroll/:id` | Yes | Delete payroll |
| GET | `/api/departments` | Yes | Departments with employee counts |
| GET | `/api/departments/:id/employees` | Yes | Employees in one department |
| GET | `/api/dashboard/stats` | Yes | All dashboard statistics |

All protected routes check the authenticated session in
`middleware/authMiddleware.js`. Login is rate limited to 10 attempts per
15 minutes per IP.

## 6. Project structure

```
Backend/
  config/db.js                 mysql2 connection pool
  controllers/                 application logic + SQL
  routes/                      API endpoints
  middleware/                  auth + login rate limit
  utils/validate.js            shared validation helpers
  database/ems_database.sql    single importable seed file
  .env / .env.example / .gitignore
  package.json
  server.js                    Express setup + session store
```


