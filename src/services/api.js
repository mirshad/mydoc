import axios from 'axios'
import { clearSession, getToken, isAuthenticated } from './auth'

// Empty string = same-origin local API served by the Node app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let handlingUnauthorized = false

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const wasAuthenticated = isAuthenticated()
      clearSession()

      if (wasAuthenticated && !handlingUnauthorized) {
        handlingUnauthorized = true
        window.alert('Session Expired! Please login again.')
        try {
          const { default: router } = await import('../router')
          if (router.currentRoute.value.name !== 'login') {
            await router.replace({ name: 'login' })
          }
        } catch (redirectError) {
          window.location.assign('/')
          console.error(redirectError)
        } finally {
          handlingUnauthorized = false
        }
      }
    }

    return Promise.reject(error)
  }
)

export default api
