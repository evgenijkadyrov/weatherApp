<script setup>
import { computed } from 'vue'
import CloudIcon from './icons/CloudIcon.vue'
import RainIcon from './icons/RainIcon.vue'
import SunIcon from './icons/SunIcon.vue'

// Константы для кодов погоды
const WEATHER_CODES = {
  СОЛНЕЧНО: 1003,
  ОБЛАЧНО: 1063,
}

// Определение пропсов
const props = defineProps({
  weatherCode: {
    type: Number,
    required: true,
  },
  temp: {
    type: Number,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
})

// Вычисляемые свойства для лучшей производительности и читаемости
const weatherIcon = computed(() => {
  if (props.weatherCode <= WEATHER_CODES.СОЛНЕЧНО) {
    return SunIcon
  }
  if (props.weatherCode <= WEATHER_CODES.ОБЛАЧНО) {
    return CloudIcon
  }
  return RainIcon
})

const iconColor = computed(() => {
  return props.isActive ? 'var(--color-primary-inverted)' : 'white'
})

const cardClasses = computed(() => ({
  card: true,
  active: props.isActive,
}))
</script>

<template>
  <button :class="cardClasses" type="button" :aria-label="`Погода на ${date}: ${temp}°C`">
    <component :is="weatherIcon" :size="50" :color="iconColor" />

    <div class="card__date">{{ date }}</div>
    <div class="card__temperature">{{ temp }}°C</div>
  </button>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  width: 100%;
  justify-content: center;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background-color: var(--color-bg-main);
  border: none;
  cursor: pointer;
  border-radius: var(--radius-2);
  transition: all 0.2s ease;
}

.card:hover:not(.active) {
  background-color: rgba(101, 100, 100, 0.381);
  transform: translateY(-2px);
}

.card.active {
  background-color: var(--color-primary);
  transform: scale(1.02);
}

.card__date,
.card__temperature {
  color: var(--color-primary);
  font-weight: 500;
  transition: color 0.2s ease;
}

.card.active .card__date,
.card.active .card__temperature {
  color: var(--color-primary-inverted);
}

.card__temperature {
  font-size: 1.1em;
  font-weight: 600;
}
</style>
