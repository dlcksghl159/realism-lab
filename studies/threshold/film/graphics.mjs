import { clamp, plan, cut, GATE } from '../../../web/glass/motion.mjs'
import { attempts, ease } from './edit.mjs'
const gold = '#ffc06b',
  paper = '#fff4d6',
  pine = '#0b2926',
  teal = '#80e4bc'
const tau = 2 * Math.PI
const ramp = (t) => ease(clamp(t, 0, 1))
const line = (g, x, y, u, v, color, width = 2) => {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.stroke()
}
const circle = (g, x, y, r, color, mode = 'fill') => {
  g[mode + 'Style'] = color
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  g[mode]()
}
function label(g, text, x, y, size, color = paper, align = 'center', font = 'GText', weight = 600) {
  g.textAlign = align
  g.fillStyle = color
  g.font = weight + ' ' + size + 'px ' + font
  g.fillText(text, x, y)
}
function shade(g, y1, y2, amount = 1) {
  const grad = g.createLinearGradient(0, y1, 0, y2)
  grad.addColorStop(0, 'rgba(3,22,20,' + amount + ')')
  grad.addColorStop(1, 'rgba(3,22,20,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 1920, 1080)
}
function watch(g, x, y, ticks, color) {
  g.save()
  g.translate(x, y)
  circle(g, 0, 0, 58, pine)
  for (let j = 1; j <= 60; j++) {
    const strong = j % 5 === 0
    g.rotate(-tau / 60)
    line(g, 0, -53, 0, strong ? -38 : -46, j <= ticks ? color : '#8ba299', strong ? 4 : 2.25)
  }
  g.rotate((-ticks * tau) / 60)
  circle(g, 0, 0, 6, color)
  line(g, 0, 3, 0, -39, color, 5)
  g.restore()
}
function time(g, x, y, k, color) {
  watch(g, x, y, k, color)
  label(g, '−' + k + '/60 s', x + 80, y + 21, 66, paper, 'left')
}
export function overhead(g, p, sheet) {
  const second = p.i === 6,
    a = attempts[+second],
    color = second ? teal : gold
  const q = second ? ramp(p.u * 1.01) : ramp(p.u * 1.14)
  const k = second ? 1.35 + 0.61 * Math.sin(q * Math.PI * 0.85) : 1.35 + q * 1.02
  // Anchor the gate on the page using the same camera as the overhead drawing.
  const h = 3.91 / (3.91 + 1.12 + (Math.hypot(0.85 * p.t, 0.52) - 0.85 * p.t) * 0.5)
  const y = clamp(0.541 - k * h, 1 - k, 0)
  g.drawImage(sheet, 960 * (1 - k), 1080 * y, 1920 * k, 1080 * k)
  shade(g, 0, 388, 0.96)
  time(g, 144, 129, a.ticks, color)
  // Show the instant of the command in a strip with one mark per tick.
  const left = 724,
    right = 1822,
    s = (right - left) / 60
  const x = right - a.ticks * s
  const now = Math.min(right, right + 60 * p.t * s)
  line(g, left, 128, right, 128, '#f7f2cf8a', 3)
  for (let j = 0; j <= 60; j++) {
    const x = right - j * s
    line(g, x, 129, x, 129 + (j % 5 ? 12 : 24), j % 5 ? '#f5f0c594' : paper, 2.5)
  }
  line(g, x, 76, x, 169, color, 6)
  circle(g, x, 76, 9, color)
  circle(g, now, 128, 15, pine)
  circle(g, now, 128, 10, paper)
  label(g, '0', right, 84, 38)
}
function gap(g, a, x0, x1, ink, u) {
  // Magnify the two corners by exactly the same amount. Let each replay
  // approach its own closest instant from three milliseconds earlier.
  const alpha = ramp((u - 0.28) * 5.6)
  const at = a.at - 0.003 * (1 - ramp(u / 0.348))
  const row = cut(at, a.press)
  const k = 182000,
    x = x0 + 340,
    y = 546
  const point = x + (row.l + GATE) * k
  g.save()
  g.beginPath()
  g.rect(x0, 263, x1 - x0, 484)
  g.clip()
  g.fillStyle = '#103631'
  g.fillRect(x0, 263, x1 - x0, 484)
  const r = plan(at, a.press)
  g.beginPath()
  for (const [i, [a, b]] of r.entries()) {
    g[i ? 'lineTo' : 'moveTo'](x + (a + GATE) * k, y - b * k)
  }
  g.closePath()
  g.fillStyle = '#316e5d'
  g.fill()
  g.strokeStyle = '#90d9b7'
  g.lineWidth = 6
  g.stroke()
  for (let i = -12; i < 18; i++) {
    const q = x + i * k * 0.0002
    line(g, q, 263, q, i % 5 ? 277 : 295, '#f5eaa498', 2)
    line(g, q, 747, q, i % 5 ? 733 : 715, '#f5eaa498', 2)
  }
  g.setLineDash([10, 9])
  line(g, x0, y, x1, y, '#d4e2cdab', 3)
  line(g, x, 263, x, 747, '#fff8ca88', 2.5)
  g.setLineDash([])
  line(g, x0, y, x, y, '#fcbc47', 20)
  line(g, x, y - 27, x, y + 27, '#ffeab5', 7)
  g.globalAlpha = alpha
  line(g, x, y + 68, point, y + 68, ink, 6)
  for (const n of [point, x]) line(g, n, y + 43, n, y + 86, ink, 4)
  circle(g, point, y, 16, pine)
  circle(g, point, y, 10, ink)
  g.restore()
  g.save()
  g.globalAlpha = alpha
  label(
    g,
    (a.gap > 0 ? '+' : '−') + Math.abs(a.gap * 1000).toFixed(3) + ' mm',
    (x1 + x0) / 2,
    879,
    102,
    ink,
  )
  g.restore()
}
export function judge(g, p) {
  g.fillStyle = pine
  g.fillRect(0, 0, 1920, 1080)
  line(g, 960, 275, 960, 881, '#8ca98e72')
  const tick = 182
  line(g, 960 - tick / 2, 167, 960 + tick / 2, 167, paper, 3)
  line(g, 960 - tick / 2, 155, 960 - tick / 2, 179, paper, 3)
  line(g, 960 + tick / 2, 155, 960 + tick / 2, 179, paper, 3)
  label(g, '1 mm', 960, 137, 42)
  for (const [i, a] of attempts.entries()) {
    const x = 85 + 950 * i
    time(g, x + 208, 148, a.ticks, i ? teal : gold)
    gap(g, a, x, x + 800, i ? teal : '#ff9464', p.u)
  }
}
function orange(g) {
  g.save()
  g.translate(109, 141)
  circle(g, 0, 0, 33, gold)
  g.fillStyle = gold
  g.beginPath()
  g.moveTo(1, -40)
  g.quadraticCurveTo(12, -64, 47, -59)
  g.quadraticCurveTo(31, -32, 1, -40)
  g.fill()
  line(g, -2, -23, -18, -54, gold, 7)
  circle(g, -8, -10, 8, pine)
  g.restore()
}
export function title(g, p) {
  const k = ramp((p.u - 0.195) / 0.41)
  const sky = g.createLinearGradient(45, 0, 1198, 0)
  sky.addColorStop(0, '#071d1bea')
  sky.addColorStop(0.55, '#071d1b8c')
  sky.addColorStop(1, '#071d1b00')
  g.save()
  g.globalAlpha = k
  g.fillStyle = sky
  g.fillRect(0, 0, 1920, 1080)
  g.translate(0, 33 * (1 - k))
  orange(g)
  label(g, 'Realism Lab', 168, 162, 64, paper, 'left', 'GText', 670)
  label(g, 'Glasshouse', 65, 341, 155, paper, 'left', 'GDisplay', 450)
  g.restore()
}
