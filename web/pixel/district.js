import { pixelGrid } from '../../skills/realism-lab/scripts/pixelgrid.mjs'
import { paper, ink, letter } from './paint.js'
import { sunset, cirrus, hills, market } from './sky.js'
import { height, roofs, boxes, camera } from './route.mjs'
import { town, post } from './shingles.js'
import { miso, pose } from './miso.js'

export function district() {
  const road = town(),
    clouds = cirrus(),
    ranges = hills(),
    street = market()
  const skies = new Map()
  const extras = paper(68, 68)
  function render(
    canvas,
    s,
    scale,
    {
      mode = 'output',
      still = false,
      time = s.tick,
      viewX,
      actor,
      guide = false,
      crop = 0,
      detail = true,
    } = {},
  ) {
    const g = canvas.getContext('2d', { alpha: false })
    g.imageSmoothingEnabled = false
    const w = canvas.width,
      h = canvas.height
    const field = Math.ceil(w / scale)
    const ox = viewX ?? camera(s, field)
    const layer = (x) => pixelGrid(x, scale, mode).project
    const foreground = layer(ox),
      toY = layer(0)
    const draw = (img, x, y = 0) => g.drawImage(img, x, y, img.width * scale, img.height * scale)
    const stamps = () => {
      const ctx = extras.getContext('2d')
      ctx.clearRect(0, 0, 68, 68)
      return ctx
    }
    g.save()
    g.translate(0, -crop)
    if (detail) {
      if (!skies.has(field)) {
        if (skies.size > 5) skies.clear()
        skies.set(field, sunset(field))
      }
      draw(skies.get(field), 0)
      function pan(img, factor, flow = 0) {
        const pos = layer((still ? 0 : ox * factor) + flow)
        const span = img.width * scale
        const base = ((pos(0) % span) + span) % span
        for (let x = base - span; x < w; x += span) draw(img, x)
      }
      pan(clouds, 0.036, still ? 0 : time * 0.006)
      pan(ranges, 0.139)
      pan(street, 0.484)
      if (!still) {
        const { box } = ink(g)
        // A few fireflies well behind the running plane.
        for (let i = 0; i < 23; i++) {
          const t = (i * 31 + time) % 289
          const x = (((i * 47 - 0.3 * ox + 6 * Math.sin(i * 0.6 + t * 0.021)) % field) + field) % field
          const y = 129 + 19 * Math.cos(i * 3.69) - t * 0.126
          const z = Math.round(158 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 289)))
          box(
            Math.round(x) * scale,
            Math.round(y) * scale,
            scale,
            scale,
            '#ffd891' + z.toString(16).padStart(2, '0'),
          )
        }
      }
      draw(road, foreground(0))
      for (const [i, b] of boxes.entries()) {
        const x = foreground(b.x)
        if (x < -34 * scale || x > w + 34 * scale) continue
        const q = stamps()
        post(q, 34, 60, s.delivered[i], still ? 0 : time)
        draw(extras, x - 34 * scale, (b.y - 60) * scale)
      }
    } else {
      g.fillStyle = '#412c5d'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#6d8469'
      for (const r of roofs) g.fillRect(foreground(r.x), r.y * scale, (r.end - r.x) * scale, 44 * scale)
    }
    const x = foreground(s.x),
      y = toY(s.y)
    if (s.ground !== null || s.air < 5) {
      g.fillStyle = '#261731a8'
      g.fillRect(x - 10 * scale, y, scale * 19, scale * 2)
    }
    if (s.drop === 0) {
      const sprite = miso(actor || pose(s, still))
      g.save()
      g.translate(x, y)
      if (s.facing < 0) g.scale(-1, 1)
      draw(sprite, -27 * scale, -34 * scale)
      g.restore()
    }
    if (!still) {
      const { box } = ink(g)
      for (const e of s.events) {
        const age = s.tick - e.tick
        if ((e.type === 'land' || e.type === 'jump') && age < 22) {
          const a = age / 22
          for (let j = 0; j < 8; j++) {
            const d = (j % 2 ? 1 : -1) * ((j % 4) + 4 + a * (j + 5))
            box(
              foreground(e.x + d),
              toY(e.y - 2 - a * (2 + ((5 * j) % 9)) + a * a * 4),
              Math.ceil(2 * scale * (1 - a)),
              scale,
              '#ffdb9866',
            )
          }
        }
        if (e.type === 'letter' && age >= 32 && age < 82) {
          const b = boxes[e.id],
            v = (age - 32) / 50
          for (let j = 0; j < 14; j++) {
            const rot = (2 * Math.PI * j) / 14
            const k = (1 - (1 - v) ** 3) * (j % 2 ? 22 : 33)
            const size = scale * (j % 2 === 0 && v < 0.36 ? 2 : 1)
            box(
              foreground(b.x + k * Math.cos(rot)),
              toY(b.y - 23 + k * Math.sin(rot) + 11 * v * v),
              size,
              size,
              j % 2 ? '#fff4a8' : '#ff9556',
            )
          }
        }
        if (e.type === 'letter' && age < 48) {
          const v = age / 48
          const b = boxes[e.id]
          const ax = foreground(e.x + (b.x - e.x) * v)
          const ay = toY(e.y - 17 + (b.y - e.y) * v - 36 * 4 * v * (1 - v))
          const ctx = stamps()
          letter(ctx, 34, 34)
          draw(extras, ax - 34 * scale, ay - 34 * scale)
        }
      }
    }
    if (guide && s.ground !== null && s.ground !== roofs.length - 1) {
      const q = roofs[s.ground],
        left = foreground(q.end - 12)
      g.fillStyle = '#bbffce'
      g.fillRect(left, q.y * scale, 12 * scale, scale * 2)
      for (let i = 0; i < 4; i++) {
        g.fillRect(left + scale * (2 + i), (q.y - 10 - i) * scale, 2 * scale, 2 * scale)
        g.fillRect(left + scale * (8 - i), (q.y - 10 - i) * scale, 2 * scale, 2 * scale)
      }
    }
    g.restore()
    return { x, y, ox, field }
  }
  return render
}
