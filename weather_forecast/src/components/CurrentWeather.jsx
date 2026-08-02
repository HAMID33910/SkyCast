import {
  Droplets,
  Wind,
  Gauge,
  Cloud,
  Umbrella,
  Sunrise,
  Sun,
  Thermometer,
  Compass,
  MapPin,
} from 'lucide-react'
import { describeWeather, weatherIconName, formatTime, formatFullDate, windDirection } from '../utils/weather'
import WeatherIcon from './WeatherIcon'

function Metric({ icon: Icon, label, value, sub }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/25 p-3 backdrop-blur-sm">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/30 text-white">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-white/80">{label}</p>
        <p className="truncate text-sm font-semibold text-white">{value}</p>
        {sub && <p className="truncate text-xs text-white/75">{sub}</p>}
      </div>
    </div>
  )
}

export default function CurrentWeather({ weather, location }) {
  const c = weather.current
  const daily0 = weather.daily
  const info = describeWeather(c.weather_code)
  const timezone = weather.timezone

  return (
    <section className="relative overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-sky-500 via-sky-400 to-sky-600 shadow-2xl shadow-sky-500/20">
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/20 blur-3xl" />

      <div className="relative flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="text-white">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-white/80" />
            <h2 className="text-2xl font-bold sm:text-3xl">
              {location.name}
              {location.admin1 && <span className="ml-2 text-lg font-medium text-white/80">{location.admin1}</span>}
            </h2>
          </div>
          <p className="mt-1 text-sm text-white/80">
            {location.country && <>{location.country} · </>}
            {formatFullDate(c.time, timezone)}
          </p>

          <div className="mt-6 flex items-center gap-4">
            <WeatherIcon code={weatherIconName(c.weather_code)} className="h-20 w-20 text-white" />
            <div>
              <p className="text-6xl font-extrabold tracking-tight sm:text-7xl">
                {Math.round(c.temperature_2m)}°
              </p>
              <p className="mt-1 text-lg font-medium text-white/90">{info.label}</p>
            </div>
          </div>

          <p className="mt-3 flex items-center gap-2 text-sm text-white/85">
            <Thermometer className="h-4 w-4" />
            Feels like {Math.round(c.apparent_temperature)}°
            <span className="text-white/60">
              · H {Math.round(daily0.temperature_2m_max[0])}° L {Math.round(daily0.temperature_2m_min[0])}°
            </span>
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 lg:max-w-xl lg:grid-cols-2 xl:grid-cols-2">
          <Metric
            icon={Droplets}
            label="Humidity"
            value={`${Math.round(c.relative_humidity_2m)}%`}
            sub="Relative humidity"
          />
          <Metric
            icon={Wind}
            label="Wind"
            value={`${Math.round(c.wind_speed_10m)} km/h`}
            sub={`Gusts ${Math.round(c.wind_gusts_10m)} km/h`}
          />
          <Metric
            icon={Compass}
            label="Direction"
            value={windDirection(c.wind_direction_10m) || '—'}
            sub={`${Math.round(c.wind_direction_10m)}° from north`}
          />
          <Metric
            icon={Gauge}
            label="Pressure"
            value={`${Math.round(c.pressure_msl)} hPa`}
            sub="Sea level"
          />
          <Metric
            icon={Sun}
            label="UV Index"
            value={daily0.uv_index_max ? `${Math.round(daily0.uv_index_max[0])} / 11` : '—'}
            sub={daily0.uv_index_max?.[0] >= 6 ? 'High' : daily0.uv_index_max?.[0] >= 3 ? 'Moderate' : 'Low'}
          />
          <Metric
            icon={Cloud}
            label="Cloud Cover"
            value={`${Math.round(c.cloud_cover)}%`}
            sub={`${Math.round(c.precipitation)} mm rain`}
          />
          <Metric
            icon={Umbrella}
            label="Precip Chance"
            value={daily0.precipitation_probability_max ? `${daily0.precipitation_probability_max[0]}%` : '—'}
            sub={daily0.precipitation_sum ? `${daily0.precipitation_sum[0]} mm total` : ''}
          />
          <Metric
            icon={Sunrise}
            label="Sunrise"
            value={formatTime(daily0.sunrise[0], timezone)}
            sub={`Sunset ${formatTime(daily0.sunset[0], timezone)}`}
          />
        </div>
      </div>
    </section>
  )
}
