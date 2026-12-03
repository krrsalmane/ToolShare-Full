import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('toolshare-token') || sessionStorage.getItem('toolshare-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('toolshare-token')
      localStorage.removeItem('toolshare-user')
      sessionStorage.removeItem('toolshare-token')
      sessionStorage.removeItem('toolshare-user')
      window.dispatchEvent(new Event('toolshare:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api

export function getErrorMessage(error) {
  const response = error.response?.data
  const details = response?.details || response?.errors
  if (Array.isArray(details) && details.length) {
    return `${response.message || 'Données invalides'} : ${details.join(', ')}`
  }
  return response?.message || error.message || 'Une erreur est survenue.'
}
