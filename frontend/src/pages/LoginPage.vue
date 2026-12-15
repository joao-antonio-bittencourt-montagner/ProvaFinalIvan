<template>
  <v-container class="fill-height d-flex align-center justify-center" fluid>
    <v-card width="100%" max-width="420" elevation="6" class="pa-2">
      <v-card-item class="text-center">
        <v-icon icon="mdi-calendar-star" size="48" color="primary" />
        <v-card-title class="text-h5 mt-2">Agenda de Eventos</v-card-title>
        <v-card-subtitle>{{ modoCadastro ? 'Crie sua conta' : 'Entre para continuar' }}</v-card-subtitle>
      </v-card-item>

      <v-form ref="formRef" @submit.prevent="enviar">
        <v-card-text>
          <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4">{{ erro }}</v-alert>

          <v-text-field
            v-if="modoCadastro"
            v-model="nome"
            label="Nome"
            prepend-inner-icon="mdi-account"
            :rules="[(v) => (v?.trim().length ?? 0) >= 2 || 'Informe seu nome (mínimo 2 caracteres)']"
          />
          <v-text-field
            v-model="email"
            label="E-mail"
            type="email"
            prepend-inner-icon="mdi-email"
            autocomplete="username"
            :rules="regras.email"
          />
          <v-text-field
            v-model="senha"
            label="Senha"
            :type="mostrarSenha ? 'text' : 'password'"
            prepend-inner-icon="mdi-lock"
            :append-inner-icon="mostrarSenha ? 'mdi-eye-off' : 'mdi-eye'"
            autocomplete="current-password"
            :rules="regras.senha"
            @click:append-inner="mostrarSenha = !mostrarSenha"
          />
        </v-card-text>

        <v-card-actions class="flex-column px-4">
          <v-btn type="submit" color="primary" variant="flat" size="large" block :loading="carregando">
            {{ modoCadastro ? 'Cadastrar' : 'Entrar' }}
          </v-btn>
          <v-btn variant="text" class="mt-2" @click="alternarModo">
            {{ modoCadastro ? 'Já tenho conta' : 'Criar uma conta' }}
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { mensagemErro } from '@/utils/formatadores'

const auth = useAuthStore()
const ui = useUiStore()
const route = useRoute()
const router = useRouter()

const formRef = ref(null)
const modoCadastro = ref(false)
const nome = ref('')
const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const carregando = ref(false)
const erro = ref('')

const regras = {
  email: [
    (v) => !!v || 'O e-mail é obrigatório',
    (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'E-mail inválido'
  ],
  senha: [
    (v) => !!v || 'A senha é obrigatória',
    (v) => (v?.length ?? 0) >= 6 || 'A senha deve ter pelo menos 6 caracteres'
  ]
}

function alternarModo() {
  modoCadastro.value = !modoCadastro.value
  erro.value = ''
  formRef.value?.resetValidation()
}

async function enviar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  carregando.value = true
  erro.value = ''
  try {
    if (modoCadastro.value) {
      await auth.registrar(nome.value.trim(), email.value.trim(), senha.value)
      ui.sucesso('Conta criada! Entrando...')
    }
    await auth.login(email.value.trim(), senha.value)
    ui.sucesso(`Bem-vindo(a), ${auth.usuario.nome}!`)
    const destino = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(destino)
  } catch (err) {
    erro.value = mensagemErro(err, 'Não foi possível entrar')
  } finally {
    carregando.value = false
  }
}
</script>
