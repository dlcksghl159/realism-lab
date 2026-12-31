/** A small CPU drawing for contexts without WebGL 2. Use the actual cut camera,
 * print and ideal rings. This leaves out the set, lens blur and studio lighting.
 */
import { paintedPaper } from '../petals.mjs'
import { photograph } from '../score.mjs'
import { areas, facets, audience, scrimZ, rad, top } from '../profile.mjs'
import { diagramSpan } from '../room/index.mjs'

function lens(o, field) {
  const { width: w, height: h, camera, zoom } = o
  const flat = camera === 'diagram'
  let center = [0, flat ? 0 : (top + field.bottom) / 2, 0]
  let sight = audience(o.yaw, o.pitch)
  let distance = 1150, span = flat ? diagramSpan(w, h, zoom) : Math.max(365, 454 * w / h) / zoom
  if (camera === 'shot') {
    const { eye: e, look: t, lens } = photograph(o.frame)
    center = [t[0], t[2], -t[1]]
    const dx = e[0] - t[0], dy = e[2] - t[2], dz = t[1] - e[1]
    distance = Math.hypot(dx, dy, dz)
    span = distance * 36 / lens
    const deg = 180 / Math.PI
    sight = audience(Math.atan2(dx, dz) * deg, Math.asin(dy / distance) * deg)
  }
  function project(x, y, z) {
    x -= center[0]
    y -= center[1]
    z -= center[2]
    const dot = ([a, b, c]) => a * x + b * y + c * z
    const dist = distance - (sight.x * x + sight.y * y + sight.z * z)
    const k = w / span * (flat ? 1 : distance / dist)
    return { x: w / 2 + k * dot(sight.right), y: h / 2 - k * dot(sight.up), d: dist }
  }
  return { project, scale: w / span }
}

