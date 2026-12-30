// Geometry for the 384 × 352 drawing. No artwork or measurements are loaded at runtime.
const Pilot = (() => {
  const rad = Math.PI / 180
  const pins = [[28, 9], [47, 13], [34, 28]]
  const paint = [37, 17]
  const witness = [33, 21]
  const keys = [0, 14, 20, 30, 42]
  const sub = ([x, y], [u, v]) => [x - u, y - v]
  const dist = (a, b) => Math.hypot(...sub(a, b))
  const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t)
  function weights (p, triangle) {
    // Areas on the frontal drawing. Only the three pins enter the fit later.
    const area = ([x, y], [u, v]) => x * v - u * y
    const r = triangle.map((a, i) => area(sub(triangle[(i + 1) % 3], p), sub(triangle[(i + 2) % 3], p)))
    return r.map(v => v / (r[0] + r[1] + r[2]))
  }
  const bind = (u, v) => [u, v, 82 * Math.sqrt(Math.max(0, 1 - (u / 86) ** 2 - (v / 111) ** 2))]
  function pose (index, dent = false) {
    const [yaw, lift, dx, dy, smile, puff, lid, brow, lips, swing] = PILOT_KEYS[index]
    const cx = 174 + dx, cy = 159 + dy
    const ca = Math.cos(yaw * rad), sa = Math.sin(yaw * rad)
    const cb = Math.cos(lift * rad), sb = Math.sin(lift * rad)
    const point = (x, y, z) => [cx + x * ca + z * sa, cy + y * cb - (z * ca - x * sa) * sb]
    const material = (x, y) => {
      const u = Math.abs(x)
      const a = smile * Math.exp(-(((u - 37) / 30) ** 2 + ((y - 23) / 25) ** 2))
      const b = puff * Math.exp(-(((u - 39) / 24) ** 2 + ((y - 24) / 21) ** 2))
      const r2 = (x - paint[0]) ** 2 + (y - paint[1]) ** 2
      const d = dent ? smile * Math.max(0, 1 - r2 / 25) ** 2 : 0
      return [x + Math.sign(x) * (2.8 * a + 3.1 * b), y - 6 * a + 2 * b - 2.25 * d,
        bind(x, y)[2] + 2 * a + 9 * b - .65 * d]
    }
    const skin = (x, y) => point(...material(x, y))
    return { index, dent, yaw, lift, cx, cy, ca, sa, cb, sb, smile, puff, lid, brow, lips, swing, point, skin, material }
  }
  function mark (f, method, address = paint) {
    const target = f.skin(...address)
    const triangle = method === 'inset' ? pins.map(p => mix(p, paint, .5)) :
      method === 'pins' || method === 'crease' ? pins : []
    const anchors = triangle.map(p => f.skin(...p))
    let ink = target
    if (method === 'pivot') ink = [f.cx + address[0], f.cy + address[1]]
    if (method === 'skull') ink = f.point(...bind(...address))
    if (method === 'keys') {
      const high = keys.find(k => k > f.index) ?? 42
      const low = keys[keys.indexOf(high) - 1]
      const contact = i => pose(i, f.dent).skin(...address)
      ink = mix(contact(low), contact(high), (f.index - low) / (high - low))
    }
    if (anchors.length) {
      if (method === 'crease') {
        const [x, y, z] = f.material(...pins[2])
        anchors[2] = f.point(x + 9 * f.smile, y - 10 * f.smile, z + 3 * f.smile)
      }
      const w = weights(address, triangle)
      ink = [0, 1].map(j => anchors.reduce((s, p, k) => s + p[j] * w[k], 0))
    }
    return { ink, target, anchors, error: dist(ink, target) }
  }

  function eye (f, side, rule, aim) {
    const { point, smile, puff, lid, brow } = f
    const yaw = 26 * rad
    const pitch = { upper: 6, lower: -8, high: 21 }[aim] * rad
    const hub = point(side * 32, -13, 58)
    const iris = {
      x: hub[0] + 17.5 * Math.sin(yaw) * Math.cos(pitch), y: hub[1] - 17.5 * Math.sin(pitch),
      ax: 9.1 * Math.cos(yaw), bx: 9.1 * Math.sin(yaw) * Math.sin(pitch), by: 9.1 * Math.cos(pitch)
    }
    const edge = t => {
      const x = side * (12 + 40 * t)
      const z = 78 - 14 * (rule === 'plane' ? t : t * t)
      const h = (4 * t * (1 - t)) ** .85
      const v = -11 - 4 * t - 1.5 * smile + 3.2 * h * (1 - lid)
      const a = point(x, v - (10.4 + .9 * brow - 1.2 * smile + .8 * puff) * h * lid, z)
      const b = point(x, v + (6.4 - 3.5 * smile + 1.2 * puff) * h * lid, z)
      return [a[0], a[1], b[1]]
    }
    const upper = [], lower = []
    for (let i = 0; i <= 80; i++) {
      const [x, a, b] = edge(i / 80)
      upper.push([x, a])
      lower.push([x, b])
    }
    // Midpoint integration in a curved lid coordinate. The independent replay uses screen columns.
    let visible = 0, white = 0, previous = upper[0][0]
    const { ax, bx, by } = iris
    const radius = Math.hypot(ax, bx)
    const n = 1536
    for (let i = 0; i < n; i++) {
      const [x, a, b] = edge((i + .5) / n)
      const u = (i + 1) / n
      const end = upper[0][0] + u * (side * 40 * f.ca - 14 * f.sa * (rule === 'plane' ? 1 : u))
      const dx = Math.abs(end - previous)
      previous = end
      const t = (x - iris.x) / radius
      const middle = iris.y + by * bx / radius * t
      const dy = by * ax / radius * Math.sqrt(Math.max(0, 1 - t * t))
      const inside = Math.max(0, Math.min(b, middle + dy) - Math.max(a, middle - dy))
      visible += inside * dx
      if (t * side <= 0) white += (b - a - inside) * dx
    }
    return { side, iris, upper, lower, visible: 100 * visible / (Math.PI * ax * by),
      white, width: Math.abs(upper[0][0] - upper.at(-1)[0]) }
  }
  return { pose, mark, eye, paint, witness, mix, sub, dist }
})()
