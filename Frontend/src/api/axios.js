import axios from 'axios'

// All backend requests go through this single instance.
// VITE_API_URL can be set in Frontend/.env; the default works with local XAMPP.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // send the HTTP-only session cookie
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Keep backend error messages readable in the existing Toast component.
    error.message = error.response?.data?.message || error.message || 'Something went wrong.'
    return Promise.reject(error)
  }
)

export default api
