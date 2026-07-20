/**
 * Axios instance pre-configured with the backend base URL.
 * All service modules import from here — never call axios directly in components.
 */
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 120_000, // 2 min for AI calls
})

// Global response error normaliser
api.interceptors.response.use(
  res => res,
  err => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'An unexpected error occurred.'
    return Promise.reject(new Error(message))
  }
)

export default api
