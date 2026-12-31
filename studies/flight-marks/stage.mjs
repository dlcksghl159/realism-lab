// A small indexed-colour renderer. All geometry and artwork here are original.
// The camera sits on the gate. The origin of x is its optical axis.
export const styles = ["Bare", "Two", "Five", "Cut", "Solid", "Reset"]
export const historySeconds = 0.1
export const ink = 10
export const palette = [
  "371738", "5a2250", "80285a", "a73468", "c84677", "e76287", "fa8f99", "ffb49c", "ffc5a1", "fff1c9",
  "ffa34d", "0d222f", "102a36", "133140", "183b46", "1b464d", "245457", "34696a", "57918a", "91bc9e",
  "c19861", "ffd586", "402436", "6b3540", "97463a", "c15e39", "e4833d", "fda643", "ffca62", "ffe39b",
  "2a5058", "37616a", "e36948", "fff6dc",
].map(hex => "#" + hex)
const triples = palette.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)))

export function rgba(frame) {
  const out = new Uint8ClampedArray(frame.pixels.length * 4)
  let k = 0
  for (const id of frame.pixels) {
    const [r, g, b] = triples[id]
    out[k++] = r
    out[k++] = g
    out[k++] = b
    out[k++] = 255
  }
  return out
}

export function gap({s, v, b}, a) {
  return s + v * (Math.min(a, b) - 0.75 * Math.max(0, a - b))
}

export function project(view, g) {
  if (view === "Flat") return {L: -24 * (g + 2), R: -24 * g, h: 24}
  const x = -1 - g, z = 20 + 1.5 * g, d = z * z - 1
  const q = Math.sqrt(x * x + d)
  return {L: 480 * (x * z - q) / d, R: 480 * (x * z + q) / d, h: 480 / Math.sqrt(d)}
}

function wool(u, w) {
  const q = u * u + w * w
  const z = Math.sqrt(Math.max(0, 1 - q))
  const thread = u + 0.23 - 0.37 * w * w + 0.18 * w
  // A curved recessed seam with pale stitches across it.
  if (q < 0.94) {
    const cross = w + 0.19 * thread
    if (Math.abs(thread) < 0.145 && Math.abs(cross - 0.215 * Math.round(cross / 0.215)) < 0.038)
      return w < 0.35 ? 9 : 8
    if (Math.abs(thread) < 0.051) return 1
    if (Math.abs(thread + 0.065) < 0.022) return 6
  }
  const lighting = 0.61 * z - 0.46 * u - 0.64 * w
  if (q > 0.91) return lighting > 0.35 ? 7 : lighting < -0.27 ? 4 : 2
  const fleck = Math.floor(49 * u) + 5 * Math.floor(41 * w)
  if (lighting > 0.84 && (fleck % 5 === 0 || (u + 0.52) ** 2 + (w + 0.57) ** 2 < 0.014)) return 7
  const noise = fleck % 11 === 0 ? 0.12 : fleck % 7 === 0 ? -0.1 : 0
  return Math.min(6, Math.max(0, Math.floor(3.2 + 3.4 * (lighting + noise))))
}

// A leather mitt on a fixed support. Each finger has a welt and two rows of thread.
const fingers = [
  [68, 11, 70, -27, 11], [55, 7, 54, -38, 12], [43, 7, 37, -42, 12],
  [32, 6, 19, -35, 13], [42, 25, 13, 23, 12],
]
function mitt(x, y, fill) {
  if (x < -1 || Math.abs(y) > 108) return fill
  if (x > 87) {
    const dy = y - 33 - 0.30 * (x - 87), radius = 15 + (x - 87) * 0.14
    const stripe = x + 0.27 * dy
    if (Math.abs(dy) < radius) {
      fill = Math.abs(dy) > radius - 2 ? 22 : dy < -8 ? 31 : dy < 1 ? 30 : 13
      if (stripe > 94 && stripe < 114) fill = stripe < 97 || stripe > 111 ? 22 : dy < -7 ? 32 : dy < 2 ? 25 : 24
      if (stripe > 101 && stripe < 105 && Math.abs(dy) < radius - 2) fill = dy < 0 ? 29 : 27
    }
    if (x > 104) return fill
  }
  if (x > 67 && x < 96 && Math.abs(y - 0.38 * (x - 72) - 27) < 14)
    fill = x < 92 ? 22 : 23
  if (x > 54 && x < 88 && Math.abs(y - 0.42 * (x - 64) - 23) < 18) {
    const a = Math.abs(y - 0.42 * (x - 64) - 23)
    fill = a > 15 || x > 85 ? 22 : a > 11 || x > 81 ? 27 : a > 9 ? 24 : 25
    if (x > 74 && x < 77 && a < 9 && Math.floor(y / 3) % 2 === 0) fill = 29
  }
  for (const [ax, ay, bx, by, r] of fingers) {
    const dx = bx - ax, dy = by - ay, m = dx * dx + dy * dy
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / m))
    const px = x - ax - t * dx, py = y - ay - t * dy
    const d2 = px * px + py * py
    if (d2 > r * r) continue
    const d = Math.sqrt(d2), light = px + 1.2 * py
    fill = d > r - 1.7 ? 22 : d > r - 3.6 ? (light < 0 ? 29 : 25) :
      light < -2 ? 28 : light < 2 ? 27 : 26
    if (d > r - 5.8 && d < r - 4 && Math.floor(t * 15) % 2 === 0) fill = 24
    if (t > 0.65 && t < 0.76 && d < r - 2) fill = light < -3 ? 29 : 24
  }
  const a = (x - 46) / 28, d = (y - 4) / 29
  const pocket = a * a + d * d
  if (pocket < 1.04) {
    fill = pocket > 0.93 ? 23 : pocket > 0.77 ? 27 : pocket > 0.57 ? 26 : 25
    if (pocket < 0.49 && a > 0) fill = 24
    if (pocket > 0.67 && pocket < 0.76 && Math.sin(16 * Math.atan2(d, a)) > -0.2) fill = 29
    if (pocket < 0.28 && Math.abs(a) + Math.abs(d) < 0.39) fill = 23
    if (Math.abs(a) + Math.abs(d) < 0.23) fill = 26
  }
  return fill
}

