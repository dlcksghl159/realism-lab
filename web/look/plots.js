import { mapped, clamp } from './trace.mjs'
const tau = 2 * Math.PI
const settings = new WeakMap()

// The source coordinates are dimensionless. Raster density changes only the plots.
export function raster(canvas) {
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(3, window.devicePixelRatio || 1)
  const w = Math.max(2, Math.round(rect.width * dpr)),
    h = Math.max(2, Math.round(rect.height * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  return canvas.getContext('2d')
}

function line(c, x, y, x1, y1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x1, y1)
  c.stroke()
}
function disc(c, r, fill, stroke) {
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.stroke()
  }
}
function backdrop(size, raw, zoom, method, s) {
  const b = document.createElement('canvas')
  b.width = b.height = size
  const c = b.getContext('2d')
  const units = 400 / size
  c.translate(size / 2, size / 2)
  c.scale(1 / units, 1 / units)
  const R = 172,
    r = R * zoom
  const shade = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R)
  shade.addColorStop(0, '#142f30')
  shade.addColorStop(0.82, '#0e2729')
  shade.addColorStop(1, '#0b2024')
  c.lineWidth = 1.2
  disc(c, R, shade, '#738983')
  c.save()
  c.clip()
  // Invert the first scaling step for a second copy of the same dead band.
  if (raw) {
    const stop = method === 'twice' ? s.inner + (s.outer - s.inner) * s.inner ** (1 / s.power) : s.inner
    const full = method === 'twice' ? s.inner + (s.outer - s.inner) * s.outer ** (1 / s.power) : s.outer
    c.fillStyle = '#dbebc508'
    if (method !== 'cut' && full * zoom < 1) {
      c.beginPath()
      c.rect(-R, -R, 2 * R, 2 * R)
      if (method === 'axes') {
        const f = full * r
        c.rect(-f, -f, 2 * f, 2 * f)
      } else c.arc(0, 0, full * r, 0, tau)
      c.fill('evenodd')
    }
    if (stop > 0) {
      c.save()
      if (method === 'axes' || method === 'cut') {
        const a = stop * r
        c.beginPath()
        c.rect(-a, -a, 2 * a, 2 * a)
        c.fillStyle = '#c3856657'
        c.fill()
        c.strokeStyle = '#de9a709c'
        c.stroke()
      } else disc(c, stop * r, '#c3856645', '#de9a709c')
      c.clip()
      c.strokeStyle = '#ffa86e38'
      for (let i = -350; i < 350; i += 9) line(c, i - 180, -180, i + 180, 180)
      c.restore()
    }
  }
  c.lineWidth = 1.15
  for (let k = 1; k < 10; k++) {
    c.setLineDash(k === 5 ? [] : [1.5, 5])
    disc(c, k * 0.1 * R, null, k === 5 ? '#a6d0b951' : '#a6d0b940')
  }
  c.setLineDash([])
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 12
    c.strokeStyle = i % 3 === 0 ? '#aac2b86e' : '#a1c8b826'
    line(c, -Math.cos(a) * R, -Math.sin(a) * R, Math.cos(a) * R, Math.sin(a) * R)
  }
  if (raw && method !== 'cut') {
    c.setLineDash([4, 5])
    c.strokeStyle = '#dbeae874'
    const limit =
      (method === 'twice' ? s.inner + (s.outer - s.inner) * s.outer ** (1 / s.power) : s.outer) * r
    if (method === 'axes') c.strokeRect(-limit, -limit, limit * 2, limit * 2)
    else disc(c, limit, null, c.strokeStyle)
    c.setLineDash([])
  }
  c.restore()
  for (let i = 0; i < 120; i++) {
    const a = (tau * i) / 120,
      k = i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 4.5
    c.strokeStyle = i % 10 === 0 ? '#b8cec2' : i % 5 === 0 ? '#8eaaa5' : '#607f7b'
    c.lineWidth = i % 10 === 0 ? 2 : 1.2
    line(
      c,
      Math.cos(a) * (R + 5),
      Math.sin(a) * (R + 5),
      Math.cos(a) * (R + 5 + k),
      Math.sin(a) * (R + 5 + k),
    )
  }
  c.lineWidth = 1.4
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      c.strokeStyle = '#92aaa890'
      line(c, 183 * x, 183 * y, 173 * x, 183 * y)
      line(c, 183 * x, 183 * y, 183 * x, 173 * y)
    }
  return b
}

