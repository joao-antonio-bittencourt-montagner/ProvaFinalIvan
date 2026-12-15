import axios from 'axios'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000
})

// Envia "Authorization: Bearer <token>" em toda requisição
api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

// 401/403 em rota protegida => encerra a sessão e volta ao login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const ehLogin = error.config?.url?.includes('/login')
    if ((status === 401 || status === 403) && !ehLogin) {
      useAuthStore().logout()
      useUiStore().erro('Sessão expirada ou inválida. Faça login novamente.')
      router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
    }
    return Promise.reject(error)
  }
)

export default api
