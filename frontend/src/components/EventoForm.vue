<template>
  <v-dialog
    :model-value="modelValue"
    max-width="760"
    persistent
    :fullscreen="xs"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>{{ evento?.id ? 'Editar evento' : 'Novo evento' }}</v-card-title>
      <v-form ref="formRef" @submit.prevent="salvar">
        <v-card-text>
          <v-row dense>
            <v-col cols="12" md="8">
              <v-text-field v-model="form.titulo" label="Título *" :rules="regras.titulo" counter="120" />
            </v-col>
            <v-col cols="12" md="4">
              <v-select
                v-model="form.categoria_id"
                :items="categorias"
                item-title="nome"
                item-value="id"
                label="Categoria *"
                :rules="regras.categoria"
                no-data-text="Nenhuma categoria cadastrada"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field v-model="form.data_evento" type="date" label="Data *" :rules="regras.data" />
            </v-col>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.preco"
                type="number"
                label="Preço (R$) *"
                prefix="R$"
                min="0"
                step="0.01"
                :rules="regras.preco"
              />
            </v-col>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.capacidade"
                type="number"
                label="Capacidade *"
                min="1"
                :rules="regras.capacidade"
              />
            </v-col>

            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="form.cep"
                label="CEP"
                hint="Digite o CEP para preencher cidade e UF (ViaCEP)"
                persistent-hint
                maxlength="9"
                :rules="regras.cep"
                :loading="buscandoCep"
                :error-messages="erroCep"
                append-inner-icon="mdi-magnify"
                @click:append-inner="consultarCep"
                @blur="consultarCep"
              />
            </v-col>
            <v-col cols="8" md="5">
              <v-text-field v-model="form.cidade" label="Cidade" :rules="regras.cidade" />
            </v-col>
            <v-col cols="4" md="3">
              <v-text-field v-model="form.uf" label="UF" maxlength="2" :rules="regras.uf" />
            </v-col>

            <v-col cols="12">
              <v-textarea v-model="form.descricao" label="Descrição" rows="3" auto-grow />
            </v-col>
            <v-col cols="12">
              <v-switch
                v-model="form.inscricoes_abertas"
                color="primary"
                :label="form.inscricoes_abertas ? 'Inscrições abertas' : 'Inscrições encerradas'"
                hide-details
              />
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" :disabled="carregando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
          <v-btn type="submit" color="primary" variant="flat" :loading="carregando">Salvar</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { buscarCep } from '@/services/viacep'
import { formatarCep } from '@/utils/formatadores'

const props = defineProps({
  modelValue: Boolean,
  evento: { type: Object, default: null },
  categorias: { type: Array, default: () => [] },
  carregando: Boolean
})
const emit = defineEmits(['update:modelValue', 'salvar'])
const { xs } = useDisplay()

const formRef = ref(null)
const buscandoCep = ref(false)
const erroCep = ref('')
let ultimoCepConsultado = ''

const vazio = () => ({
  titulo: '',
  descricao: '',
  data_evento: '',
  preco: 0,
  capacidade: null,
  inscricoes_abertas: true,
  cep: '',
  cidade: '',
  uf: '',
  categoria_id: null
})
const form = reactive(vazio())

const regras = {
  titulo: [
    (v) => !!v?.trim() || 'O título é obrigatório',
    (v) => (v?.trim().length ?? 0) >= 3 || 'Mínimo de 3 caracteres',
    (v) => (v?.length ?? 0) <= 120 || 'Máximo de 120 caracteres'
  ],
  categoria: [(v) => !!v || 'Selecione uma categoria'],
  data: [(v) => !!v || 'A data é obrigatória'],
  preco: [
    (v) => (v !== '' && v !== null) || 'O preço é obrigatório (use 0 para gratuito)',
    (v) => Number(v) >= 0 || 'O preço não pode ser negativo'
  ],
  capacidade: [
    (v) => !!v || 'A capacidade é obrigatória',
    (v) => (Number.isInteger(Number(v)) && Number(v) > 0) || 'Informe um número inteiro maior que zero'
  ],
  cep: [(v) => !v || /^\d{5}-?\d{3}$/.test(v) || 'CEP inválido (ex.: 78550-000)'],
  cidade: [(v) => !v || v.length <= 100 || 'Máximo de 100 caracteres'],
  uf: [(v) => !v || /^[A-Za-z]{2}$/.test(v) || 'UF deve ter 2 letras']
}

// Ao abrir: preenche com o evento (edição) ou limpa (cadastro)
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    Object.assign(form, vazio(), props.evento ? { ...props.evento, cep: formatarCep(props.evento.cep) } : {})
    erroCep.value = ''
    ultimoCepConsultado = (form.cep || '').replace(/\D/g, '')
    formRef.value?.resetValidation()
  }
)

async function consultarCep() {
  const digitos = (form.cep || '').replace(/\D/g, '')
  erroCep.value = ''
  if (digitos.length !== 8 || digitos === ultimoCepConsultado) return

  buscandoCep.value = true
  try {
    const endereco = await buscarCep(digitos)
    form.cidade = endereco.cidade
    form.uf = endereco.uf
    form.cep = formatarCep(digitos)
    ultimoCepConsultado = digitos
  } catch (err) {
    erroCep.value = err.message === 'Failed to fetch' ? 'Não foi possível consultar o ViaCEP' : err.message
  } finally {
    buscandoCep.value = false
  }
}

async function salvar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  emit('salvar', {
    titulo: form.titulo.trim(),
    descricao: form.descricao?.trim() || null,
    data_evento: form.data_evento,
    preco: Number(form.preco),
    capacidade: Number(form.capacidade),
    inscricoes_abertas: form.inscricoes_abertas,
    cep: form.cep ? form.cep.replace(/\D/g, '') : null,
    cidade: form.cidade?.trim() || null,
    uf: form.uf ? form.uf.toUpperCase() : null,
    categoria_id: form.categoria_id
  })
}
</script>