export function inputPoint(canvas, x, y, zoom) {
  const r = canvas.getBoundingClientRect()
  return [x - r.left, y - r.top].map((d, i) =>
    clamp((d / (i ? r.height : r.width) - 0.5) / 0.43 / zoom, -1, 1),
  )
}

export function dial(canvas, raw, rows, i, s, method, zoom) {
  const c = raster(canvas)
  const size = canvas.width
  const version = [size, raw, zoom, s.inner, s.outer, s.power, method].join()
  if (settings.get(canvas)?.version !== version)
    settings.set(canvas, { version, b: backdrop(size, raw, zoom, method, s) })
  c.clearRect(0, 0, size, size)
  c.drawImage(settings.get(canvas).b, 0, 0)
  const keyX = raw ? 'x' : 'u',
    keyY = raw ? 'y' : 'v',
    R = 172,
    r = R * zoom
  const color = raw ? '#66ead1' : '#d1ff62'
  c.save()
  c.translate(size / 2, size / 2)
  c.scale(size / 400, size / 400)
  c.save()
  disc(c, R + 1)
  c.clip()
  c.lineWidth = size < 470 ? 3.6 : 3.1
  c.lineJoin = 'round'
  c.lineCap = 'round'
  // Break the line across large jumps instead of drawing a false route through rest.
  for (const [first, last, alpha] of [
    [i, rows.length - 1, 0.31],
    [0, i, 1],
  ]) {
    c.strokeStyle = color
    c.globalAlpha = alpha
    c.beginPath()
    for (let k = first; k <= last; k++) {
      const x = r * rows[k][keyX],
        y = r * rows[k][keyY]
      if (k === first) c.moveTo(x, y)
      else if (Math.hypot(x - r * rows[k - 1][keyX], y - r * rows[k - 1][keyY]) > 54) {
        c.moveTo(x, y)
        c.lineTo(x + 0.05, y)
      } else c.lineTo(x, y)
    }
    c.stroke()
  }
  c.restore()
  const a = r * rows[i][keyX],
    b = r * rows[i][keyY]
  const dist = Math.hypot(a, b)
  c.lineWidth = 1.55
  if (dist > 0) {
    c.rotate(Math.atan2(b, a))
    c.strokeStyle = color
    c.setLineDash([5, 4])
    line(c, 0, 0, Math.min(R, dist), 0)
    c.setLineDash([])
  }
  disc(c, 3.5, '#c6d9cf')
  c.translate(Math.min(R, dist), 0)
  c.lineWidth = 3.5
  if (dist > R + 0.01) {
    c.beginPath()
    c.moveTo(5, 0)
    c.lineTo(-11, 10)
    c.lineTo(-11, -10)
    c.closePath()
    c.strokeStyle = '#001812'
    c.stroke()
    c.fillStyle = color
    c.fill()
  } else {
    disc(c, 14, color + '32')
    disc(c, 8.2, color, '#082324')
    disc(c, 3.3, '#082324')
  }
  c.restore()
}
export function curve(canvas, s, method) {
  const c = raster(canvas)
  const w = c.canvas.width,
    h = c.canvas.height
  c.clearRect(0, 0, w, h)
  c.save()
  c.translate(3, h - 3)
  c.scale((w - 6) / 600, -(h - 6) / 200)
  c.lineWidth = 1.35
  for (let i = 0; i <= 10; i++) {
    c.strokeStyle = i === 0 ? '#8c9f8f' : '#d5dacd'
    line(c, i * 60, 0, i * 60, 200)
    if (i % 2 === 0) line(c, 0, i * 20, 600, i * 20)
  }
  c.strokeStyle = '#95aa9d'
  c.setLineDash([3, 5])
  line(c, 0, 0, 600, 200)
  for (const diagonal of [false, true]) {
    c.beginPath()
    for (let i = 0; i <= 600; i++) {
      const r = diagonal ? (i / 600) * Math.SQRT1_2 : i / 600
      const value = Math.hypot(...mapped(r, diagonal ? r : 0, s, method))
      if (i === 0) c.moveTo(i, value * 200)
      else c.lineTo(i, value * 200)
    }
    c.strokeStyle = diagonal ? '#a84315' : '#00624a'
    c.setLineDash(diagonal ? [10, 8] : [])
    c.lineWidth = diagonal ? 3 : 5
    c.stroke()
  }
  c.restore()
}
