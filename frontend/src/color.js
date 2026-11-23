// Detects the main color of a clothing photo in the browser (no server needed).
// Idea: ignore the photo background (taken from the corners), then find the most common color name.

function toHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  let h
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  h = (h * 60 + 360) % 360
  return [h, s, l]
}

export function nameOf(r, g, b) {
  const [h, s, l] = toHsl(r, g, b)
  if (l < 0.15) return 'Black'
  if (s < 0.12) return l > 0.85 ? 'White' : 'Gray'
  if (h >= 15 && h < 50) {
    if (l < 0.5) return 'Brown'
    return s < 0.55 ? 'Beige' : 'Orange'
  }
  if (h < 15 || h >= 345) return l > 0.75 ? 'Pink' : 'Red'
  if (h < 70) return 'Yellow'
  if (h < 165) return 'Green'
  if (h < 260) return 'Blue'
  if (h < 300) return 'Purple'
  return 'Pink'
}

/** data: RGBA pixels (Uint8ClampedArray) of a w x h image. */
export function dominantName(data, w, h) {
  const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]] }
  const corners = [px(0, 0), px(w - 1, 0), px(0, h - 1), px(w - 1, h - 1)]
  const bg = [0, 1, 2].map((k) => corners.reduce((s, c) => s + c[k], 0) / 4)

  const count = (skipBackground) => {
    const tally = {}
    let used = 0
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue
      const r = data[i], g = data[i + 1], b = data[i + 2]
      if (skipBackground && Math.hypot(r - bg[0], g - bg[1], b - bg[2]) < 35) continue
      const n = nameOf(r, g, b)
      tally[n] = (tally[n] || 0) + 1
      used++
    }
    return { tally, used }
  }

  let { tally, used } = count(true)
  if (used < (w * h) * 0.03) ({ tally } = count(false)) // photo has no clear background
  const best = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]
  return best ? best[0] : ''
}

export function detectColor(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const size = 64
      const canvas = document.createElement('canvas')
      canvas.width = size; canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(dominantName(ctx.getImageData(0, 0, size, size).data, size, size))
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve('') }
    img.src = url
  })
}

// ---------- trimming: cut the empty background around a product photo ----------

/** Box around everything that differs from the corner background, or null if the photo has no plain background. */
export function findBounds(data, w, h, threshold = 30) {
  const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]] }
  const corners = [px(0, 0), px(w - 1, 0), px(0, h - 1), px(w - 1, h - 1)]
  const bg = [0, 1, 2].map((k) => corners.reduce((s, c) => s + c[k], 0) / 4)
  const dist = (c) => Math.hypot(c[0] - bg[0], c[1] - bg[1], c[2] - bg[2])
  if (corners.some((c) => dist(c) > 40)) return null // corners differ: not a plain background

  let minX = w, minY = h, maxX = -1, maxY = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (dist(px(x, y)) >= threshold) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) return null
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Cannot read image')) }
    img.src = url
  })
}

/** Returns a JPEG cropped to the clothing (with a small margin). Falls back to the original file. */
export async function trimPhoto(file, maxSide = 1200) {
  try {
    const img = await loadImage(file)
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.round(img.naturalWidth * scale)
    const h = Math.round(img.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h) // transparent PNGs become white
    ctx.drawImage(img, 0, 0, w, h)

    const box = findBounds(ctx.getImageData(0, 0, w, h).data, w, h)
    if (!box || (box.w > w * 0.95 && box.h > h * 0.95)) return file

    const pad = Math.round(Math.max(box.w, box.h) * 0.04)
    const x1 = Math.max(0, box.x - pad), y1 = Math.max(0, box.y - pad)
    const x2 = Math.min(w, box.x + box.w + pad), y2 = Math.min(h, box.y + box.h + pad)
    const out = document.createElement('canvas')
    out.width = x2 - x1; out.height = y2 - y1
    out.getContext('2d').drawImage(canvas, x1, y1, out.width, out.height, 0, 0, out.width, out.height)
    const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/jpeg', 0.9))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}
