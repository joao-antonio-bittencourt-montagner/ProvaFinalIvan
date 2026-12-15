<template>
  <v-container fluid>
    <div class="d-flex flex-wrap align-center mb-4 ga-2">
      <h1 class="text-h5">Categorias</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirCadastro">Nova categoria</v-btn>
    </div>

    <v-card>
      <v-card-text>
        <v-text-field
          v-model="busca"
          label="Buscar por nome"
          prepend-inner-icon="mdi-magnify"
          clearable
          hide-details
        />
      </v-card-text>
      <v-data-table
        :headers="cabecalhos"
        :items="categorias"
        :loading="carregando"
        loading-text="Carregando categorias..."
        no-data-text="Nenhuma categoria encontrada"
        items-per-page-text="Itens por página"
        :mobile="smAndDown"
      >
        <template #item.descricao="{ item }">{{ item.descricao || '—' }}</template>
        <template #item.acoes="{ item }">
          <v-btn icon="mdi-pencil" size="small" variant="text" color="primary" title="Editar" @click="abrirEdicao(item)" />
          <v-btn icon="mdi-delete" size="small" variant="text" color="error" title="Excluir" @click="pedirExclusao(item)" />
        </template>
      </v-data-table>
    </v-card>

    <CategoriaForm v-model="formAberto" :categoria="selecionada" :carregando="salvando" @salvar="salvar" />

    <ConfirmDialog
      v-model="confirmAberto"
      :mensagem="`Excluir a categoria &quot;${selecionada?.nome}&quot;? Categorias com eventos não podem ser excluídas.`"
      :carregando="excluindo"
      @confirmar="excluir"
    />
  </v-container>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useDisplay } from 'vuetify'
import CategoriaForm from '@/components/CategoriaForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import categoriasService from '@/services/categorias'
import { useUiStore } from '@/stores/ui'
import { mensagemErro } from '@/utils/formatadores'

const ui = useUiStore()
const { smAndDown } = useDisplay()

const categorias = ref([])
const busca = ref('')
const carregando = ref(false)
const salvando = ref(false)
const excluindo = ref(false)
const formAberto = ref(false)
const confirmAberto = ref(false)
const selecionada = ref(null)

const cabecalhos = [
  { title: 'Nome', key: 'nome' },
  { title: 'Descrição', key: 'descricao' },
  { title: 'Eventos', key: 'total_eventos', align: 'end' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
]

async function carregar() {
  carregando.value = true
  try {
    categorias.value = await categoriasService.listar(busca.value ? { nome: busca.value } : {})
  } catch (err) {
    if (err.response?.status !== 401) ui.erro(mensagemErro(err, 'Erro ao carregar categorias'))
  } finally {
    carregando.value = false
  }
}

let timer
watch(busca, () => {
  clearTimeout(timer)
  timer = setTimeout(carregar, 400)
})

function abrirCadastro() {
  selecionada.value = null
  formAberto.value = true
}

function abrirEdicao(item) {
  selecionada.value = { ...item }
  formAberto.value = true
}

function pedirExclusao(item) {
  selecionada.value = item
  confirmAberto.value = true
}

async function salvar(dados) {
  salvando.value = true
  try {
    if (selecionada.value?.id) {
      await categoriasService.atualizar(selecionada.value.id, dados)
      ui.sucesso('Categoria atualizada com sucesso')
    } else {
      await categoriasService.criar(dados)
      ui.sucesso('Categoria cadastrada com sucesso')
    }
    formAberto.value = false
    await carregar()
  } catch (err) {
    ui.erro(mensagemErro(err, 'Erro ao salvar categoria'))
  } finally {
    salvando.value = false
  }
}

async function excluir() {
  excluindo.value = true
  try {
    await categoriasService.excluir(selecionada.value.id)
    ui.sucesso('Categoria excluída')
    confirmAberto.value = false
    await carregar()
  } catch (err) {
    ui.erro(mensagemErro(err, 'Erro ao excluir categoria'))
  } finally {
    excluindo.value = false
  }
}

onMounted(carregar)
</script>
