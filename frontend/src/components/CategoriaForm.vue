<template>
  <v-dialog :model-value="modelValue" max-width="500" persistent @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>{{ categoria?.id ? 'Editar categoria' : 'Nova categoria' }}</v-card-title>
      <v-form ref="formRef" @submit.prevent="salvar">
        <v-card-text>
          <v-text-field v-model="form.nome" label="Nome *" :rules="regras.nome" counter="80" />
          <v-textarea v-model="form.descricao" label="Descrição" rows="3" counter="255" :rules="regras.descricao" />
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

const props = defineProps({
  modelValue: Boolean,
  categoria: { type: Object, default: null },
  carregando: Boolean
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const formRef = ref(null)
const form = reactive({ nome: '', descricao: '' })

const regras = {
  nome: [
    (v) => !!v?.trim() || 'O nome é obrigatório',
    (v) => (v?.trim().length ?? 0) >= 2 || 'Mínimo de 2 caracteres',
    (v) => (v?.length ?? 0) <= 80 || 'Máximo de 80 caracteres'
  ],
  descricao: [(v) => !v || v.length <= 255 || 'Máximo de 255 caracteres']
}

// Ao abrir o diálogo, carrega o registro (edição) ou limpa (cadastro)
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    form.nome = props.categoria?.nome ?? ''
    form.descricao = props.categoria?.descricao ?? ''
    formRef.value?.resetValidation()
  }
)

async function salvar() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  emit('salvar', { nome: form.nome.trim(), descricao: form.descricao?.trim() || null })
}
</script>
