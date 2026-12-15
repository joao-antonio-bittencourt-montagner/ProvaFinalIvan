<template>
  <v-app>
    <template v-if="!route.meta.publica">
      <v-app-bar color="primary" density="comfortable">
        <v-app-bar-nav-icon @click="menuAberto = !menuAberto" />
        <v-app-bar-title>Agenda de Eventos</v-app-bar-title>
        <template #append>
          <span class="mr-3 d-none d-sm-inline">
            <v-icon icon="mdi-account-circle" class="mr-1" />{{ auth.usuario?.nome }}
          </span>
          <v-btn variant="tonal" prepend-icon="mdi-logout" @click="sair">Sair</v-btn>
        </template>
      </v-app-bar>

      <AppMenu v-model="menuAberto" :usuario="auth.usuario" />
    </template>

    <v-main>
      <router-view />
    </v-main>

    <v-snackbar v-model="ui.snackbar.visivel" :color="ui.snackbar.cor" timeout="3500" location="top right">
      {{ ui.snackbar.texto }}
      <template #actions>
        <v-btn variant="text" icon="mdi-close" @click="ui.snackbar.visivel = false" />
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import AppMenu from '@/components/AppMenu.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()
const { mdAndUp } = useDisplay()

// No celular o menu começa fechado
const menuAberto = ref(mdAndUp.value)

function sair() {
  auth.logout()
  ui.sucesso('Você saiu do sistema')
  router.push({ name: 'login' })
}
</script>
