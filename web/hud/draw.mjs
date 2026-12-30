import { clamp, check } from './measure.mjs'

// The clean image and the foreground control are separate layers.
// The time control is a diagram inside the measured bounds.
function shape(c, x, y, w, h, r = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}
function rule(c, x, y, a, b) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(a, b)
  c.stroke()
}
function control(c, box, time, art) {
  const { x, y, width: w, height: h } = box
  c.save()
  c.translate(x, y)
  if (art) {
    c.drawImage(art, 0, 0, w, h)
  } else {
    shape(c, 0, 0, w, h, Math.min(5, h * 0.13, w * 0.13))
    c.fillStyle = 'rgba(9,34,30,.92)'
    c.fill()
    c.clip()
    c.lineWidth = 1
    c.strokeStyle = '#d8ddba9e'
    c.stroke()
    const gold = '#ffd382',
      white = '#fffbea'
    c.fillStyle = gold
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (!time || w < 4 * h) {
      const size = Math.min(h * 0.43, w * 0.29, 42)
      c.font = 'bold ' + size + 'px Arial, sans-serif'
      c.fillText('HUD', w / 2, h / 2)
    } else {
      const k = Math.min(h / 48, w / 286)
      c.translate(0, h / 2)
      c.scale(k, k)
      const length = w / k
      c.strokeStyle = gold
      c.lineWidth = 1.6
      c.beginPath()
      c.moveTo(17, 8)
      c.lineTo(17, -7)
      c.bezierCurveTo(21, -10, 25, -5, 30, -7)
      c.lineTo(30, 2)
      c.bezierCurveTo(25, 4, 21, -1, 17, 2)
      c.stroke()
      c.strokeStyle = '#e7e5d44c'
      rule(c, 44, -19, 44, 19)
      c.strokeStyle = white
      c.lineWidth = 1.5
      c.lineJoin = 'round'
      for (const [x, flip] of [
        [66, 1],
        [length - 24, -1],
      ]) {
        c.save()
        c.translate(x, 0)
        c.scale(flip, 1)
        rule(c, -8, -7, -8, 7)
        c.beginPath()
        c.moveTo(-4, 0)
        c.lineTo(7, -7)
        c.lineTo(7, 7)
        c.closePath()
        c.stroke()
        c.restore()
      }
      const start = 93,
        end = length - 109,
        thumb = start + ((end - start) * time) / 11200
      c.lineWidth = 5
      c.lineCap = 'round'
      c.strokeStyle = '#acb6a6'
      rule(c, start, 0, end, 0)
      c.strokeStyle = gold
      rule(c, start, 0, thumb, 0)
      c.beginPath()
      c.arc(thumb, 0, 7.2, 0, Math.PI * 2)
      c.fill()
      c.font = 'bold 13px monospace'
      c.fillText((time / 1000).toFixed(3) + 's', length - 76, 0.5)
    }
  }
  c.restore()
}
function guides(c, spot, box, step, state, margin) {
  const { x, y, radius: r } = spot,
    { x: l, y: t, width: w, height: h } = box
  const right = l + w,
    bottom = t + h
  const u = clamp(x, l, right),
    v = clamp(y, t, bottom)
  const color = state.warning ? '#ff9167' : '#dbff73'
  const ink = '#081a19'
  c.save()
  const stroke = (shape, color, thickness = 2) => {
    shape()
    c.strokeStyle = ink
    c.lineWidth = (thickness + 2.3) * step
    c.stroke()
    c.strokeStyle = color
    c.lineWidth = thickness * step
    c.stroke()
  }
  const circle = (radius) => () => {
    c.beginPath()
    c.arc(x, y, radius, 0, Math.PI * 2)
  }
  stroke(() => shape(c, l, t, w, h), '#fff9df', 1.4)
  if (margin > 0) {
    c.setLineDash([3 * step, 4 * step])
    stroke(circle(r + margin), color, 1)
    c.setLineDash([])
  }
  if (state.gap > 0) {
    const theta = Math.atan2(v - y, u - x)
    stroke(
      () => {
        c.beginPath()
        c.moveTo(x + r * Math.cos(theta), y + r * Math.sin(theta))
        c.lineTo(u, v)
      },
      color,
      2,
    )
  }
  if (state.gap < 0) {
    c.save()
    c.beginPath()
    c.rect(l, t, w, h)
    c.clip()
    circle(r)()
    c.fillStyle = '#ff572988'
    c.fill()
    c.restore()
  }
  stroke(circle(r), color, 2.1)
  c.lineCap = 'round'
  stroke(
    () => {
      c.beginPath()
      const a = 3.45 * step
      c.moveTo(x - a, y)
      c.lineTo(x + a, y)
      c.moveTo(x, y - a)
      c.lineTo(x, y + a)
    },
    color,
    1.5,
  )
  stroke(
    () => shape(c, right - 4 * step, bottom - 4 * step, 8 * step, 8 * step, 1 * step),
    '#fff9df',
    1.5,
  )
  c.fillStyle = ink
  c.fill()
  c.restore()
}
export function draw(canvas, session, frame, layout, marks, cssWidth) {
  const c = canvas.getContext('2d'),
    { data, images, art } = session
  const box = data.layouts[layout],
    spot = data.poses[frame]
  c.save()
  c.scale(canvas.width / data.width, canvas.height / data.height)
  c.imageSmoothingQuality = 'high'
  c.fillStyle = '#1e302b'
  c.fillRect(0, 0, data.width, data.height)
  c.drawImage(images[frame], 0, 0, data.width, data.height)
  control(c, box, spot.time, art)
  if (marks) guides(c, spot, box, data.width / cssWidth, check(data, frame, layout), data.margin)
  c.restore()
}
export function thumb(input) {
  const c = document.createElement('canvas')
  c.width = 200
  c.height = 112
  const k = Math.min(c.width / input.width, c.height / input.height)
  const w = input.width * k,
    h = input.height * k
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#142c27'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(input, (c.width - w) / 2, (c.height - h) / 2, w, h)
  return c.toDataURL()
}
