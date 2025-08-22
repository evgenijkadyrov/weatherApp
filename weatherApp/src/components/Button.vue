<script setup></script>

<template>
  <button class="button">
    <slot></slot>
  </button>
</template>

<style scoped>
.button {
  display: flex;
  align-items: center;
  background: var(--gradient);
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  color: var(--color-primary);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  gap: 9px;
  transition: all 0.3s ease;
  &:hover {
    background: var(--gradient-inverted);
  }
}
</style>
