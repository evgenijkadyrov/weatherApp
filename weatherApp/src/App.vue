<script setup>
import { computed, onMounted, ref } from 'vue'
import Advice from './components/Advice.vue'
import CitySelect from './components/CitySelect.vue'
import DayCard from './components/DayCard.vue'
import Error from './components/Error.vue'
import Stat from './components/Stat.vue'
import IconLocations from './components/icons/IconLocations.vue'
import { getAdvice } from './services/ai'

const API_URL = 'https://api.weatherapi.com/v1'
const data = ref()
const error = ref()
const activeIndex = ref(0)
const advice = ref(null)
const city = ref('')

function setActive(i) {
  activeIndex.value = i
  // Обновляем AI совет при смене дня
  if (data.value && i > 0) {
    fetchAdvice()
  }
}

// Функция для получения ИИ совета
async function fetchAdvice() {
  if (!data.value) {
    console.log('fetchAdvice: data.value отсутствует')
    return
  }

  console.log('fetchAdvice: начинаем запрос ИИ совета')
  console.log('fetchAdvice: данные погоды:', data.value)

  try {
    advice.value = await getAdvice(data.value, activeIndex.value)
    console.log('ИИ рекомендация получена:', advice.value)

    if (!advice.value || Object.keys(advice.value).length === 0) {
      console.log('ИИ рекомендация пустая или неверного формата')
    }
  } catch (e) {
    console.error('ИИ advice error:', e)
    advice.value = null
  }
}

const errorMap = new Map([[1006, 'Город не найден']])
const errorDisplay = computed(() => {
  if (!error.value) return null
  return errorMap.get(error.value) || 'Произошла ошибка при получении данных'
})

const stats = computed(() => {
  if (!data.value) return []

  // Если выбран конкретный день, показываем его данные
  if (activeIndex.value > 0 && data.value.forecast?.forecastday?.[activeIndex.value]) {
    const selectedDay = data.value.forecast.forecastday[activeIndex.value]
    return [
      {
        title: 'Влажность',
        value: selectedDay.day.avghumidity + ' %',
      },
      {
        title: 'Вероятность дождя',
        value: selectedDay.day.daily_chance_of_rain + ' %',
      },
      {
        title: 'Ветер',
        value: selectedDay.day.maxwind_kph + ' км/ч',
      },
    ]
  }

  return [
    {
      title: 'Влажность',
      value: data.value.current.humidity + ' %',
    },
    {
      title: 'Облачность',
      value: data.value.current.cloud + ' %',
    },
    {
      title: 'Ветер',
      value: data.value.current.wind_kph + ' км/ч',
    },
  ]
})

const formatWeekday = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', { weekday: 'short' })
}

// Инициализация с дефолтным городом
onMounted(async () => {
  if (navigator.geolocation) {
    try {
      const position = await getCurrentPosition()
      const { latitude, longitude } = position.coords
      console.log('Координаты получены:', latitude, longitude)

      // Получаем город по координатам
      await getCityByCoords(latitude, longitude)
    } catch (error) {
      console.log('Не удалось получить местоположение, используем Минск:', error)
      await getCity('Минск')
    }
  } else {
    console.log('Геолокация не поддерживается, используем Минск')
    await getCity('Минск')
  }
})

// Функция для получения текущей позиции
function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    })
  })
}

// Функция для получения города по координатам
async function getCityByCoords(lat, lon) {
  try {
    // Используем OpenStreetMap Nominatim API для получения города по координатам
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=ru`,
    )
    const data = await response.json()

    if (data.address?.city || data.address?.town || data.address?.village) {
      const cityName = data.address.city || data.address.town || data.address.village
      console.log('Город определен по координатам:', cityName)
      await getCity(cityName)
    } else {
      console.log('Не удалось определить город по координатам, используем Минск')
      await getCity('Минск')
    }
  } catch (error) {
    console.error('Ошибка при определении города по координатам:', error)
    await getCity('Минск')
  }
}

async function getCity(cityName) {
  const payload = new URLSearchParams({
    q: cityName,
    days: 3,
    lang: 'ru',
    key: import.meta.env.VITE_WEATHER_API_KEY,
  })
  const response = await fetch(`${API_URL}/forecast.json?${payload.toString()}`)
  if (!response.ok) {
    const errorData = await response.json()
    error.value = errorData.error?.code
    return
  }

  data.value = await response.json()
  console.log('Погода получена:', data.value)
  error.value = null
  city.value = data.value.location.name
  console.log('Город обновлен:', city.value)

  console.log('Запрашиваем ИИ совет...')
  await fetchAdvice()
}

function detectUserLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        console.log('Координаты пользователя:', latitude, longitude)
        getCityByCoords(latitude, longitude)
      },
      (error) => {
        console.error('Ошибка геолокации:', error)
        getCity('Moscow') // Fallback на Москву при ошибке
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  } else {
    console.log('Геолокация не поддерживается, используем Минск')
    getCity('Минск')
  }
}
</script>

<template>
  <div class="container">
    <div class="header">
      <div class="city-name">{{ city }}</div>
      <button @click="detectUserLocation" class="location-btn" title="Определить местоположение">
        <IconLocations :size="16" color="white" />
      </button>
    </div>

    <Error v-if="errorDisplay" :error="errorDisplay" />

    <div class="stats">
      <Stat v-for="stat in stats" :key="stat.title" :title="stat.title" :value="stat.value" />
    </div>
    <div class="cards">
      <DayCard
        v-for="(item, i) in data?.forecast?.forecastday"
        :key="item.date"
        :weather-code="item.day.condition.code"
        :temp="item.day.avgtemp_c"
        :date="formatWeekday(item.date)"
        :isActive="activeIndex === i"
        @click="() => setActive(i)"
      />
    </div>

    <Advice v-if="advice" :advice="advice" />

    <CitySelect @select-city="getCity" />
  </div>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 320px;
  border-radius: var(--radius-2);
  background-color: var(--color-bg-card);
  padding: var(--space-6);
  gap: var(--space-5);
}
.header {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin-bottom: var(--space-3);
  position: relative;
}
.city-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-primary);
}
.location-btn {
  position: absolute;
  right: 0;
  background-color: transparent;
  border: none;
  padding: var(--space-1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.location-btn:hover {
  opacity: 0.8;
}
.stats {
  width: 100%;
  display: grid;
  gap: var(--space-3);
}
.cards {
  display: flex;
  gap: 8px;
  padding: 10px;
}
</style>
