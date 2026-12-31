// All drawing coordinates, stitch lengths and shadow offsets are in millimetres.
export const tau = 2 * Math.PI
export const clamp = t => Math.max(0, Math.min(t, 1))
export function smooth(t) {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}

export function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
}

// Continuous noise at several scales keeps a knot, fibre or lacquer bloom in the
// same spot when the canvas is resized.
export function noiseField(seed) {
  const rand = random(seed)
  const field = Float32Array.from({ length: 256 * 256 }, () => rand() * 2 - 1)
  return function sample(x, y) {
    const u = Math.floor(x), v = Math.floor(y)
    const i = u & 255, j = (u + 1) & 255, k = (v & 255) << 8, l = ((v + 1) & 255) << 8
    const a = x - u, b = y - v
    return (field[k + i] * (1 - a) + field[k + j] * a) * (1 - b)
         + (field[l + i] * (1 - a) + field[l + j] * a) * b
  }
}

export function surface(w, h) {
  const canvas = typeof document === 'undefined'
    ? new OffscreenCanvas(w, h) : document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d')
}

export function pose(c, x, y, angle = 0) {
  c.save()
  c.translate(x, y)
  if (angle) c.rotate(angle)
}

function stops(g, colors) {
  colors.forEach((v, i) => {
    if (Array.isArray(v)) g.addColorStop(v[0], v[1])
    else g.addColorStop(i / (colors.length - 1), v)
  })
  return g
}

export function linear(c, x, y, u, v, ...colors) {
  return stops(c.createLinearGradient(x, y, u, v), colors)
}

export function radial(c, x, y, r, ...colors) {
  return stops(c.createRadialGradient(x, y, 0, x, y, r), colors)
}

export function brass(c, angle = 0, x = 0, y = 0) {
  return stops(c.createConicGradient(-Math.PI * .81 - angle, x, y), [
    '#ffe0a0', [.06, '#ad642d'], [.13, '#e4ae60'], [.18, '#96602d'],
    [.24, '#5f4024'], [.32, '#b87936'], [.39, '#754126'], [.48, '#e5a955'],
    [.51, '#ffe19e'], [.56, '#b67739'], [.62, '#70412a'], [.71, '#a97847'],
    [.79, '#754125'], [.87, '#d89b4c'], [.94, '#94532b'], '#ffe0a0'
  ])
}

export function circle(x, y, r) {
  const p = new Path2D()
  p.arc(x, y, r, 0, tau)
  return p
}

export function fill(c, p, paint) {
  c.fillStyle = paint
  c.fill(p)
}

export function stroke(c, p, paint, width) {
  c.strokeStyle = paint
  c.lineWidth = width
  c.stroke(p)
}

export function dot(c, x, y, r, paint) {
  fill(c, circle(x, y, r), paint)
}

export function ring(c, r, width, paint) {
  stroke(c, circle(0, 0, r), paint, width)
}

export function segment(c, x, y, u, v, paint, width) {
  const p = new Path2D()
  p.moveTo(x, y)
  p.lineTo(u, v)
  stroke(c, p, paint, width)
}

// Canvas shadows use device pixels even inside a rotated or scaled drawing.
export function shade(c, p, blur, x, y, color = '#140b12bc', width = 0) {
  const { a, b } = c.getTransform()
  const scale = Math.hypot(a, b)
  c.save()
  c.shadowColor = color
  c.shadowOffsetX = x * scale
  c.shadowOffsetY = y * scale
  c.shadowBlur = blur * scale
  if (width) stroke(c, p, color, width)
  else fill(c, p, color)
  c.restore()
}

export function screw(c, x, y, r, angle) {
  pose(c, x, y)
  dot(c, 0, 0, r, '#42231b')
  dot(c, 0, 0, r * .89, radial(c, -.33 * r, -.4 * r, 1.55 * r,
    '#fff1bd', '#dda65b', '#92572c', '#65341d', '#e1a765'))
  c.rotate(angle)
  segment(c, -.74 * r, r * .09, .74 * r, r * .09, '#ffe89bac', r * .28)
  segment(c, -.74 * r, 0, .74 * r, 0, '#492319', r * .21)
  c.restore()
}
