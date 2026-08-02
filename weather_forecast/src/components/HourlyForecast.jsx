import { useMemo, useState } from 'react'
import { CloudRain, Clock } from 'lucide-react'
import { weatherIconName, formatDay } from '../utils/weather'
import WeatherIcon from './WeatherIcon'

const FILTERS = [
  { label: '3 days', days: 3 },
  { label: '7 days', days: 7 },
  { label: 'All', days: null },
]

function hourLabel(hh) {
  return new Intl.DateTimeFormat('en', { hour: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, 0, 1, hh, 0, 0)),
  )
}

export default function HourlyForecast({ weather }) {
  const timezone = weather.timezone
  const hourly = weather.hourly
  const nowIso = new Date(weather.current.time).getTime()
  const [filter, setFilter] = useState(3)

  const rows = useMemo(() => {
    const firstDay = hourly.time[0]?.slice(0, 10)
    const allDays = Array.from(new Set(hourly.time.map((t) => t.slice(0, 10))))
    return allDays
      .map((day) => {
        const cells = new Array(24).fill(null)
        for (let i = 0; i < hourly.time.length; i++) {
          if (hourly.time[i].slice(0, 10) !== day) continue
          const hh = Number(hourly.time[i].slice(11, 13))
          if (day === firstDay && new Date(hourly.time[i]).getTime() < nowIso) continue
          cells[hh] = i
        }
        return { day, cells }
      })
      .filter((r) => r.cells.some((c) => c !== null))
      .slice(0, filter ?? allDays.length)
  }, [hourly, nowIso, filter])

  const hours = Array.from({ length: 24 }, (_, hh) => hh)

  return (
    <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-lg shadow-sky-900/5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Clock className="h-5 w-5 text-sky-500" />
          Hourly Forecast
        </h3>

        <div className="flex gap-1 rounded-full border border-sky-200 bg-sky-50 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setFilter(f.days)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f.days
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-sky-600 hover:bg-sky-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-sky-200">
        <div className="min-w-max">
          <div className="flex bg-sky-50">
            <div className="sticky left-0 z-10 flex w-24 shrink-0 items-center justify-center border-r border-sky-200 bg-sky-50 px-2 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">Day</p>
            </div>
            {hours.map((hh) => (
              <div key={hh} className="w-12 shrink-0 px-0.5 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-slate-500">{hourLabel(hh)}</p>
              </div>
            ))}
          </div>

          {rows.map(({ day, cells }) => (
            <div key={day} className="flex border-t border-sky-100">
              <div className="sticky left-0 z-10 flex w-24 shrink-0 items-center justify-center border-r border-sky-200 bg-white px-2 py-2">
                <p className="text-xs font-semibold text-slate-900">{formatDay(day, timezone)}</p>
              </div>
              <div className="flex">
                {cells.map((idx, hh) => (
                  <div key={hh} className="w-12 shrink-0 px-0.5 py-2 text-center">
                    {idx == null ? (
                      <span className="block h-16" />
                    ) : (
                      <div className="flex h-16 flex-col items-center justify-between rounded-xl bg-sky-50 py-1.5 transition hover:bg-sky-100">
                        <WeatherIcon code={weatherIconName(hourly.weather_code[idx])} className="h-5 w-5 text-sky-500" />
                        <p className="text-sm font-semibold text-slate-900">
                          {Math.round(hourly.temperature_2m[idx])}°
                        </p>
                        <p className="flex h-4 items-center text-[10px] text-sky-600">
                          {hourly.precipitation_probability[idx] > 0 && (
                            <span className="flex items-center gap-0.5">
                              <CloudRain className="h-3 w-3" />
                              {hourly.precipitation_probability[idx]}%
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
