<script setup>
import { onMounted, ref } from 'vue'
import Button from './Button.vue'
import IconLocations from './icons/IconLocations.vue'
import Input from './Input.vue'

const emit = defineEmits({
  selectCity(payload) {
    return payload
  },
})

const color = ref('white')
const size = ref(16)
const isEdited = ref(false)
const city = ref('Minsk')

onMounted(() => {
  emit('selectCity', city.value)
})

function select() {
  emit('selectCity', city.value)
  isEdited.value = false
}

function showInput() {
  isEdited.value = true
}
function closeInput() {
  isEdited.value = false
}
</script>

<template>
  <Button @click="showInput" v-if="!isEdited">
    <IconLocations :size="size" :color="color" />
    Сменить город
  </Button>

  <template v-else>
    <div class="edited">
      <Input
        placeholder="Введите город"
        v-model="city"
        @keyup.enter="select"
        @keyup.esc="closeInput"
        v-focus
      />
      <Button @click="select"> Сохранить </Button>
    </div>
  </template>
</template>

<style scoped>
.edited {
  display: flex;
  gap: 5px;
}
</style>
