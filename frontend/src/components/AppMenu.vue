<template>
  <v-navigation-drawer
    :model-value="modelValue"
    :temporary="!mdAndUp"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-list-item
      v-if="usuario"
      prepend-icon="mdi-account"
      :title="usuario.nome"
      :subtitle="usuario.email"
      class="py-4"
    />
    <v-divider />
    <v-list nav density="comfortable">
      <v-list-item
        v-for="item in itens"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icone"
        :title="item.titulo"
        exact
        @click="!mdAndUp && emit('update:modelValue', false)"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<script setup>
import { useDisplay } from 'vuetify'

defineProps({
  modelValue: { type: Boolean, default: true },
  usuario: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue'])
const { mdAndUp } = useDisplay()

const itens = [
  { titulo: 'Início', icone: 'mdi-home', to: '/' },
  { titulo: 'Eventos', icone: 'mdi-calendar-star', to: '/eventos' },
  { titulo: 'Categorias', icone: 'mdi-shape', to: '/categorias' }
]
</script>