export function drawing(canvas) {
  const ctx = canvas.getContext('2d')
  const page = paintedPaper(1536)
  const ink = page.getContext('2d').getImageData(0, 0, page.width, page.height).data
  let image, depth
  function draw(o, field) {
    const { project, scale } = lens(o, field)
    const { width: w, height: h, lamp, screen } = o
    if (!image || w !== canvas.width || h !== canvas.height) {
      canvas.width = w
      canvas.height = h
      image = ctx.createImageData(w, h)
      depth = new Float32Array(w * h)
    }
    image.data.fill(0)
    depth.fill(Infinity)
    const pixels = image.data
    const at = (a, r, y) => project(r * Math.sin(a), y, r * Math.cos(a))
    const face = (a, b, c, material) => {
      const low = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x) - .5))
      const high = Math.min(w - 1, Math.floor(Math.max(a.x, b.x, c.x) - .5))
      const first = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y) - .5))
      const last = Math.min(h - 1, Math.floor(Math.max(a.y, b.y, c.y) - .5))
      const bx = b.x - a.x, by = b.y - a.y
      const cx = c.x - a.x, cy = c.y - a.y
      const det = bx * cy - by * cx
      if (Math.abs(det) < 1e-6) return
      for (let y = first; y <= last; y++) {
        const dy = y + .5 - a.y
        for (let x = low; x <= high; x++) {
          const dx = x + .5 - a.x
          const l = (dx * cy - dy * cx) / det, m = (dy * bx - dx * by) / det
          const n = 1 - l - m
          if (l < -1e-7 || m < -1e-7 || n < -1e-7) continue
          const i = y * w + x
          const d = n * a.d + l * b.d + m * c.d
          if (d > depth[i]) continue
          depth[i] = d
          const u = n * a.u + l * b.u + m * c.u
          const v = n * a.v + l * b.v + m * c.v
          const k = n * a.k + l * b.k + m * c.k
          const p = i * 4
          if (material === 0) {
            const map = 4 * (Math.min(page.width - 1, Math.max(0, u | 0)) +
              page.width * Math.min(page.height - 1, Math.max(0, v | 0)))
            const band = v * 14 / page.height
            const rib = Math.abs(band - Math.round(band))
            const line = rib < .043 ? .57 : 1
            const tone = line * k
            pixels[p] = ink[map] * tone * (.49 + .84 * lamp) + 10
            pixels[p + 1] = ink[map + 1] * tone * (.53 + .54 * lamp) + 3
            pixels[p + 2] = ink[map + 2] * tone * (.59 + .31 * lamp) + 4
          } else {
            const tint = material === 1 ? 1 : .24
            pixels[p] = 13 + 199 * k * tint
            pixels[p + 1] = 9 + 120 * k * tint
            pixels[p + 2] = 12 + 53 * k * tint
          }
          pixels[p + 3] = 255
        }
      }
    }
    const count = 96
    function strip(a, b, light, kind = 0) {
      let prev, next
      for (let j = 0; j <= count; j++) {
        const angle = Math.PI * (2 * j / count - 1) + rad(o.turn)
        const shade = .5 + .5 * Math.cos(angle + .8)
        const k = kind ? .38 + .48 * shade + .95 * shade ** 25 :
          light * (.68 + .23 * shade + .05 * Math.cos(angle * 2 + 2))
        const point = (r) => {
          const p = at(angle, r.r, r.y)
          p.u = j * page.width / count
          p.v = r.v * page.height / 14
          p.k = k
          return p
        }
        const pa = point(a), pb = point(b)
        if (j) {
          face(prev, next, pa, kind)
          face(pa, next, pb, kind)
        }
        prev = pa
        next = pb
      }
    }
    for (const f of facets(field.rings)) strip(f.a, f.b, 1 + .22 * f.ny)
    for (const end of [field.rings[0], field.rings.at(-1)]) {
      const dy = end === field.rings[0] ? 1 : -1
      const rim = (y, r) => ({ y: end.y + dy * y, r: end.r + r, v: 0 })
      strip(rim(-.3, 1.3), rim(1.6, 1.6), 1, 1)
      strip(rim(1.6, 1.2), rim(11.6, 1.2), 1, 2)
      strip(rim(11.6, 1.2), rim(13.4, .4), 1, 1)
      strip(rim(13.4, .4), rim(13.4, -4), 1, 2)
    }
    ctx.putImageData(image, 0, 0)
    ctx.globalCompositeOperation = 'destination-over'
    const line = (p, q, stroke, weight = 1) => {
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(q.x, q.y)
      ctx.strokeStyle = stroke
      ctx.lineWidth = weight * scale
      ctx.stroke()
    }
    const knot = project(0, top + 111, 0)
    for (const a of [-.78, .96, Math.PI]) {
      line(at(a + rad(o.turn), field.rings[0].r - 8, top + 9), knot, '#957155', 1.3)
    }
    line(knot, project(0, top + 720, 0), '#806554', 3.4)
    const thread = project(0, field.bottom - 31, 0)
    line(project(0, field.bottom - 6, 0), thread, '#c55d45', 3)
    for (let i = -5; i <= 5; i++) {
      line(thread, project(i, field.bottom - 64 - 2 * Math.sin(i), i * .6),
        i % 2 === 0 ? '#c34c2c' : '#992c28', 1.4)
    }
    const wash = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .58)
    wash.addColorStop(0, '#285069')
    wash.addColorStop(1, '#0b151e')
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
    if (screen) {
      const edge = (i, sign) => {
        const x = (i / 80 - .5) * areas.width
        return project(x, sign * areas.height / 2, scrimZ(x, screen.bow, screen.standOff))
      }
      ctx.beginPath()
      // Seen edge-on, the two halves of a bowed panel project over one another.
      const end = o.yaw === 90 ? 40 : 80
      for (const sign of [1, -1]) for (let j = 0; j <= end; j++) {
        const p = edge(sign > 0 ? j : end - j, sign)
        ctx.lineTo(p.x, p.y)
      }
      ctx.closePath()
      ctx.fillStyle = 'rgba(117,147,149,.66)'
      ctx.fill()
      ctx.strokeStyle = '#d2aa76'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }
  return { draw }
}
