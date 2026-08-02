import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudLightning,
} from 'lucide-react'

const ICONS = {
  sun: Sun,
  cloudSun: CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  showers: CloudRainWind,
  snow: CloudSnow,
  storm: CloudLightning,
}

export default function WeatherIcon({ code, className = 'w-12 h-12' }) {
  const Icon = ICONS[code] || Cloud
  return <Icon className={className} strokeWidth={1.8} aria-hidden="true" />
}
