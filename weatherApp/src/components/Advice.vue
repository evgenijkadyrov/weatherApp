<script setup>
import { onMounted, ref, watch } from 'vue'

const { advice } = defineProps({ advice: Object })
const showPopup = ref(false)

onMounted(() => {
  console.log('Advice component mounted, advice:', advice)
})

// Отслеживаем изменения advice
watch(
  () => advice,
  (newAdvice) => {
    console.log('Advice changed:', newAdvice)
  },
  { immediate: true },
)
</script>

<template>
  <div class="advice-container" v-if="advice">
    <div class="advice-icon" @mouseenter="showPopup = true" @mouseleave="showPopup = false">!</div>

    <div class="popup" v-if="showPopup">
      <div class="popup-content">
        <div
          class="section"
          v-if="
            advice.outfit?.top ||
            advice.outfit?.bottom ||
            advice.outfit?.shoes ||
            advice.outfit?.accessories?.length
          "
        >
          <h3>Что надеть</h3>
          <ul>
            <li v-if="advice.outfit?.top">Верх: {{ advice.outfit.top }}</li>
            <li v-if="advice.outfit?.bottom">Низ: {{ advice.outfit.bottom }}</li>
            <li v-if="advice.outfit?.shoes">Обувь: {{ advice.outfit.shoes }}</li>
            <li v-if="advice.outfit?.accessories?.length">
              Аксессуары: {{ advice.outfit.accessories.join(', ') }}
            </li>
          </ul>
        </div>

        <div class="section" v-if="advice.alerts?.length">
          <h3>Предупреждения</h3>
          <ul>
            <li v-for="(a, i) in advice.alerts" :key="i">{{ a }}</li>
          </ul>
        </div>

        <div class="section" v-if="advice.travel_advice">
          <h3>Поездки</h3>
          <p>{{ advice.travel_advice }}</p>
        </div>

        <div class="source-indicator">
          <span v-if="advice.source === 'ai'" class="ai-source"> 🤖 Ответ сгенерирован ИИ </span>
          <span v-else-if="advice.source === 'fallback'" class="template-source">
            📋 Ответ создан на основе шаблона
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.advice-container {
  position: relative;
  display: inline-block;
}

.advice-icon {
  width: 24px;
  height: 24px;
  background: #d3d3d3;
  color: #000000;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.advice-icon:hover {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.popup {
  position: absolute;
  top: 0;
  left: 100%;
  margin-left: 8px;
  z-index: 1000;
}

.popup-content {
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: var(--radius-2);
  padding: var(--space-4);
  width: 280px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.popup::before {
  content: '';
  position: absolute;
  top: 12px;
  left: -6px;
  border: 6px solid transparent;
  border-right-color: #f5f5f5;
}

.section {
  margin-bottom: var(--space-3);
}

.section:last-child {
  margin-bottom: 0;
}

.section h3 {
  margin: 0 0 var(--space-2);
  font-weight: 600;
  font-size: 14px;
  color: #000000;
}

ul {
  margin: 0;
  padding-left: var(--space-4);
  font-size: 13px;
  color: #000000;
}

li {
  margin-bottom: 2px;
}

p {
  margin: 0;
  font-size: 13px;
  color: #000000;
}

.source-indicator {
  margin-top: var(--space-3);
  padding-top: var(--space-2);
  border-top: 1px solid #e0e0e0;
  text-align: center;
  font-size: 11px;
  font-style: italic;
}

.ai-source {
  color: #2563eb;
}

.template-source {
  color: #7c3aed;
}
</style>
