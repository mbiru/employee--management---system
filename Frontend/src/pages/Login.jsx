import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Toast from '../components/Toast'

export default function Login() {
  const { session, ready, loginUser, showToast } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullNames: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-brown-light">
        Loading...
      </div>
    )
  }

  if (session) {
    return <Navigate to="/dashboard" replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const next = {}
    if (!form.fullNames.trim()) next.fullNames = 'Full names are required.'
    if (!form.password) next.password = 'Password is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    const result = await loginUser({
      fullNames: form.fullNames.trim(),
      password: form.password,
    })

    if (!result.ok) {
      showToast(result.error, 'error')
      return
    }

    navigate('/dashboard')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-beige-dark bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">EMS</p>
          <h1 className="mt-1 text-2xl font-semibold text-charcoal">HR Login</h1>
          <p className="mt-2 text-sm text-brown-light">
            Sign in with your full names and password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor="fullNames">
              Full Names
            </label>
            <input
              id="fullNames"
              name="fullNames"
              type="text"
              value={form.fullNames}
              onChange={handleChange}
              className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
            />
            {errors.fullNames && <p className="mt-1 text-xs text-red-600">{errors.fullNames}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-beige-dark bg-cream px-3 py-2.5 pr-10 text-sm outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-light"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-terracotta py-2.5 text-sm font-semibold text-white hover:bg-terracotta-dark"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-brown-light">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-terracotta hover:underline">
            Register
          </Link>
        </p>
      </div>
      <Toast />
    </div>
  )
}
