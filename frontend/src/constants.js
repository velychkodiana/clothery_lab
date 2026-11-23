export const CATEGORIES = ['TOP', 'BOTTOM', 'OUTER', 'SHOES', 'ACCESSORY']
export const EMOJI = { TOP: '👕', BOTTOM: '👖', OUTER: '🧥', SHOES: '👟', ACCESSORY: '🧣' }
export const label = (c) => c.charAt(0) + c.slice(1).toLowerCase()

// color name -> swatch
export const COLORS = {
  Black: '#2b2b2e', White: '#f5f5f5', Gray: '#9a9a9f', Beige: '#d9c3a0', Brown: '#7b5a3c',
  Red: '#c0392b', Pink: '#f1a7c0', Orange: '#ee8a2e', Yellow: '#f2d33a',
  Green: '#4f9d5d', Blue: '#3f6fc0', Purple: '#8059c4',
}
export const COLOR_NAMES = Object.keys(COLORS)

export const SEASONS = { ANY: 'All seasons', SPRING: 'Spring', SUMMER: 'Summer', AUTUMN: 'Autumn', WINTER: 'Winter' }
export const SEASON_ICON = { ANY: '', SPRING: '🌱', SUMMER: '☀️', AUTUMN: '🍂', WINTER: '❄️' }
