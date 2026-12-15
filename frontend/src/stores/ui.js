import { defineStore } from 'pinia'
import { reactive } from 'vue'

// Mensagens globais (v-snackbar no App.vue)
export const useUiStore = defineStore('ui', () => {
  const snackbar = reactive({ visivel: false, texto: '', cor: 'success' })

  function notificar(texto, cor = 'success') {
    snackbar.texto = texto
    snackbar.cor = cor
    snackbar.visivel = true
  }

  const sucesso = (texto) => notificar(texto, 'success')
  const erro = (texto) => notificar(texto, 'error')

  return { snackbar, notificar, sucesso, erro }
})
