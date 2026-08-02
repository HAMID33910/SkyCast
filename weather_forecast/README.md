# SkyCast — Weather Forecast App

A realistic weather forecast web app that shows **current**, **future**, and **past** weather for any city, state, or country on Earth. Data is powered by the free [Open-Meteo API](https://open-meteo.com/) (no API key required).

![Tech](https://img.shields.io/badge/React-19-0ea5e9) ![Tech](https://img.shields.io/badge/Node.js-Express-0ea5e9) ![Tech](https://img.shields.io/badge/TailwindCSS-v4-0ea5e9)

## Features

- **Current weather** — temperature, feels like, humidity, wind + gusts, wind direction, pressure, cloud cover, UV index, and sunrise/sunset for any location.
- **Future weather** — an hourly forecast table (one row per day, hour columns) with a *3 days / 7 days / All* filter, plus a **16-day daily forecast** with temperature-range bars.
- **Past weather** — pick **any date range since 1940** to view archived weather, with summary stats (avg temp, total rain, peak wind, dominant condition) and an interactive temperature + rainfall chart (hover for details).
- **Search anywhere** — autocomplete search for cities, states, and countries worldwide, plus geolocation ("My Location") and quick popular-city shortcuts.
- **Light theme** — clean white + sky-blue design built with Tailwind CSS.

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19, Vite, Tailwind CSS v4, lucide-react |
| Backend  | Node.js, Express, CORS              |
| Data API | Open-Meteo (forecast, archive, geocoding) |

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the API server (port 4000) and the Vite dev server (port 5173)
npm run dev
```

Then open **http://localhost:5173**. Vite proxies `/api/*` requests to the Express backend, so no extra configuration is needed.

### Individual servers

```bash
npm run dev:api   # backend only  -> http://localhost:4000
npm run dev:web   # frontend only -> http://localhost:5173
```

### Production build

```bash
npm run build   # outputs the static site to dist/
npm run preview # preview the production build
```

## REST API (Backend)

The Express server in `server/index.js` exposes:

| Endpoint | Description |
| -------- | ----------- |
| `GET /api/geocode?q=mumbai` | Search cities, states, and countries (autocomplete) |
| `GET /api/weather?lat=19.07&lon=72.88&timezone=auto` | Current weather + hourly + 16-day forecast |
| `GET /api/history?lat=19.07&lon=72.88&start=2020-06-01&end=2020-06-30&timezone=auto` | Archived past weather (back to 1940) |

The backend proxies requests to Open-Meteo, so no API key is required. Run it standalone with `npm run dev:api` and call endpoints directly, e.g.:

```
curl "http://localhost:4000/api/weather?lat=51.5074&lon=-0.1278&timezone=auto"
```

## Project Structure

```
weather_forecast/
├── server/
│   └── index.js            # Express REST API (geocode / weather / history)
├── src/
│   ├── api.js              # Frontend API client
│   ├── App.jsx             # Main layout & state
│   ├── components/
│   │   ├── SearchBar.jsx   # Autocomplete location search
│   │   ├── CurrentWeather.jsx
│   │   ├── HourlyForecast.jsx   # Vertical hourly table with day filter
│   │   ├── DailyForecast.jsx    # 16-day forecast list
│   │   └── PastWeather.jsx      # Historical date range + chart
│   ├── hooks/              # useDebouncedValue
│   ├── utils/weather.js    # WMO weather-code mappings & helpers
│   └── index.css           # Tailwind v4 entry + global styles
└── vite.config.js          # Vite + Tailwind config, /api proxy
```

## Notes

- Weather history from the Open-Meteo archive is available from **1940** to a few days ago.
- Forecasts cover **16 days** ahead.
- The visual theme is a light **white + sky-blue** palette.
