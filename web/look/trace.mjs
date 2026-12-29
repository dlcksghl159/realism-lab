import { radial } from '../../skills/realism-lab/scripts/look.mjs'
export const MAX = 8192,
  bytes = 2 ** 20
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const methods = ['radial', 'axes', 'cut', 'twice']
const tau = 2 * Math.PI

export function mapped(x, y, { inner, outer, power }, method) {
  const once = (a, b) => radial(a, b, inner, outer, power)
  if (method === 'radial') return once(x, y)
  if (method === 'twice') return once(...once(x, y))
  if (method !== 'axes' && method !== 'cut') throw new RangeError('Unknown mapping')
  const axis = (c) => (method === 'axes' ? once(c, 0)[0] : Math.abs(c) < inner ? 0 : c)
  const u = axis(x),
    v = axis(y),
    r = Math.max(1, Math.hypot(u, v))
  return [u / r, v / r]
}

export function measure(points, prefs, method) {
  const data = {
    rows: [],
    peak: null,
    loss: 0,
    moving: 0,
    stopped: 0,
    reach: Array(8).fill(0),
    input: 0,
    output: 0,
  }
  for (const point of points) append(data, point, prefs, method)
  return data
}
export function append(data, [x, y], prefs, method) {
  const [u, v] = mapped(x, y, prefs, method)
  const src = Math.hypot(x, y),
    dst = Math.hypot(u, v)
  const angle = dst > 0 ? (Math.atan2(x * v - y * u, x * u + y * v) * 360) / tau : null
  if (src > 0) {
    if (!dst) data.stopped++
    else {
      data.peak = Math.max(data.peak ?? 0, Math.abs(angle))
      data.moving++
    }
    if (src > prefs.inner && !dst) data.loss++
    const i = (Math.floor((Math.atan2(y, x) * 8) / tau + 0.5) + 8) % 8
    data.reach[i] = Math.max(data.reach[i], src)
  }
  data.input = Math.max(data.input, src)
  data.output = Math.max(data.output, dst)
  data.rows.push({ x, y, u, v, src, dst, angle })
}

export function example(name) {
  const n = name === 'ledge' ? 41 : name === 'spiral' ? 720 : 360
  return Array.from({ length: n }, (_, i) => {
    const f = i / (n - 1)
    if (name === 'ledge') return [0.65, (i - 20) * 0.005]
    let a = (tau * i) / n,
      r = 0.25
    if (name === 'spiral') {
      a = f * tau * 3.15 - 0.15
      r = 0.045 + f * 0.93
    } else if (name === 'rim') r = 0.9 - 0.1 * Math.cos(a)
    else if (name === 'drift') r = 0.055 + 0.021 * Math.sin(a * 13) + 0.008 * Math.cos(a * 39)
    else if (name !== 'circle') throw new RangeError('Unknown path')
    return [r * Math.cos(a) + (name === 'drift' ? 0.05 : 0), r * Math.sin(a)]
  })
}

export function traceCSV(points, settings, method) {
  const lines = measure(points, settings, method).rows.map(({ x, y, u, v }, i) =>
    [i, x, y, u, v].join(','),
  )
  return ['step,x,y,out_x,out_y', ...lines, ''].join('\r\n')
}

function number(raw, i) {
  const s = raw.trim()
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d{1,3})?$/.test(s) || !Number.isFinite(Number(s)))
    throw new Error('Expected numbers on line ' + i + '.')
  return Number(s)
}

// Parse an ordered trace, never infer time or a polling rate.
export function parseCSV(text) {
  if (text.length > bytes) throw new Error('Use a CSV up to 1 MiB.')
  const lines = text
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r\n?|\n/)
  const header = lines[0]
    .toLowerCase()
    .split(',')
    .map((s) => s.trim())
    .join(',')
  const start = header === 'x,y' ? 0 : header === 'step,x,y,out_x,out_y' ? 1 : -1
  if (start < 0) throw new Error('Use the header x,y or a Stick Check export.')
  if (lines.length < 2 || lines.length > MAX + 1) throw new Error('Include 1 to 8,192 readings.')
  return lines.slice(1).map((line, i) => {
    const fields = line.split(',')
    if (fields.length !== (start ? 5 : 2))
      throw new Error('Check the column count on line ' + (i + 2) + '.')
    const values = fields.map((s) => number(s, i + 2))
    if (start && values[0] !== i) throw new Error('Keep step numbers in order from zero.')
    const [x, y] = values.slice(start)
    if (values.slice(start).some((v) => Math.abs(v) > 1))
      throw new Error('Use −1 to 1 per axis on line ' + (i + 2) + '.')
    return [x, y]
  })
}
