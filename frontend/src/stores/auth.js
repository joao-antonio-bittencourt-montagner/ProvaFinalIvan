import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import { tokenExpirado } from '@/utils/formatadores'

const CHAVE_TOKEN = 'agenda_token'
const CHAVE_USUARIO = 'agenda_usuario'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null)
  const usuario = ref(null)

  const autenticado = computed(() => !!token.value && !tokenExpirado(token.value))

  // Restaura a sessão após F5
  function init() {
    const salvo = localStorage.getItem(CHAVE_TOKEN)
    if (salvo && !tokenExpirado(salvo)) {
      token.value = salvo
      try {
        usuario.value = JSON.parse(localStorage.getItem(CHAVE_USUARIO))
      } catch {
        usuario.value = null
      }
    } else {
      logout()
    }
  }

  async function login(email, senha) {
    const { data } = await api.post('/login', { email, senha })
    token.value = data.token
    usuario.value = data.usuario
    localStorage.setItem(CHAVE_TOKEN, data.token)
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(data.usuario))
  }

  async function registrar(nome, email, senha) {
    await api.post('/registro', { nome, email, senha })
  }

  function logout() {
    token.value = null
    usuario.value = null
    localStorage.removeItem(CHAVE_TOKEN)
    localStorage.removeItem(CHAVE_USUARIO)
  }

  return { token, usuario, autenticado, init, login, registrar, logout }
})