function court(x, y, depth) {
  const d = Math.abs(y)
  const k = depth ? Math.max(0.12, 1 + x / 320) : 1
  const floor = d / k
  let fill = d > 147 ? 11 : d > 102 ? 12 : d > 72 ? 13 : 14
  if (floor >= 60 && floor < 74) fill = 13
  if (floor >= 74 && floor < 76) fill = 16
  if (floor >= 77 && floor < 79 && x % 24 < 4 && x % 24 >= 0) fill = 17
  if (floor >= 94 && floor < 101) fill = 14
  if (floor >= 122 && floor < 125) fill = 15
  if (floor >= 125 && floor < 137) fill = 13
  if (floor >= 137 && floor <= 140) fill = 15
  if (x > -300 && x < -24 && floor > 84 && floor < 119) {
    const lane = ((x / k) % 76 + 76) % 76
    if (lane > 73) fill = 15
  }
  if (d > 82) {
    const i = Math.floor((x + 480) / 43), j = Math.floor((y + 180) / 37)
    const f = (i * i + j * 31 + i * j * 9) % 53
    const dx = Math.abs((x + 480) % 43 - 6 - f % 29)
    const dy = Math.abs((y + 180) % 37 - 5 - (f * 5) % 26)
    if (dx + dy < 1.8 && f < 33) fill = f < 7 ? 19 : 16
    if (f < 4 && dx + dy < 4 && Math.min(dx, dy) < 0.65) fill = 18
  }
  if (Math.abs(x) < 1.1 && d < 85 && (d < 46 || d % 9 < 5)) fill = 21
  if (d > 52 && Math.abs(x) + Math.abs(d - 59) < 7) fill = 21
  if (d > 52 && Math.abs(x) + Math.abs(d - 59) < 3) fill = 13
  if (Math.abs(x) < 11 && d > 76 && d < 84) fill = d < 80 ? 21 : 20
  return mitt(x, y, fill)
}

// Direction is +1 for a rightward finish and −1 for its exact reflection.
// 'gate' is measured from the left edge of the actual image in final pixels.
export function createStage({view, width, direction, shift}) {
  const height = width * 9 / 16, scale = width / 640, mid = height / 2
  const gate = direction === 1 ? width * 0.75 + shift : width * 0.25 - shift
  const pixels = new Uint8Array(width * height)
  for (let row = 0; row < height; ++row)
    for (let col = 0; col < width; ++col)
      pixels[row * width + col] = court(direction * (col + 0.5 - gate) / scale, (row - mid) / scale, view === "Depth")
  return {width, height, direction, gate, scale, view, mid, pixels}
}

function sweep(view, shot, style, a, ball) {
  const end = style === "Reset" && a <= shot.b ? Math.min(shot.b, a + historySeconds) : a + historySeconds
  const poses = [ball, project(view, gap(shot, end))]
  if (shot.b > a && shot.b < end) poses.push(project(view, gap(shot, shot.b)))
  return {left: Math.min(...poses.map(p => p.L)), right: Math.max(...poses.map(p => p.R))}
}

function stripe(style, y, h) {
  if (style === "Bare") return false
  const level = Math.abs(y / h)
  if (style === "Solid") return level <= 0.56 + 1e-12
  if (Math.abs(level - 0.5) <= 0.06 + 1e-12) return true
  return style !== "Two" && (level <= 0.06 + 1e-12 || Math.abs(level - 0.25) <= 0.06 + 1e-12)
}

// Full frames for image comparisons. Earlier frames may omit static rows only.
// Pixel readers receive no object coordinates, motion, style or event data.
export function paint(stage, shot, style, a = 0, full = true) {
  const {width, height, direction, gate, scale, view} = stage
  const mid = full ? stage.mid : Math.ceil(27 * scale)
  const rows = full ? height : 2 * mid + 1
  const start = (stage.mid - mid) * width
  const pixels = stage.pixels.slice(start, start + width * rows)
  const p = project(view, gap(shot, a)), {left, right} = sweep(view, shot, style, a, p)
  const center = (p.R + p.L) / 2, radius = (p.R - p.L) / 2
  const first = Math.floor(gate + direction * scale * (direction > 0 ? left : right)) - 1
  const last = Math.ceil(gate + direction * scale * (direction > 0 ? right : left)) + 1
  const extent = Math.ceil(p.h * scale)
  const facing = a <= shot.b ? 1 : -1
  for (let j = -extent; j <= extent; ++j) {
    const y = j / scale, w = y / p.h, line = stripe(style, y, p.h)
    for (let col = Math.max(0, first); col <= Math.min(width - 1, last); ++col) {
      const x = direction * (col + 0.5 - gate) / scale
      const u = (x - center) / radius, i = (mid + j) * width + col
      if (u * u + w * w <= 1 + 1e-12 && (style !== "Cut" || facing * u >= -0.4 - 1e-12))
        pixels[i] = wool(u, w)
      else if (line && x >= left - 1e-12 && x <= right + 1e-12) pixels[i] = ink
    }
  }
  return {width, height: rows, mid, view, gate, direction, scale, pixels}
}
