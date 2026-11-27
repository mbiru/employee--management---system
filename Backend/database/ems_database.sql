-- ============================================================================
-- Employee Management System (EMS) - complete database seed
-- Import this single file in phpMyAdmin. It is safe to import more than once.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ems_database
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE ems_database;

-- ----------------------------------------------------------------------------
-- 1. HR users (passwords are bcrypt hashes - never plaintext)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_users (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_names  VARCHAR(150) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  password    VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_hr_users_email (email),
  KEY idx_hr_users_full_names (full_names)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Departments (created before employees because of the foreign key)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  department_name VARCHAR(120) NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_departments_name (department_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Employees
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_names     VARCHAR(150) NOT NULL,
  address        VARCHAR(255) NOT NULL,
  qualifications VARCHAR(255) NOT NULL,
  phone_number   VARCHAR(30) NOT NULL,
  join_date      DATE NOT NULL,
  department_id  INT UNSIGNED NOT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_employees_department_id (department_id),
  KEY idx_employees_full_names (full_names),
  KEY idx_employees_join_date (join_date),
  CONSTRAINT fk_employees_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Payroll (deleting an employee cascades to their payroll records)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payroll (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id INT UNSIGNED NOT NULL,
  salary      DECIMAL(12,2) NOT NULL,
  pay_date    DATE NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_payroll_employee_id (employee_id),
  KEY idx_payroll_pay_date (pay_date),
  CONSTRAINT fk_payroll_employee
    FOREIGN KEY (employee_id) REFERENCES employees (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Sessions table used by express-mysql-session (no MemoryStore)
--    The store also creates this table automatically if it is missing.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128) COLLATE utf8mb4_bin NOT NULL,
  expires    INT UNSIGNED NOT NULL,
  data       MEDIUMTEXT COLLATE utf8mb4_bin,
  PRIMARY KEY (session_id),
  KEY idx_sessions_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- ============================================================================
-- SEED DATA - all inserts are idempotent (re-importing will not duplicate rows)
-- ============================================================================

-- The three predefined departments -------------------------------------------
INSERT INTO departments (department_name)
SELECT 'Customer Service Representatives'
WHERE NOT EXISTS (
  SELECT 1 FROM departments WHERE department_name = 'Customer Service Representatives'
);

INSERT INTO departments (department_name)
SELECT 'Team Leaders'
WHERE NOT EXISTS (
  SELECT 1 FROM departments WHERE department_name = 'Team Leaders'
);

INSERT INTO departments (department_name)
SELECT 'Operational Team'
WHERE NOT EXISTS (
  SELECT 1 FROM departments WHERE department_name = 'Operational Team'
);

-- Demo HR account -------------------------------------------------------------
-- Demonstration credentials are documented in Backend/README.md.
-- The password below is a bcrypt hash (cost 10), never a plaintext password.
INSERT INTO hr_users (full_names, email, password)
SELECT 'Admin User', 'admin@ems.rw', '$2b$10$thoutgfXbZ6zuh0rh0dieOn8RlNc/k1DCttVde/EFcI6zrPuQ6A8q'
WHERE NOT EXISTS (
  SELECT 1 FROM hr_users WHERE email = 'admin@ems.rw'
);

-- Sample employees ------------------------------------------------------------
INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Jean Baptiste Uwimana', 'Kigali, Nyarutarama', 'Bachelor in Business Administration', '+250 788 111 222', '2023-01-15',
       (SELECT id FROM departments WHERE department_name = 'Customer Service Representatives')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Jean Baptiste Uwimana' AND join_date = '2023-01-15'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Aline Mukamana', 'Kigali, Kimironko', 'Diploma in Customer Relations', '+250 788 333 444', '2023-03-20',
       (SELECT id FROM departments WHERE department_name = 'Customer Service Representatives')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Aline Mukamana' AND join_date = '2023-03-20'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Divine Umubyeyi', 'Kigali, Gisozi', 'Certificate in Client Support', '+250 791 204 518', '2024-04-09',
       (SELECT id FROM departments WHERE department_name = 'Customer Service Representatives')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Divine Umubyeyi' AND join_date = '2024-04-09'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Eric Niyonzima', 'Kigali, Remera', 'Master in Human Resource Management', '+250 788 555 666', '2022-06-10',
       (SELECT id FROM departments WHERE department_name = 'Team Leaders')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Eric Niyonzima' AND join_date = '2022-06-10'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Claudine Ingabire', 'Kigali, Kacyiru', 'Bachelor in Management', '+250 788 777 888', '2022-09-01',
       (SELECT id FROM departments WHERE department_name = 'Team Leaders')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Claudine Ingabire' AND join_date = '2022-09-01'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Samuel Ndayisaba', 'Kigali, Bole', 'Diploma in Team Coordination', '+250 796 401 237', '2023-11-22',
       (SELECT id FROM departments WHERE department_name = 'Team Leaders')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Samuel Ndayisaba' AND join_date = '2023-11-22'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Patrick Habimana', 'Kigali, Gikondo', 'Certificate in Operations', '+250 788 999 000', '2024-02-12',
       (SELECT id FROM departments WHERE department_name = 'Operational Team')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Patrick Habimana' AND join_date = '2024-02-12'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Grace Uwase', 'Kigali, Nyamirambo', 'Diploma in Logistics', '+250 789 123 456', '2024-05-08',
       (SELECT id FROM departments WHERE department_name = 'Operational Team')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Grace Uwase' AND join_date = '2024-05-08'
);

INSERT INTO employees (full_names, address, qualifications, phone_number, join_date, department_id)
SELECT 'Olivier Mugisha', 'Kigali, Kanombe', 'Bachelor in Supply Chain Management', '+250 792 658 104', '2025-01-17',
       (SELECT id FROM departments WHERE department_name = 'Operational Team')
WHERE NOT EXISTS (
  SELECT 1 FROM employees WHERE full_names = 'Olivier Mugisha' AND join_date = '2025-01-17'
);

-- Sample payroll records (salaries in RWF) -----------------------------------
INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Jean Baptiste Uwimana'), 450000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Jean Baptiste Uwimana')
    AND p.pay_date = '2026-10-30' AND p.salary = 450000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Jean Baptiste Uwimana'), 465000.00, '2026-09-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Jean Baptiste Uwimana')
    AND p.pay_date = '2026-09-30' AND p.salary = 465000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Aline Mukamana'), 420000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Aline Mukamana')
    AND p.pay_date = '2026-10-30' AND p.salary = 420000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Divine Umubyeyi'), 395000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Divine Umubyeyi')
    AND p.pay_date = '2026-10-30' AND p.salary = 395000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Eric Niyonzima'), 780000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Eric Niyonzima')
    AND p.pay_date = '2026-10-30' AND p.salary = 780000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Claudine Ingabire'), 750000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Claudine Ingabire')
    AND p.pay_date = '2026-10-30' AND p.salary = 750000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Samuel Ndayisaba'), 720000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Samuel Ndayisaba')
    AND p.pay_date = '2026-10-30' AND p.salary = 720000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Patrick Habimana'), 380000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Patrick Habimana')
    AND p.pay_date = '2026-10-30' AND p.salary = 380000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Grace Uwase'), 390000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Grace Uwase')
    AND p.pay_date = '2026-10-30' AND p.salary = 390000.00
);

INSERT INTO payroll (employee_id, salary, pay_date)
SELECT (SELECT id FROM employees WHERE full_names = 'Olivier Mugisha'), 405000.00, '2026-10-30'
WHERE NOT EXISTS (
  SELECT 1 FROM payroll p
  WHERE p.employee_id = (SELECT id FROM employees WHERE full_names = 'Olivier Mugisha')
    AND p.pay_date = '2026-10-30' AND p.salary = 405000.00
);

-- ----------------------------------------------------------------------------
-- Quick verification (optional, shown in phpMyAdmin after import)
-- ----------------------------------------------------------------------------
SELECT 'Departments' AS table_name, COUNT(*) AS total FROM departments
UNION ALL
SELECT 'HR users', COUNT(*) FROM hr_users
UNION ALL
SELECT 'Employees', COUNT(*) FROM employees
UNION ALL
SELECT 'Payroll records', COUNT(*) FROM payroll;
