import { useEffect, useState } from 'react'
import { CloudSun, AlertTriangle, MapPin } from 'lucide-react'
import { fetchWeather } from './api'
import SearchBar from './components/SearchBar'
import CurrentWeather from './components/CurrentWeather'
import HourlyForecast from './components/HourlyForecast'
import DailyForecast from './components/DailyForecast'
import PastWeather from './components/PastWeather'

const POPULAR = [
  ['New York', 40.7128, -74.006, 'US'],
  ['London', 51.5074, -0.1278, 'GB'],
  ['Tokyo', 35.6762, 139.6503, 'JP'],
  ['Delhi', 28.7041, 77.1025, 'IN'],
  ['Sydney', -33.8688, 151.2093, 'AU'],
  ['Paris', 48.8566, 2.3522, 'FR'],
  ['Cairo', 30.0444, 31.2357, 'EG'],
  ['Sao Paulo', -23.5505, -46.6333, 'BR'],
  ['Moscow', 55.7558, 37.6173, 'RU'],
  ['Beijing', 39.9042, 116.4074, 'CN'],
  ['Los Angeles', 34.0522, -118.2437, 'US'],
  ['Mumbai', 19.076, 72.8777, 'IN'],
]

const COUNTRIES = {
  US: 'United States', GB: 'United Kingdom', JP: 'Japan', IN: 'India', AU: 'Australia',
  FR: 'France', EG: 'Egypt', BR: 'Brazil', RU: 'Russia', CN: 'China',
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-72 rounded-3xl bg-sky-200/70" />
      <div className="h-52 rounded-3xl bg-sky-200/70" />
      <div className="h-96 rounded-3xl bg-sky-200/70" />
    </div>
  )
}

export default function App() {
  const [location, setLocation] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function selectLocation(loc) {
    setLocation(loc)
    setLoading(true)
    setError('')
    try {
      const data = await fetchWeather(loc.latitude, loc.longitude, loc.timezone || 'auto')
      setWeather(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    selectLocation({ name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', admin1: 'England', timezone: 'auto' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-white to-sky-50 text-slate-900">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-gradient-to-b from-sky-300/30 to-transparent" />

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        <header className="mb-8 flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-sky-500 to-sky-400 px-5 py-2.5 text-white shadow-lg shadow-sky-500/40">
              <CloudSun className="h-8 w-8" />
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">SkyCast</h1>
            </div>
            <div>
              <p className="text-sm text-slate-500">Current, future & past weather for anywhere on Earth</p>
            </div>
          </div>

          <div className="w-full max-w-2xl">
            <SearchBar onSelect={selectLocation} disabled={loading} />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {POPULAR.map(([name, lat, lon, cc]) => (
              <button
                key={name}
                type="button"
                onClick={() =>
                  selectLocation({ name, latitude: lat, longitude: lon, country: COUNTRIES[cc] || cc, timezone: 'auto' })
                }
                disabled={loading}
                className="rounded-full border border-sky-300 bg-sky-100 px-3 py-1.5 text-xs font-medium text-sky-700 transition hover:bg-sky-500 hover:text-white disabled:opacity-60"
              >
                {name}
              </button>
            ))}
          </div>
        </header>

        {loading && <Skeleton />}

        {!loading && error && (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-rose-200 bg-rose-50 p-10 text-center">
            <AlertTriangle className="h-10 w-10 text-rose-500" />
            <p className="text-lg font-semibold">Could not load the weather</p>
            <p className="text-sm text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => location && selectLocation(location)}
              className="mt-2 rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-sky-400"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && weather && location && (
          <main className="space-y-6">
            <CurrentWeather weather={weather} location={location} />
            <HourlyForecast weather={weather} />
            <DailyForecast weather={weather} />
            <PastWeather location={location} />
          </main>
        )}

        <footer className="mt-12 flex flex-col items-center gap-2 border-t border-sky-200 pt-6 text-center text-xs text-slate-400">
          <p className="flex items-center gap-1">
            <MapPin className="h-3 w-3" /> Weather data via the free Open-Meteo API — forecasts up to 16 days, history back to 1940.
          </p>
          <p>SkyCast · React + Node + Tailwind CSS</p>
        </footer>
      </div>
    </div>
  )
}
