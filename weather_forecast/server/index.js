import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive'

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Upstream error ${res.status}: ${await res.text()}`)
  }
  return res.json()
}

// GET /api/geocode?q=london -> city/state/country autocomplete
app.get('/api/geocode', async (req, res) => {
  const q = (req.query.q || '').trim()
  if (!q) return res.status(400).json({ error: 'Missing query parameter "q"' })
  if (q.length < 2) return res.json({ results: [] })

  try {
    const url = `${GEOCODE_URL}?name=${encodeURIComponent(q)}&count=10&language=en&format=json`
    const data = await fetchJson(url)
    const results = (data.results || []).map((r) => ({
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      country: r.country,
      countryCode: r.country_code,
      admin1: r.admin1 || null,
      admin2: r.admin2 || null,
      population: r.population,
      timezone: r.timezone,
    }))
    res.json({ results })
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
})

// GET /api/weather?lat=..&lon=..&timezone=auto -> current + hourly + 16-day forecast
app.get('/api/weather', async (req, res) => {
  const { lat, lon, timezone } = req.query
  if (lat == null || lon == null) {
    return res.status(400).json({ error: 'Missing latitude or longitude' })
  }

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,is_day',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant',
    timezone: timezone || 'auto',
    forecast_days: 16,
  })

  try {
    const data = await fetchJson(`${FORECAST_URL}?${params}`)
    res.json(data)
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
})

// GET /api/history?lat=..&lon=..&start=YYYY-MM-DD&end=YYYY-MM-DD&timezone=auto
// Historical weather archive (available back to 1940)
app.get('/api/history', async (req, res) => {
  const { lat, lon, start, end, timezone } = req.query
  if (lat == null || lon == null || !start || !end) {
    return res
      .status(400)
      .json({ error: 'Missing latitude, longitude, start or end date' })
  }

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    start_date: start,
    end_date: end,
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,rain_sum,snowfall_sum,wind_speed_10m_max,wind_direction_10m_dominant,sunrise,sunset',
    timezone: timezone || 'auto',
  })

  try {
    const data = await fetchJson(`${ARCHIVE_URL}?${params}`)
    res.json(data)
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
})

app.use((req, res) => res.status(404).json({ error: 'Route not found' }))

app.listen(PORT, () => {
  console.log(`Weather API running on http://localhost:${PORT}`)
})
