/** A single worst sampled view, chosen after scoring. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { readDays } from './stations.mjs'
import { select } from './choose.mjs'
import { encounter } from '../../skills/realism-lab/scripts/encounter.mjs'
const d = readDays('42059').find((x) => x.day === '2024-05-11')
const data = [d.source, select(d.source, d.exact, 21, 'Thin'), select(d.source, d.exact, 21, 'Height')]
const v = [9 / Math.SQRT2, -9 / Math.SQRT2]
const inputs = (q) =>
  q.map((p) => ({
    length: (2 * Math.PI) / p.k,
    omega: p.omega,
    amplitude: Math.sqrt(2 * p.energy),
    direction: [p.dx, p.dz],
  }))
const sample = (q, sigma, axis) => encounter(inputs(q), { velocity: v, sigma, axis })
let axis = [
  [1, 0],
  [0, 1],
].map((a) => sample(data[1], 2, a).moving - sample(data[0], 2, a).moving)
axis = axis.map((t) => t / Math.hypot(...axis))

const full = data[0],
  thin = data[1]
assert.equal(full.length, 156)
assert.equal(thin.length, 21)
const score = (s, k) => sample(data[k], s, axis).moving
for (const i of [0, 4, 12]) assert(Math.abs(score(i, 0) - score(i, 1)) < 1e-11)
const delta = score(2, 1) - score(2, 0)
assert(Math.abs(delta - 0.1515077) < 0.000001)
const x = (s) => 92 + s * 68,
  y = (value) => 124 + (-value - 0.1) * 730
const a = (s) => s.toFixed(2)
const items = []
const label = (x, y, word, attrs = '') =>
  items.push('<text x="' + x + '" y="' + y + '" ' + attrs + '>' + word + '</text>')
const line = (x, y, u, v, attrs = '') =>
  items.push('<path d="M' + x + ' ' + y + 'L' + u + ' ' + v + '" ' + attrs + '/>')
items.push(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 462" role="img" aria-labelledby="title desc">',
  '<title id="title">Where did the ripples slow down?</title>',
  '<desc id="desc">At Gaussian widths zero, four and twelve metres the full and thinned surfaces agree in signed motion. At two metres the score changes from minus 0.315 to minus 0.163. Both are negative.</desc>',
  '<rect width="968" height="462" fill="#fcfaf3"/>',
  '<g fill="#163844" font-family="Arial, sans-serif" font-size="17">',
)
label(37, 44, 'A moving view at seven levels of detail', 'font-size="28" font-weight="bold"')
label(37, 78, 'Eastern Caribbean   ·   11 May 2024   ·   9 m/s southeast', 'fill="#4b6664"')
const colors = ['#006a72', '#c24625']
for (let i = 0; i < 2; ++i) {
  const p = 627 + 159 * i
  line(
    p,
    70,
    p + 34,
    70,
    'stroke="' + colors[i] + '" stroke-width="4" ' + (i ? 'stroke-dasharray="10 5"' : ''),
  )
  label(p + 44, 76, ['156 waves', '21 waves'][i], 'fill="' + colors[i] + '" font-weight="bold"')
}
for (let i = 1; i <= 4; i++) {
  const h = y(-i / 10)
  line(92, h, 908, h, 'stroke="#c8d4cf"')
  label(73, h + 6, '−0.' + i, 'text-anchor="end"')
}
for (let i of [0, 2, 3, 4, 6, 9, 12]) {
  const w = x(i),
    used = [0, 4, 12].includes(i)
  line(w, y(-0.4), w, y(-0.1), used ? 'stroke="#658781" stroke-dasharray="4 4"' : 'stroke="#d6e0d9"')
  label(w, 373, i, 'text-anchor="middle" font-weight="bold"')
  if (used) label(w, 396, 'fit', 'text-anchor="middle" fill="#47625f"')
}
label(92, 112, 'Motion score', 'font-size="15" fill="#4b6664"')
for (let k = 0; k < 2; ++k) {
  const pts = Array.from({ length: 241 }, (_, i) => a(x(i / 20)) + ',' + a(y(score(i / 20, k)))).join(
    ' ',
  )
  items.push(
    '<polyline points="' +
      pts +
      '" stroke="' +
      colors[k] +
      '" fill="none" stroke-width="4" ' +
      (k ? 'stroke-dasharray="10 5"' : '') +
      '/>',
  )
}
for (const b of [0, 4, 12])
  items.push(
    '<circle cx="' +
      x(b) +
      '" cy="' +
      a(y(score(b, 0))) +
      '" r="7" stroke="#163844" stroke-width="3" fill="#fcfaf3"/>',
  )
const w = x(2)
line(w, a(y(score(2, 0))), w, a(y(score(2, 1))), 'stroke="#163844" stroke-width="2"')
for (let k = 0; k < 2; ++k) {
  const h = y(score(2, k))
  items.push(
    '<circle cx="' +
      w +
      '" cy="' +
      a(h) +
      '" r="6.5" fill="' +
      colors[k] +
      '" stroke="white" stroke-width="2"/>',
  )
}
label(w - 14, 226, '0.152', 'text-anchor="end" font-weight="bold"')
label(494, 435, 'Gaussian width in metres', 'text-anchor="middle" font-size="18" font-weight="bold"')
items.push('</g></svg>')
const output = items.join('\n') + '\n'
const url = new URL('levels.svg', import.meta.url)
if (process.argv.includes('--record')) writeFileSync(url, output, { flag: 'wx' })
else assert.equal(readFileSync(url, 'utf8').replaceAll('\r\n', '\n'), output)
console.log('Screen-right bearing', 360 + (Math.atan2(...axis) * 180) / Math.PI, 'score gap', delta)
