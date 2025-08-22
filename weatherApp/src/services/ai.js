export async function getAdvice(weather, selectedDayIndex = 0) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) throw new Error('Missing VITE_GEMINI_API_KEY')

  // Keep only the needed, compact weather fields
  const compact = {
    location: weather?.location?.name,
    country: weather?.location?.country,
    current: {
      temp_c: weather?.current?.temp_c,
      condition: weather?.current?.condition?.text,
      wind_kph: weather?.current?.wind_kph,
      humidity: weather?.current?.humidity,
      precip_mm: weather?.current?.precip_mm,
      feelslike_c: weather?.current?.feelslike_c,
    },
    forecast: (weather?.forecast?.forecastday || []).map((d) => ({
      date: d?.date,
      avgtemp_c: d?.day?.avgtemp_c,
      condition: d?.day?.condition?.text,
      daily_chance_of_rain: d?.day?.daily_chance_of_rain,
      maxwind_kph: d?.day?.maxwind_kph,
      avghumidity: d?.day?.avghumidity,
    })),
  }

  // Определяем, для какого дня даем рекомендацию
  const isCurrentDay = selectedDayIndex === 0
  const dayText = isCurrentDay ? 'сегодняшней' : 'прогнозируемой'

  let weatherData
  if (isCurrentDay) {
    weatherData = `температура - "${compact.current.temp_c}°C", осадки - "${compact.current.precip_mm}мм", влажность - "${compact.current.humidity}%", ветер - "${compact.current.wind_kph} км/ч"`
  } else {
    const selectedDay = compact.forecast[selectedDayIndex]
    weatherData = `температура - "${selectedDay.avgtemp_c}°C", вероятность дождя - "${selectedDay.daily_chance_of_rain}%", влажность - "${selectedDay.avghumidity}%", ветер - "${selectedDay.maxwind_kph} км/ч"`
  }

  const prompt = `Дай рекомендацию на основании ${dayText} погоды, что стоит взять с собой при выходе на улицу, город - "${compact.location}", ${weatherData}".

Верни только JSON без текста. Схема:
{
  "outfit": {"top": string, "bottom": string, "shoes": string, "accessories": string[]},
  "alerts": string[],
  "travel_advice": string,
  "confidence": number,
  "rationale": string,
  "source": "ai"
}`

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' +
        apiKey,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    )

    if (res.status === 429) {
      console.log('Превышен лимит запросов Gemini API, используем резервные рекомендации')
      return generateFallbackAdvice(compact, selectedDayIndex)
    }

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`)
    }

    const data = await res.json()
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'

    // Try parse raw or fenced JSON
    const jsonStr = (text.match(/```json\n([\s\S]*?)```/)?.[1] || text).trim()
    try {
      return JSON.parse(jsonStr)
    } catch {
      console.log('Failed to parse AI response, using fallback')
      return generateFallbackAdvice(compact, selectedDayIndex)
    }
  } catch (error) {
    console.log('AI API error, using fallback recommendations:', error.message)
    return generateFallbackAdvice(compact, selectedDayIndex)
  }
}

// Функция для генерации fallback рекомендаций
function generateFallbackAdvice(weather, selectedDayIndex = 0) {
  let temp, precip, wind, humidity

  if (selectedDayIndex === 0) {
    // Текущий день
    temp = weather.current.temp_c
    precip = weather.current.precip_mm
    wind = weather.current.wind_kph
    humidity = weather.current.humidity
  } else {
    // Выбранный день
    const selectedDay = weather.forecast[selectedDayIndex]
    temp = selectedDay.avgtemp_c
    precip = selectedDay.daily_chance_of_rain
    wind = selectedDay.maxwind_kph
    humidity = selectedDay.avghumidity
  }

  let outfit = {}
  let alerts = []
  let travel_advice = ''

  // Рекомендации по одежде на основе температуры
  if (temp < 0) {
    outfit = {
      top: 'Теплая куртка или пальто',
      bottom: 'Теплые брюки',
      shoes: 'Теплая обувь',
      accessories: ['Шапка', 'Шарф', 'Перчатки'],
    }
  } else if (temp < 15) {
    outfit = {
      top: 'Куртка или теплая кофта',
      bottom: 'Джинсы или брюки',
      shoes: 'Кроссовки или ботинки',
      accessories: ['Легкая шапка'],
    }
  } else if (temp < 25) {
    outfit = {
      top: 'Футболка или рубашка',
      bottom: 'Джинсы или шорты',
      shoes: 'Кроссовки',
      accessories: [],
    }
  } else {
    outfit = {
      top: 'Легкая футболка',
      bottom: 'Шорты',
      shoes: 'Сандалии или кроссовки',
      accessories: ['Кепка', 'Солнцезащитные очки'],
    }
  }

  // Предупреждения
  if (selectedDayIndex === 0) {
    // Для текущего дня
    if (precip > 5) {
      alerts.push('Возможны осадки - возьмите зонт')
    }
  } else {
    // Для прогнозируемого дня
    if (precip > 50) {
      alerts.push('Высокая вероятность дождя - возьмите зонт')
    }
  }

  if (wind > 20) {
    alerts.push('Сильный ветер - одевайтесь теплее')
  }
  if (temp < -10) {
    alerts.push('Мороз - одевайтесь очень тепло')
  }
  if (temp > 30) {
    alerts.push('Жара - избегайте длительного пребывания на солнце')
  }

  // Советы по поездкам
  if (selectedDayIndex === 0) {
    // Для текущего дня
    if (precip > 10) {
      travel_advice = 'Из-за осадков возможны задержки в транспорте'
    } else if (wind > 25) {
      travel_advice = 'Сильный ветер может повлиять на движение транспорта'
    } else {
      travel_advice = 'Погода благоприятна для поездок'
    }
  } else {
    // Для прогнозируемого дня
    if (precip > 70) {
      travel_advice = 'Высокая вероятность дождя - возможны задержки в транспорте'
    } else if (wind > 25) {
      travel_advice = 'Сильный ветер может повлиять на движение транспорта'
    } else {
      travel_advice = 'Погода благоприятна для поездок'
    }
  }

  return {
    outfit,
    alerts,
    travel_advice,
    confidence: 0.7,
    rationale:
      selectedDayIndex === 0
        ? 'Рекомендации сгенерированы на основе базовых правил погоды для текущего дня'
        : 'Рекомендации сгенерированы на основе базовых правил погоды для прогнозируемого дня',
    source: 'fallback',
  }
}
