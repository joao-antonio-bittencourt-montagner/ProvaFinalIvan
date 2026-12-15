<template>
  <v-container>
    <h1 class="text-h5 mb-1">{{ saudacao }}, {{ auth.usuario?.nome }}!</h1>
    <p class="text-medium-emphasis mb-6">Resumo da sua agenda de eventos.</p>

    <v-row>
      <v-col v-for="card in cards" :key="card.titulo" cols="12" sm="4">
        <v-card :to="card.to" :color="card.cor" variant="tonal">
          <v-card-text class="d-flex align-center">
            <v-icon :icon="card.icone" size="40" class="mr-4" />
            <div>
              <div class="text-h4 font-weight-bold">
                <v-progress-circular v-if="carregando" indeterminate size="24" />
                <span v-else>{{ card.valor }}</span>
              </div>
              <div>{{ card.titulo }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6">
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-calendar-clock" color="primary" class="mr-2" />
        Próximos eventos
      </v-card-title>
      <v-list v-if="proximos.length">
        <v-list-item
          v-for="e in proximos"
          :key="e.id"
          :title="e.titulo"
          :subtitle="`${formatarData(e.data_evento)} · ${e.categoria_nome}${e.cidade ? ' · ' + e.cidade + '/' + e.uf : ''}`"
          prepend-icon="mdi-calendar"
        />
      </v-list>
      <v-card-text v-else-if="!carregando" class="text-medium-emphasis">Nenhum evento futuro.</v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import eventosService from '@/services/eventos'
import categoriasService from '@/services/categorias'
import { formatarData, mensagemErro } from '@/utils/formatadores'

const auth = useAuthStore()
const ui = useUiStore()
const eventos = ref([])
const categorias = ref([])
const carregando = ref(true)

// Saudação de acordo com o horário atual
const saudacao = computed(() => {
  const hora = new Date().getHours()
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
})

const hoje = new Date().toISOString().slice(0, 10)
const proximos = computed(() => eventos.value.filter((e) => e.data_evento >= hoje).slice(0, 5))

const cards = computed(() => [
  { titulo: 'Eventos', valor: eventos.value.length, icone: 'mdi-calendar-star', cor: 'primary', to: '/eventos' },
  {
    titulo: 'Com inscrições abertas',
    valor: eventos.value.filter((e) => e.inscricoes_abertas).length,
    icone: 'mdi-ticket',
    cor: 'secondary',
    to: '/eventos'
  },
  { titulo: 'Categorias', valor: categorias.value.length, icone: 'mdi-shape', cor: 'deep-orange', to: '/categorias' }
])

onMounted(async () => {
  try {
    const [ev, cat] = await Promise.all([eventosService.listar(), categoriasService.listar()])
    eventos.value = ev
    categorias.value = cat
  } catch (err) {
    if (err.response?.status !== 401) ui.erro(mensagemErro(err, 'Erro ao carregar o resumo'))
  } finally {
    carregando.value = false
  }
})
</script>