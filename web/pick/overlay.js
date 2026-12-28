import { area, ink, cream, ochre } from './scene.js'
const tau = 2 * Math.PI
function line(c, path, b, w) {
  c.lineWidth = w
  c.strokeStyle = b
  c.stroke(path)
}
function round(x, y, r) {
  const p = new Path2D()
  p.arc(x, y, r, 0, tau)
  return p
}
function frame(c, base, list, pt, chosen, show, weight) {
  c.drawImage(base, 0, 0, 360, 270)
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const wanted = pt.intent
  const miss = wanted && wanted !== chosen
  const color = miss ? '#ff613c' : ochre
  function rim(r, col, w) {
    const p = area(r)
    line(c, p, '#121615ee', (w + 2.25) * weight)
    line(c, p, col, w * weight)
  }
  if (miss && wanted !== 'blank') for (const r of list) if (r.id === wanted) rim(r, ochre, 2.15)
  if (chosen !== null)
    for (const r of list)
      if (r.id === chosen) {
        rim(r, color, 3.1)
        c.fillStyle = miss ? 'rgba(244,57,8,.24)' : '#ffde502d'
        c.fill(area(r))
      }
  const { x, y } = pt
  if (show) {
    const p = round(x, y, 16)
    c.fillStyle = 'rgba(255,248,224,.10)'
    c.fill(p)
    line(c, p, '#131c1dcd', 1.68 * weight)
    c.setLineDash([2.3 * weight, 2.2 * weight])
    line(c, p, '#fff9eb', 1 * weight)
    c.setLineDash([])
  }
  c.translate(x, y)
  c.scale(weight, weight)
  const cross = new Path2D('M-10 0h5M10 0h-5M0 -10v5M0 10v-5')
  line(c, cross, ink, 2.7)
  line(c, cross, '#fffdfa', 1.32)
  const point = round(0, 0, 2.1)
  line(c, point, ink, 2.7)
  line(c, point, 'white', 1.64)
  c.fillStyle = '#f24f1c'
  c.fill(point)
  c.restore()
}
export function draw(ctx, base, list, pt, chosen, radius, lens, narrow) {
  ctx.save()
  ctx.scale(ctx.canvas.width / 360, ctx.canvas.height / 270)
  frame(ctx, base, list, pt, chosen, radius, narrow ? 1.3 : 1)
  if (lens) {
    const r = 44,
      x = pt.x < 180 ? 302 : 58,
      y = pt.y < 135 ? 213 : 57
    const p = round(x, y, r)
    ctx.save()
    ctx.shadowBlur = 13
    ctx.shadowColor = '#000a10c2'
    ctx.shadowOffsetY = 6
    ctx.fillStyle = ink
    ctx.fill(p)
    ctx.restore()
    line(ctx, p, ink, 6)
    line(ctx, p, cream, 3.7)
    ctx.save()
    ctx.clip(p)
    ctx.translate(x, y)
    ctx.scale(2.52, 2.52)
    ctx.translate(-pt.x, -pt.y)
    frame(ctx, base, list, pt, chosen, radius, 0.61)
    ctx.restore()
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.roundRect(x - 16, y + 34, 32, 14, 5)
    ctx.fill()
    ctx.fillStyle = cream
    ctx.font = 'bold 8.5px Body, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('2.5×', x, y + 44.3)
  }
  ctx.restore()
}
