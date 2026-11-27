import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false) // has /api/auth/me finished?
  const [session, setSession] = useState(null)
  const [employees, setEmployees] = useState([])
  const [payroll, setPayroll] = useState([])
  const [departments, setDepartments] = useState([])
  const [departmentEmployees, setDepartmentEmployees] = useState({})
  const [stats, setStats] = useState(null)
  const [toast, setToast] = useState(null)

  // ---------------------------------------------------------------------------
  // Session: the browser stores only the HTTP-only cookie set by the backend.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let active = true
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (active) setSession(data.user)
      })
      .catch(() => {
        if (active) setSession(null)
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  // ---------------------------------------------------------------------------
  // Shared data: one fetch keeps employees, payroll, departments and dashboard
  // statistics in sync across every page.
  // ---------------------------------------------------------------------------
  const refreshData = useCallback(async () => {
    const [employeeRes, payrollRes, departmentRes, statsRes] = await Promise.all([
      api.get('/employees'),
      api.get('/payroll'),
      api.get('/departments'),
      api.get('/dashboard/stats'),
    ])
    setEmployees(employeeRes.data)
    setPayroll(payrollRes.data)
    setDepartments(departmentRes.data)
    setStats(statsRes.data)
  }, [])

  useEffect(() => {
    if (!ready || !session) {
      setEmployees([])
      setPayroll([])
      setDepartments([])
      setStats(null)
      setDepartmentEmployees({})
      return
    }

    let active = true
    refreshData().catch((error) => {
      if (active) setToast({ message: error.message, type: 'error' })
    })
    return () => {
      active = false
    }
  }, [ready, session, refreshData])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  function showToast(message, type = 'success') {
    setToast({ message, type })
  }

  // ---------------------------------------------------------------------------
  // Authentication
  // ---------------------------------------------------------------------------
  async function registerUser({ fullNames, email, password, confirmPassword }) {
    try {
      const { data } = await api.post('/auth/register', {
        fullNames,
        email,
        password,
        confirmPassword,
      })
      showToast(data.message || 'Registration successful. Please log in.')
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  }

  async function loginUser({ fullNames, password }) {
    try {
      const { data } = await api.post('/auth/login', { fullNames, password })
      setSession(data.user)
      showToast(`Welcome back, ${data.user.fullNames}!`)
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  }

  async function logoutUser() {
    try {
      await api.post('/auth/logout')
      showToast('You have been logged out.')
    } catch (error) {
      showToast(error.message, 'error')
    } finally {
      setSession(null)
    }
  }

  // ---------------------------------------------------------------------------
  // Employees
  // ---------------------------------------------------------------------------
  function departmentIdFor(name) {
    return departments.find((department) => department.name === name)?.id
  }

  async function addEmployee(data) {
    try {
      const { data: response } = await api.post('/employees', {
        ...data,
        departmentId: departmentIdFor(data.department),
      })
      await refreshData()
      showToast(response.message || 'Employee added successfully.')
      return { ok: true, employee: response.employee }
    } catch (error) {
      showToast(error.message, 'error')
      return { ok: false, error: error.message }
    }
  }

  async function updateEmployee(id, data) {
    try {
      const { data: response } = await api.put(`/employees/${id}`, {
        ...data,
        departmentId: departmentIdFor(data.department),
      })
      await refreshData()
      showToast(response.message || 'Employee updated successfully.')
      return { ok: true, employee: response.employee }
    } catch (error) {
      showToast(error.message, 'error')
      return { ok: false, error: error.message }
    }
  }

  async function deleteEmployee(id) {
    try {
      const { data: response } = await api.delete(`/employees/${id}`)
      await refreshData()
      showToast(response.message || 'Employee deleted successfully.')
      return { ok: true, data: response }
    } catch (error) {
      showToast(error.message, 'error')
      return { ok: false, error: error.message }
    }
  }

  // ---------------------------------------------------------------------------
  // Payroll
  // ---------------------------------------------------------------------------
  async function addPayroll(data) {
    try {
      const { data: response } = await api.post('/payroll', data)
      await refreshData()
      showToast(response.message || 'Payroll record added successfully.')
      return { ok: true, payroll: response.payroll }
    } catch (error) {
      showToast(error.message, 'error')
      return { ok: false, error: error.message }
    }
  }

  async function updatePayroll(id, data) {
    try {
      const { data: response } = await api.put(`/payroll/${id}`, data)
      await refreshData()
      showToast(response.message || 'Payroll record updated successfully.')
      return { ok: true, payroll: response.payroll }
    } catch (error) {
      showToast(error.message, 'error')
      return { ok: false, error: error.message }
    }
  }

  async function deletePayroll(id) {
    try {
      const { data: response } = await api.delete(`/payroll/${id}`)
      await refreshData()
      showToast(response.message || 'Payroll record deleted successfully.')
      return { ok: true, data: response }
    } catch (error) {
      showToast(error.message, 'error')
      return { ok: false, error: error.message }
    }
  }

  // ---------------------------------------------------------------------------
  // Read helpers used by the existing pages and forms
  // ---------------------------------------------------------------------------
  function getEmployeeById(id) {
    return employees.find((employee) => employee.id === id)
  }

  function getEmployeesByDepartment(department) {
    return employees.filter((employee) => employee.department === department)
  }

  // Payroll records arrive from the backend already joined with employee and
  // department names, so no client-side enrichment is needed anymore.
  function getEnrichedPayroll() {
    return payroll
  }

  async function loadDepartmentEmployees(id) {
    try {
      const { data } = await api.get(`/departments/${id}/employees`)
      setDepartmentEmployees((previous) => ({ ...previous, [id]: data }))
      return data
    } catch (error) {
      showToast(error.message, 'error')
      return []
    }
  }

  const value = {
    ready,
    session,
    departments,
    departmentEmployees,
    employees,
    payroll,
    stats,
    toast,
    showToast,
    setToast,
    registerUser,
    loginUser,
    logoutUser,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addPayroll,
    updatePayroll,
    deletePayroll,
    getEmployeeById,
    getEmployeesByDepartment,
    getEnrichedPayroll,
    loadDepartmentEmployees,
    refreshData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
