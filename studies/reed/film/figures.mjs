import { writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { schedule } from '../../../skills/realism-lab/scripts/aperture.mjs'
const rust = '#ac431c',
  sea = '#006e65',
  ink = '#142e2b',
  rule = '#c6cfbf',
  muted = '#4e625b'
const fixed = (n) => +n.toFixed(2)
const label = (
  x,
  y,
  v,
  s = 19,
  color = ink,
  align = 'start',
  weight = 400,
  face = 'Arial, sans-serif',
) =>
  `<text x="${x}" y="${y}" font-size="${s}" fill="${color}" text-anchor="${align}" font-weight="${weight}" font-family="${face}">${v}</text>`
const line = (a, b, c, d, stroke = rule, width = 1, attr = '') =>
  `<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attr}/>`
const dot = (x, y, r, c) => `<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${r}" fill="${c}"/>`
function print(file, title, alt, body, height = 510) {
  const src = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}" role="img" aria-labelledby="t d">`,
    `<title id="t">${title}</title><desc id="d">${alt}</desc>`,
    '<rect width="100%" height="100%" fill="#faf7ed"/>',
    label(44, 57, title, 35, ink, 'start', 500, 'Georgia, serif'),
    ...body,
    '</svg>',
    '',
  ].join('\n')
  const path = new URL(file, import.meta.url)
  if (process.argv.includes('--check')) assert.equal(src, readFileSync(path, 'utf8'))
  else writeFileSync(path, src)
}
const rows = readFileSync(new URL('paths.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((x) => x.split(','))
const charts = [
  label(46, 93, 'Mean absolute change from the previous frame, in RGB levels out of 255', 19, muted),
  line(767, 84, 800, 84, rust, 3, 'stroke-dasharray="8 4"'),
  label(812, 91, 'Cut', 19, rust),
  line(908, 84, 943, 84, sea, 4),
  label(955, 91, 'Continuous move', 19, sea),
  line(45, 121, 1155, 121),
]
const panels = [
  ['dive', 'Dive', 537],
  ['rise', 'Rise', 794],
  ['home', 'Landing', 1242],
]
for (const [i, [key, title, k]] of panels.entries()) {
  const r = rows.filter((q) => q[0] === key)
  const cx = 230 + i * 380
  const x = (j) => fixed(cx + (j - 23) * 6.8)
  const y = (v) => fixed(423 - 10.2 * v)
  assert.equal(r.length, 47)
  assert.equal(Number(r[23][1]), k)
  charts.push(
    label(cx - 156, 166, title, 27, ink, 'start', 500, 'Georgia, serif'),
    label(cx + 156, 166, 'Frame ' + k, 18, muted, 'end'),
  )
  for (let v of [0, 5, 10, 15, 20]) {
    charts.push(line(x(0), y(v), x(46), y(v)))
    if (!i) charts.push(label(x(0) - 12, y(v) + 6, v, 17, muted, 'end'))
  }
  charts.push(line(cx, 194, cx, 423, muted, 1.5, 'stroke-dasharray="3 5"'))
  for (const [id, col] of [
    [3, rust],
    [4, sea],
  ]) {
    const path = r.map((p, j) => (j ? 'L' : 'M') + x(j) + ' ' + y(p[id])).join('')
    const v = +r[23][id]
    charts.push(
      `<path d="${path}" stroke="${col}" stroke-width="3.7" stroke-linejoin="round" ${id === 3 ? 'stroke-dasharray="8 4"' : ''} fill="none"/>`,
      dot(cx, y(v), 8, '#faf7ed'),
      dot(cx, y(v), 5.1, col),
      label(cx + 13, y(v) - 13, v.toFixed(2), 18, col, 'start', 600),
    )
  }
  for (const [j, v] of [
    [0, '−23'],
    [23, '0'],
    [46, '+23'],
  ])
    charts.push(label(x(j), 451, v, 17, muted, 'middle'))
}
charts.push(
  label(
    600,
    490,
    'Frames from the camera change  ·  60 fps  ·  Both cameras see the same bird at the same time',
    18,
    muted,
    'middle',
  ),
)
print(
  'paths.svg',
  'How much of the picture changes in one frame?',
  'The cut spikes to between 17 and 22 at each edit. The continuous move stays below 5.3 across these windows.',
  charts,
)
const maps = [
  label(
    46,
    96,
    'The same 192 points and 24 poses. Dark greens arrive early in the exposure, oranges late.',
    20,
    muted,
  ),
  line(45, 123, 1155, 123),
  line(600, 155, 600, 499),
]
for (const [i, order] of ['ordered', 'separate'].entries()) {
  const times = schedule(192, 24, { order })
  const cx = 183 + i * 566,
    cy = 350
  maps.push(
    label(
      cx - 122,
      173,
      i ? 'Separate the assignments' : 'Follow the spiral',
      28,
      ink,
      'start',
      500,
      'Georgia, serif',
    ),
    `<circle cx="${cx}" cy="${cy}" r="123" fill="none" stroke="${rule}" stroke-width="1.6"/>`,
  )
  const x = cx + 173,
    y = 462,
    w = 191,
    h = 218
  for (let j = 0; j <= 4; j++) maps.push(line(x, y - (j * h) / 4, x + w, y - (j * h) / 4))
  const colors = ['#044044', '#0b696c', '#1a8881', '#61a086', '#c28a30', '#d07622', '#c2481a', '#9f3619']
  let xx = 0,
    yy = 0,
    xy = 0
  for (const [n, a] of times.entries()) {
    const color = colors[Math.floor(n / 3)]
    for (const p of a.points) {
      const radius = p.x * p.x + p.y * p.y
      const u = radius - 0.5,
        v = a.fraction
      xx += u * u
      yy += v * v
      xy += u * v
      maps.push(
        dot(cx + p.x * 120, cy - p.y * 120, 5, color),
        dot(x + radius * w, y - (a.fraction + 0.5) * h, 2.68, color),
      )
    }
  }
  const r = xy / Math.sqrt(xx * yy)
  maps.push(
    label(x, 223, 'Time  ↑', 18, muted),
    label(x + w, 223, 'r = ' + r.toFixed(3), 18, ink, 'end', 600),
    label(x + w / 2, 492, 'Squared radius  →', 17, muted, 'middle'),
    label(cx, 507, 'Lens plane', 17, muted, 'middle'),
  )
}
print(
  'times.svg',
  'When does each part of the lens see the wing?',
  'Assigning times in order concentrates early poses near the center. Reassigning the same points spreads them across the disk.',
  maps,
  544,
)
