<template>
  <v-container fluid>
    <div class="d-flex flex-wrap align-center mb-4 ga-2">
      <h1 class="text-h5">Eventos</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirCadastro">Novo evento</v-btn>
    </div>

    <!-- Filtros enviados para a API por query string -->
    <v-card class="mb-4">
      <v-card-text>
        <v-row dense>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="filtros.titulo"
              label="Buscar por título"
              prepend-inner-icon="mdi-magnify"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="filtros.categoriaId"
              :items="categorias"
              item-title="nome"
              item-value="id"
              label="Categoria"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="filtros.inscricoesAbertas"
              :items="opcoesInscricao"
              label="Inscrições"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" md="2" class="d-flex align-center">
            <v-btn variant="text" block prepend-icon="mdi-filter-remove" @click="limparFiltros">Limpar</v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card>
      <v-data-table
        :headers="cabecalhos"
        :items="eventos"
        :loading="carregando"
        loading-text="Carregando eventos..."
        no-data-text="Nenhum evento encontrado"
        items-per-page-text="Itens por página"
        :mobile="smAndDown"
      >
        <template #item.data_evento="{ item }">{{ formatarData(item.data_evento) }}</template>
        <template #item.preco="{ item }">
          {{ item.preco === 0 ? 'Gratuito' : formatarMoeda(item.preco) }}
        </template>
        <template #item.local="{ item }">{{ item.cidade ? `${item.cidade}/${item.uf}` : '—' }}</template>
        <template #item.inscricoes_abertas="{ item }">
          <v-chip :color="item.inscricoes_abertas ? 'success' : 'grey'" size="small" variant="flat">
            {{ item.inscricoes_abertas ? 'Abertas' : 'Encerradas' }}
          </v-chip>
        </template>
        <template #item.acoes="{ item }">
          <v-btn icon="mdi-pencil" size="small" variant="text" color="primary" title="Editar" @click="abrirEdicao(item)" />
          <v-btn icon="mdi-delete" size="small" variant="text" color="error" title="Excluir" @click="pedirExclusao(item)" />
        </template>
      </v-data-table>
    </v-card>

    <EventoForm
      v-model="formAberto"
      :evento="selecionado"
      :categorias="categorias"
      :carregando="salvando"
      @salvar="salvar"
    />

    <ConfirmDialog
      v-model="confirmAberto"
      :mensagem="`Excluir o evento &quot;${selecionado?.titulo}&quot;? Esta ação não pode ser desfeita.`"
      :carregando="excluindo"
      @confirmar="excluir"
    />
  </v-container>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { useDisplay } from 'vuetify'
import EventoForm from '@/components/EventoForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import eventosService from '@/services/eventos'
import categoriasService from '@/services/categorias'
import { useUiStore } from '@/stores/ui'
import { formatarData, formatarMoeda, mensagemErro } from '@/utils/formatadores'

const ui = useUiStore()
const { smAndDown } = useDisplay()

const eventos = ref([])
const categorias = ref([])
const carregando = ref(false)
const salvando = ref(false)
const excluindo = ref(false)
const formAberto = ref(false)
const confirmAberto = ref(false)
const selecionado = ref(null)

const filtros = reactive({ titulo: '', categoriaId: null, inscricoesAbertas: null })
const opcoesInscricao = [
  { title: 'Abertas', value: 'true' },
  { title: 'Encerradas', value: 'false' }
]

const cabecalhos = [
  { title: 'Título', key: 'titulo' },
  { title: 'Categoria', key: 'categoria_nome' },
  { title: 'Data', key: 'data_evento' },
  { title: 'Preço', key: 'preco', align: 'end' },
  { title: 'Capacidade', key: 'capacidade', align: 'end' },
  { title: 'Local', key: 'local', sortable: false },
  { title: 'Inscrições', key: 'inscricoes_abertas' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
]

async function carregarEventos() {
  carregando.value = true
  try {
    // Envia só os filtros preenchidos: GET /eventos?titulo=...&categoriaId=...&inscricoesAbertas=...
    const params = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v !== null && v !== ''))
    eventos.value = await eventosService.listar(params)
  } catch (err) {
    if (err.response?.status !== 401) ui.erro(mensagemErro(err, 'Erro ao carregar eventos'))
  } finally {
    carregando.value = false
  }
}

async function carregarCategorias() {
  try {
    categorias.value = await categoriasService.listar()
  } catch (err) {
    if (err.response?.status !== 401) ui.erro(mensagemErro(err, 'Erro ao carregar categorias'))
  }
}

// Refaz a busca quando um filtro muda (com atraso para não chamar a API a cada tecla)
let timer
watch(filtros, () => {
  clearTimeout(timer)
  timer = setTimeout(carregarEventos, 400)
})

function limparFiltros() {
  Object.assign(filtros, { titulo: '', categoriaId: null, inscricoesAbertas: null })
}

function abrirCadastro() {
  selecionado.value = null
  formAberto.value = true
}

function abrirEdicao(item) {
  selecionado.value = { ...item }
  formAberto.value = true
}

function pedirExclusao(item) {
  selecionado.value = item
  confirmAberto.value = true
}

async function salvar(dados) {
  salvando.value = true
  try {
    if (selecionado.value?.id) {
      await eventosService.atualizar(selecionado.value.id, dados)
      ui.sucesso('Evento atualizado com sucesso')
    } else {
      await eventosService.criar(dados)
      ui.sucesso('Evento cadastrado com sucesso')
    }
    formAberto.value = false
    await carregarEventos()
  } catch (err) {
    ui.erro(mensagemErro(err, 'Erro ao salvar evento'))
  } finally {
    salvando.value = false
  }
}

async function excluir() {
  excluindo.value = true
  try {
    await eventosService.excluir(selecionado.value.id)
    ui.sucesso('Evento excluído')
    confirmAberto.value = false
    await carregarEventos()
  } catch (err) {
    ui.erro(mensagemErro(err, 'Erro ao excluir evento'))
  } finally {
    excluindo.value = false
  }
}

onMounted(() => {
  carregarCategorias()
  carregarEventos()
})
</script>
