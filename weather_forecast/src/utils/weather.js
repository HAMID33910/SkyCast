export const WEATHER_CODE = {
  0: { label: 'Clear sky', short: 'Clear' },
  1: { label: 'Mainly clear', short: 'Mainly clear' },
  2: { label: 'Partly cloudy', short: 'Partly cloudy' },
  3: { label: 'Overcast', short: 'Overcast' },
  45: { label: 'Fog', short: 'Fog' },
  48: { label: 'Depositing rime fog', short: 'Fog' },
  51: { label: 'Light drizzle', short: 'Drizzle' },
  53: { label: 'Moderate drizzle', short: 'Drizzle' },
  55: { label: 'Dense drizzle', short: 'Drizzle' },
  56: { label: 'Light freezing drizzle', short: 'Freezing drizzle' },
  57: { label: 'Dense freezing drizzle', short: 'Freezing drizzle' },
  61: { label: 'Slight rain', short: 'Rain' },
  63: { label: 'Moderate rain', short: 'Rain' },
  65: { label: 'Heavy rain', short: 'Heavy rain' },
  66: { label: 'Light freezing rain', short: 'Freezing rain' },
  67: { label: 'Heavy freezing rain', short: 'Freezing rain' },
  71: { label: 'Slight snow', short: 'Snow' },
  73: { label: 'Moderate snow', short: 'Snow' },
  75: { label: 'Heavy snow', short: 'Heavy snow' },
  77: { label: 'Snow grains', short: 'Snow' },
  80: { label: 'Slight rain showers', short: 'Rain showers' },
  81: { label: 'Moderate rain showers', short: 'Rain showers' },
  82: { label: 'Violent rain showers', short: 'Rain showers' },
  85: { label: 'Slight snow showers', short: 'Snow showers' },
  86: { label: 'Heavy snow showers', short: 'Snow showers' },
  95: { label: 'Thunderstorm', short: 'Thunderstorm' },
  96: { label: 'Thunderstorm with hail', short: 'Thunderstorm' },
  99: { label: 'Heavy thunderstorm with hail', short: 'Thunderstorm' },
}

export const WEATHER_ICON = {
  0: 'sun',
  1: 'sun',
  2: 'cloudSun',
  3: 'cloud',
  45: 'fog',
  48: 'fog',
  51: 'drizzle',
  53: 'drizzle',
  55: 'drizzle',
  56: 'drizzle',
  57: 'drizzle',
  61: 'rain',
  63: 'rain',
  65: 'rain',
  66: 'rain',
  67: 'rain',
  71: 'snow',
  73: 'snow',
  75: 'snow',
  77: 'snow',
  80: 'showers',
  81: 'showers',
  82: 'showers',
  85: 'snow',
  86: 'snow',
  95: 'storm',
  96: 'storm',
  99: 'storm',
}

export function describeWeather(code) {
  return WEATHER_CODE[code] || { label: 'Unknown', short: 'Unknown' }
}

export function weatherIconName(code) {
  return WEATHER_ICON[code] || 'cloud'
}

export function formatTime(iso, timezone) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone || undefined,
  }).format(new Date(iso))
}

export function formatDay(iso, timezone) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: timezone || undefined,
  }).format(new Date(`${iso}T12:00:00`))
}

export function formatFullDate(iso, timezone) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: timezone || undefined,
  }).format(new Date(iso))
}

export function formatHour(iso, timezone) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    timeZone: timezone || undefined,
  }).format(new Date(iso))
}

export function formatDate(iso) {
  return iso.slice(0, 10)
}

export function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function windDirection(deg) {
  if (deg == null) return ''
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  return dirs[Math.round(((deg % 360) / 22.5)) % 16]
}
