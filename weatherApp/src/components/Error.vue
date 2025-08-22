<script setup>
const props = defineProps({
  error: String,
})
</script>

<template>
  <div class="error">{{ props.error }}</div>
</template>
<style scoped>
.error {
  color: var(--color-primary);
  font-size: 15px;
  position: relative;
  top: -20px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 1rem;
  padding: 10px;
  background-color: var(--color-bg-main);
  border-radius: 5px;
  border: 1px solid var(--color-bg-main);
}
</style>
