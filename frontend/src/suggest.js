// Builds an outfit for the weather: one item per category, preferring colors that go together.
const NEUTRAL = new Set(['Black', 'White', 'Gray', 'Beige', 'Brown', ''])
const TRIES = 30

// fewer distinct bright colors = better match
const clashes = (items) => new Set(items.map((i) => i.color || '').filter((c) => !NEUTRAL.has(c))).size
const random = (list) => list[Math.floor(Math.random() * list.length)]

export function suggestOutfit(clothes, weather) {
  const wantOuter = weather.temp < 15 || weather.rain || weather.snow
  const categories = ['TOP', 'BOTTOM', ...(wantOuter ? ['OUTER'] : []), 'SHOES']

  const pools = []
  const missing = []
  for (const cat of categories) {
    const pool = clothes.filter((c) => c.category === cat)
    if (pool.length === 0) missing.push(cat)
    else pools.push(pool)
  }

  let items = []
  let best = Infinity
  for (let i = 0; i < TRIES && pools.length; i++) {
    const combo = pools.map(random)
    const score = clashes(combo)
    if (score < best) { best = score; items = combo }
    if (best === 0) break
  }

  const tips = []
  if (weather.temp < 8) tips.push('It is cold: add a hat or scarf')
  if (weather.rain) tips.push('Take an umbrella')
  if (weather.snow) tips.push('Snow expected: waterproof shoes')
  if (weather.wind >= 30) tips.push('Windy today')
  return { items, missing, tips }
}

/** Which seasons fit the current "feels like" temperature. */
export function seasonsFor(temp) {
  if (temp >= 20) return ['SUMMER']
  if (temp <= 4) return ['WINTER']
  return ['SPRING', 'AUTUMN']
}

export const fitsWeather = (outfit, temp) =>
  !outfit.hidden && (outfit.season === 'ANY' || !outfit.season || seasonsFor(temp).includes(outfit.season))
