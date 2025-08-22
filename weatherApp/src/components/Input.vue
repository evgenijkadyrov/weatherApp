<script setup>
const model = defineModel({ type: String, required: true })

const emit = defineEmits({
  escape() {
    return true
  },
})

function handleKeydown(event) {
  if (event.key === 'Escape') {
    emit('escape')
  }
}
</script>
<template>
  <input class="input" v-model="model" @keydown="handleKeydown" />
</template>

<style scoped>
.input {
  width: 160px;
  color: white;
  background: var(--color-text-placeholder);
  box-shadow: none;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
}
</style>
