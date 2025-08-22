<script setup>
const { title, value } = defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: String,
  },
})
</script>

<template>
  <div class="stat">
    <div class="stat__title">{{ title }}</div>
    <div>{{ value }}</div>
  </div>
</template>

<style scoped>
.stat {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
}
.stat__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-primary);
}
</style>
