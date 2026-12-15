import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import { useAuthStore } from './stores/auth'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)

// Restaura a sessão (token do localStorage) ANTES de o router decidir a primeira rota
useAuthStore().init()

app.use(router)
app.use(vuetify)
app.mount('#app')
