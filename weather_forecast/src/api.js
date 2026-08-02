const BASE = '/api'

async function get(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.json()
}

export function searchLocations(query) {
  return get(`/geocode?q=${encodeURIComponent(query)}`)
}

export function fetchWeather(lat, lon, timezone = 'auto') {
  return get(
    `/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&timezone=${encodeURIComponent(timezone)}`,
  )
}

export function fetchHistory(lat, lon, start, end, timezone = 'auto') {
  return get(
    `/history?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&start=${start}&end=${end}&timezone=${encodeURIComponent(timezone)}`,
  )
}
