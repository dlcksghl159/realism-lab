// Integer source pixels. The lens uses the full original RGB triplet.
// Keep the reference and inspected views on the SAME frame.
export const methods = ['ordinary', 'D1', 'G1', 'D2', 'G2', 'alarm']
export const box = (value, lo, hi) => Math.max(lo, Math.min(value, hi))
export const pointFrom = (x, y, w) => ({
  x: box(Math.floor(x * w), 0, w - 1),
  y: box(Math.floor(y * w), 0, w - 1),
})
export const centered = (p, w, v) => pointFrom((p.x + 0.5) / w, (p.y + 0.5) / w, v)
export const cropAt = (p, size) => {
  // 23x11 for the native small portrait and 69x33 for the larger one.
  const width = (23 * size) / 96,
    height = (11 * size) / 96
  return {
    x: box(p.x - Math.floor(width / 2), 0, size - width),
    y: box(p.y - Math.floor(height / 2), 0, size - height),
    width,
    height,
  }
}

export function scanFrame(picture, guide) {
  const { width, height, data } = picture
  if (width !== guide.width || height !== guide.height) throw RangeError('Match the image sizes')
  let total = 0,
    peak = 0,
    choice = null
  for (let i = 0; i < data.length; i += 4) {
    const diff = Math.max(
      Math.abs(data[i] - guide.data[i]),
      Math.abs(data[i + 1] - guide.data[i + 1]),
      Math.abs(data[i + 2] - guide.data[i + 2]),
    )
    if (diff > 0) total++
    if (diff > peak) {
      peak = diff
      choice = { x: (i / 4) % width, y: Math.floor(i / 4 / width) }
    }
  }
  return { total, peak, choice }
}

export const difference = (v, w) => Math.max(...v.map((n, i) => Math.abs(n - w[i])))
export const sampleAt = (data, p) =>
  Array.from(data.data.subarray((p.y * data.width + p.x) * 4, (p.y * data.width + p.x) * 4 + 3))
export const color = (v) =>
  '#' +
  v
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()

export function example(index) {
  const view = { art: 'paint', sign: -1, pose: 2, aim: 'R', mode: 'G1', size: 96 }
  return [
    { view, point: { x: 35, y: 43 } },
    { view: { ...view, pose: 9, mode: 'D1' }, point: { x: 22, y: 42 } },
    { view: { ...view, pose: 5, mode: 'alarm' }, point: null },
  ][index]
}

export function readFields(hash, tags) {
  const [lang, a, b, p, m, r, d, x, y, f, v] = hash.slice(1, 156).split('/')
  const one = (value, list, fallback) => (list.includes(value) ? value : fallback)
  const num = (value, to, fallback) =>
    value && Number.isInteger(+value) && +value >= 0 && +value < to ? +value : fallback
  const size = +d === 288 ? 288 : 96
  const view = {
    art: one(a, ['paint', 'round'], 'paint'),
    sign: b === '1' ? 1 : -1,
    pose: num(p, 13, 2),
    mode: one(m, methods, 'G1'),
    aim: r === 'L' ? 'L' : 'R',
    size,
  }
  const u = num(x, size, null),
    w = num(y, size, null)
  const point = u === null || w === null ? null : { x: u, y: w }
  return {
    lang: one(lang, tags, 'en'),
    view: !a ? { ...view, size: 288, mode: 'D1' } : view,
    point: a ? point : null,
    native: f === '1',
    reference: v === '1',
  }
}
export function address(s) {
  const { lang, view: q, point: p } = s
  return (
    '#' +
    [
      lang,
      q.art,
      q.sign,
      q.pose,
      q.mode,
      q.aim,
      q.size,
      p?.x ?? '-',
      p?.y ?? '-',
      +s.native,
      +s.reference,
    ].join('/')
  )
}
