<template>
  <v-dialog :model-value="modelValue" max-width="420" @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-alert" color="error" class="mr-2" />{{ titulo }}
      </v-card-title>
      <v-card-text>{{ mensagem }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" :disabled="carregando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="error" variant="flat" :loading="carregando" @click="emit('confirmar')">Excluir</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: Boolean,
  titulo: { type: String, default: 'Confirmar exclusão' },
  mensagem: { type: String, default: 'Tem certeza? Esta ação não pode ser desfeita.' },
  carregando: Boolean
})
const emit = defineEmits(['update:modelValue', 'confirmar'])
</script>
