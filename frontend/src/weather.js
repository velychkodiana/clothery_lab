// Open-Meteo: free weather API, no key needed. https://open-meteo.com
const CACHE_MINUTES = 30

export async function findCity(name) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`)
  const data = await r.json()
  const p = data.results?.[0]
  if (!p) throw new Error(`City "${name}" not found`)
  return { name: p.name, lat: p.latitude, lon: p.longitude }
}

export async function getWeather(place) {
  // local cache so we don't hit the API on every tab switch
  const key = `weather:${place.lat.toFixed(2)},${place.lon.toFixed(2)}`
  try {
    const cached = JSON.parse(localStorage.getItem(key))
    if (cached && Date.now() - cached.at < CACHE_MINUTES * 60000) return cached.data
  } catch { /* ignore broken cache */ }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}` +
    `&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m`
  const r = await fetch(url)
  if (!r.ok) throw new Error('Weather service is unavailable')
  const c = (await r.json()).current
  const code = c.weather_code
  const data = {
    temp: Math.round(c.apparent_temperature),
    real: Math.round(c.temperature_2m),
    wind: Math.round(c.wind_speed_10m),
    rain: c.precipitation > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95,
    snow: (code >= 71 && code <= 77) || code === 85 || code === 86,
    label: describe(code),
  }
  localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }))
  return data
}

function describe(code) {
  if (code === 0) return 'Clear sky'
  if (code <= 3) return 'Cloudy'
  if (code <= 48) return 'Fog'
  if (code <= 67) return 'Rain'
  if (code <= 77) return 'Snow'
  if (code <= 82) return 'Showers'
  if (code <= 86) return 'Snow showers'
  return 'Thunderstorm'
}

/** A short human sentence for the Today headline. */
export function headlineFor(w) {
  if (w.snow) return 'Snowing. Boots on.'
  if (w.rain && w.temp < 12) return 'Cold and wet. Layer up.'
  if (w.rain) return 'Rain on the way. Take a coat.'
  if (w.temp <= 4) return 'Freezing. Wrap up warm.'
  if (w.temp < 12) return 'Chilly. A coat will do.'
  if (w.temp < 20) return 'Mild. Light layers work.'
  if (w.temp < 27) return 'Warm and easy.'
  return 'Hot. Keep it light.'
}
