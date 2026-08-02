import { useMemo, useRef, useState } from 'react'
import { History, Loader2, Search, ThermometerSun, Droplets, Wind, Cloud } from 'lucide-react'
import { fetchHistory } from '../api'
import {
  describeWeather,
  weatherIconName,
  formatDay,
  todayStr,
} from '../utils/weather'
import WeatherIcon from './WeatherIcon'

const W = 860
const H = 300
const PAD = { top: 24, right: 16, bottom: 34, left: 44 }

function minMax(values) {
  let lo = Infinity
  let hi = -Infinity
  for (const v of values) {
    if (v == null) continue
    if (v < lo) lo = v
    if (v > hi) hi = v
  }
  return [lo === Infinity ? 0 : lo, hi === -Infinity ? 1 : hi]
}

function SummaryCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
        <p className="truncate font-bold text-slate-900">{value}</p>
        {sub && <p className="truncate text-xs text-slate-500">{sub}</p>}
      </div>
    </div>
  )
}

export default function PastWeather({ location }) {
  const [start, setStart] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 30)
    return d.toISOString().slice(0, 10)
  })
  const [end, setEnd] = useState(() => todayStr())
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hoverIdx, setHoverIdx] = useState(null)
  const svgRef = useRef(null)

  const today = todayStr()
  const MIN_DATE = '1940-01-01'

  async function load() {
    if (!start || !end || start > end) {
      setError('Pick a valid date range (start before end)')
      return
    }
    setLoading(true)
    setError('')
    setHoverIdx(null)
    try {
      const res = await fetchHistory(
        location.latitude,
        location.longitude,
        start,
        end,
        location.timezone || 'auto',
      )
      setData(res.daily)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function preset(days) {
    const e = new Date()
    const s = new Date(e)
    s.setDate(s.getDate() - days + 1)
    setStart(s.toISOString().slice(0, 10))
    setEnd(e.toISOString().slice(0, 10))
  }

  const stats = useMemo(() => {
    if (!data) return null
    const count = data.time.length
    const means = data.temperature_2m_mean
    const avgTemp = means.reduce((a, b) => a + b, 0) / count
    const precip = data.precipitation_sum.reduce((a, b) => a + b, 0)
    const snow = data.snowfall_sum ? data.snowfall_sum.reduce((a, b) => a + b, 0) : 0
    const maxWind = Math.max(...data.wind_speed_10m_max)
    const codes = data.weather_code
    const freq = {}
    for (const c of codes) freq[c] = (freq[c] || 0) + 1
    const dominant = Object.keys(freq).sort((a, b) => freq[b] - freq[a])[0]
    return {
      count,
      avgTemp,
      precip,
      snow,
      maxWind,
      dominant: describeWeather(Number(dominant)).short,
      daysOver30: codes.filter((_, i) => data.temperature_2m_max[i] >= 30).length,
      daysUnder0: codes.filter((_, i) => data.temperature_2m_min[i] <= 0).length,
    }
  }, [data])

  const chart = useMemo(() => {
    if (!data) return null
    const n = data.time.length
    const [lo, hi] = minMax([...data.temperature_2m_max, ...data.temperature_2m_min])
    const padLo = lo - 5
    const padHi = hi + 5
    const range = padHi - padLo || 1
    const x = (i) => PAD.left + (i / Math.max(n - 1, 1)) * (W - PAD.left - PAD.right)
    const y = (v) => PAD.top + ((padHi - v) / range) * (H - PAD.top - PAD.bottom)
    const maxP = Math.max(...data.precipitation_sum, 1)
    const maxLine = data.temperature_2m_max.map((v, i) => `${x(i)},${y(v)}`).join(' ')
    const minLine = data.temperature_2m_min.map((v, i) => `${x(i)},${y(v)}`).join(' ')
    const step = Math.max(1, Math.ceil(n / 8))
    return { n, x, y, padLo, padHi, range, maxP, maxLine, minLine, step }
  }, [data])

  function handleMove(e) {
    if (!chart || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const mx = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    let bestD = Infinity
    for (let i = 0; i < chart.n; i++) {
      const d = Math.abs(chart.x(i) - mx)
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    setHoverIdx(best)
  }

  return (
    <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-lg shadow-sky-900/5 sm:p-6">
      <h3 className="mb-2 flex items-center gap-2 text-lg font-bold text-slate-900">
        <History className="h-5 w-5 text-sky-500" />
        Past Weather — any day since 1940
      </h3>
      <p className="mb-5 text-sm text-slate-500">
        Pick any date range in the past to see archived weather for {location.name || 'this location'}.
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-sky-600">
          From
          <input
            type="date"
            min={MIN_DATE}
            max={end}
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="rounded-xl border border-sky-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-sky-600">
          To
          <input
            type="date"
            min={start}
            max={today}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="rounded-xl border border-sky-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
          />
        </label>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Load history
        </button>

        <div className="flex gap-2">
          {[
            ['7 days', 7],
            ['30 days', 30],
            ['365 days', 365],
          ].map(([label, days]) => (
            <button
              key={label}
              type="button"
              onClick={() => preset(days)}
              className="rounded-xl border border-sky-300 px-3 py-2 text-xs font-medium text-sky-600 transition hover:bg-sky-100"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <SummaryCard
            icon={ThermometerSun}
            label="Avg Temp"
            value={`${stats.avgTemp.toFixed(1)}°C`}
            sub={`Over ${stats.count} days`}
          />
          <SummaryCard
            icon={Droplets}
            label="Total Rain"
            value={`${stats.precip.toFixed(1)} mm`}
            sub={stats.snow > 0 ? `${stats.snow.toFixed(1)} mm snow` : 'No snow'}
          />
          <SummaryCard
            icon={Wind}
            label="Peak Wind"
            value={`${Math.round(stats.maxWind)} km/h`}
            sub={`${stats.daysOver30} hot days ≥ 30°C`}
          />
          <SummaryCard
            icon={Cloud}
            label="Most Common"
            value={stats.dominant}
            sub={`${stats.daysUnder0} freezing days`}
          />
        </div>
      )}

      {chart && (
        <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/50 p-3">
          <div className="relative">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="h-auto w-full cursor-crosshair"
              onMouseMove={handleMove}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {Array.from({ length: 7 }, (_, i) => {
                const y = PAD.top + (i / 6) * (H - PAD.top - PAD.bottom)
                const val = chart.padHi - (i / 6) * chart.range
                return (
                  <g key={i}>
                    <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y} stroke="#0ea5e9" strokeOpacity="0.15" />
                    <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
                      {Math.round(val)}°
                    </text>
                  </g>
                )
              })}

              {data.time.map((day, i) => {
                if (i % chart.step !== 0 && i !== chart.n - 1) return null
                return (
                  <text key={day} x={chart.x(i)} y={H - 12} textAnchor="middle" fontSize="10" fill="#64748b">
                    {formatDay(day).split(',')[0]}
                  </text>
                )
              })}

              {data.precipitation_sum.map((p, i) => {
                const h = (p / chart.maxP) * 60
                return (
                  <rect
                    key={`p${i}`}
                    x={chart.x(i) - 1.5}
                    y={H - PAD.bottom - h}
                    width={3}
                    height={h}
                    rx={1}
                    fill="#38bdf8"
                    opacity={p > 0 ? 0.75 : 0}
                  />
                )
              })}

              <path d={`M ${chart.maxLine} L ${chart.minLine}`} fill="none" stroke="#0ea5e9" strokeOpacity="0.3" strokeWidth="1.5" />
              <polyline points={chart.minLine} fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              <polyline points={chart.maxLine} fill="none" stroke="#0284c7" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

              {hoverIdx != null && (
                <g>
                  <line
                    x1={chart.x(hoverIdx)}
                    y1={PAD.top}
                    x2={chart.x(hoverIdx)}
                    y2={H - PAD.bottom}
                    stroke="#0284c7"
                    strokeOpacity="0.5"
                    strokeDasharray="4 4"
                  />
                  <circle cx={chart.x(hoverIdx)} cy={chart.y(data.temperature_2m_max[hoverIdx])} r="4" fill="#0284c7" />
                  <circle cx={chart.x(hoverIdx)} cy={chart.y(data.temperature_2m_min[hoverIdx])} r="4" fill="#0ea5e9" />
                </g>
              )}
            </svg>

            {hoverIdx != null && data && (
              <div className="pointer-events-none absolute top-2 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-lg">
                <p className="font-semibold text-sky-600">{formatDay(data.time[hoverIdx])}</p>
                <p className="mt-0.5 flex items-center gap-1">
                  <WeatherIcon code={weatherIconName(data.weather_code[hoverIdx])} className="h-3.5 w-3.5 text-sky-500" />
                  {describeWeather(data.weather_code[hoverIdx]).short}
                </p>
                <p>
                  High {Math.round(data.temperature_2m_max[hoverIdx])}° · Low {Math.round(data.temperature_2m_min[hoverIdx])}°
                </p>
                <p className="text-slate-500">Rain {data.precipitation_sum[hoverIdx]} mm</p>
              </div>
            )}
          </div>
          <div className="mt-1 flex items-center justify-center gap-5 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-1 w-6 rounded-full bg-sky-600" /> Daily max
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-1 w-6 rounded-full bg-sky-400" /> Daily min
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-1.5 rounded bg-sky-500" /> Rain (mm)
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
