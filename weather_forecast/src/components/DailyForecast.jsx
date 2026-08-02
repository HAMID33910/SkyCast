import { CalendarDays, CloudRain, Wind } from 'lucide-react'
import { describeWeather, weatherIconName, formatDay, windDirection } from '../utils/weather'
import WeatherIcon from './WeatherIcon'

export default function DailyForecast({ weather }) {
  const d = weather.daily
  const timezone = weather.timezone

  return (
    <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-lg shadow-sky-900/5 sm:p-6">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
        <CalendarDays className="h-5 w-5 text-sky-500" />
        16-Day Forecast
      </h3>

      <ul className="divide-y divide-sky-100">
        {d.time.map((day, i) => {
          const info = describeWeather(d.weather_code[i])
          const max = Math.round(d.temperature_2m_max[i])
          const min = Math.round(d.temperature_2m_min[i])
          const span = Math.max(max - min, 1)
          const lowPos = (min + 20) / 50 * 100
          return (
            <li key={day} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 py-3 sm:grid-cols-[7rem_1.4fr_1fr_auto]">
              <p className="font-semibold text-slate-900">{formatDay(day, timezone)}</p>

              <div className="flex items-center gap-2">
                <WeatherIcon code={weatherIconName(d.weather_code[i])} className="h-6 w-6 shrink-0 text-sky-500" />
                <span className="hidden text-sm text-slate-500 sm:inline">{info.short}</span>
              </div>

              <div className="hidden items-center gap-3 sm:flex">
                <span className="w-8 text-right text-sm font-medium text-slate-500">{min}°</span>
                <div className="relative h-1.5 flex-1 rounded-full bg-sky-100">
                  <div
                    className="absolute top-0 h-1.5 rounded-full bg-gradient-to-r from-sky-400 to-sky-600"
                    style={{ left: `${Math.max(lowPos, 0)}%`, width: `${Math.min(span / 50 * 100, 100 - lowPos)}%` }}
                  />
                </div>
                <span className="w-8 text-sm font-bold text-slate-900">{max}°</span>
              </div>

              <div className="flex items-center justify-end gap-3 text-xs text-slate-500">
                {d.precipitation_probability_max?.[i] > 0 && (
                  <span className="flex items-center gap-1">
                    <CloudRain className="h-3.5 w-3.5" /> {d.precipitation_probability_max[i]}%
                  </span>
                )}
                {d.wind_speed_10m_max?.[i] > 0 && (
                  <span className="hidden items-center gap-1 lg:flex" title={windDirection(d.wind_direction_10m_dominant[i])}>
                    <Wind className="h-3.5 w-3.5" /> {Math.round(d.wind_speed_10m_max[i])}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
