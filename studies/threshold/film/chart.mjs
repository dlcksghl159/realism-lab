/** Display the sampled clocks, cutting the path wherever the film cuts. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { cuts, frames, fps, pose } from './edit.mjs'
import { position } from '../../../web/glass/film/time.mjs'
const file = new URL('clocks.svg', import.meta.url)
const parts = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="602" viewBox="0 0 1120 602" role="img" aria-labelledby="title desc">
  <title id="title">One film, two approaches to the gate</title>
  <desc id="desc">In a 26 second video the cart turns back in time twice. A single diagonal from the first state to the last misses both turns. The first attempt stops before zero, the second goes through. Between them each drawing has its own simulation time.</desc>
  <rect width="1120" height="602" fill="#fff8e9" rx="16"/>
  <g font-family="Segoe UI, Helvetica, Arial, sans-serif" fill="#103f35">`,
]
const ink = '#103f35',
  muted = '#4c665b',
  warm = '#ae3f10',
  teal = '#087660'
const X = (t) => Math.round((103 + 36 * t) * 10) / 10,
  Y = (t) => Math.round((302 - 58 * t) * 10) / 10
function label(x, y, string, size = 20, fill = ink, anchor = 'start', weight = 500) {
  parts.push(
    `  <text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${string}</text>`,
  )
}
function path(d, color, w, extra = '') {
  parts.push(`  <path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`)
}
label(48, 57, 'Where was the cart?', 34, ink, 'start', 720)
label(49, 93, 'Game time in seconds. The center reaches the gate at zero.', 20, muted)
for (const y of [-2, -1, 0, 1, 2, 3]) {
  const height = Y(y)
  label(82, height + 7, y > 0 ? '+' + y : String(y).replace('-', '−'), 20, muted, 'end')
  path('M103 ' + height + 'H1039', y ? '#dfdacb' : '#94a799', y ? 1 : 2)
}
const start = X(372 / 30),
  end = X(510 / 30)
parts.push(
  `  <rect x="${start}" y="129" width="${(end - start).toFixed(1)}" height="319" fill="#183323" opacity=".065"/>`,
)
label((start + end) / 2, 190, 'Two clocks', 21, ink, 'middle', 650)
label((start + end) / 2, 217, '6.56 ms apart', 19, muted, 'middle')
path(`M${X(0)} ${Y(-2.5)}L${X(26)} ${Y(3)}`, '#76877d', 3, 'stroke-dasharray="9 8"')
for (let i = 0; i < 9; i++) {
  for (let j = 0; j < (i === 5 ? 2 : 1); j++) {
    const points = []
    for (let f = cuts[i]; f < cuts[i + 1]; f += 2) {
      const p = position(f)[j]
      points.push(X((f + 0.5) / fps) + ' ' + Y(p.t))
    }
    const color = i < 5 || (i === 5 && !j) ? warm : teal
    // The curves are 0.38 SVG units apart inside the diagram. Use a
    // dashed second stroke on top of the first to keep both legible.
    path(
      'M' + points.join('L'),
      color,
      5,
      i === 5 && j ? 'stroke-dasharray="10 9"' : 'stroke-linecap="round"',
    )
  }
}
for (const f of [276, 510]) {
  const x = X(f / fps),
    t = pose(f).t,
    y = Y(t)
  const prev = position(f - 1).at(-1)
  path(`M${x} ${Y(prev.t) + 3}V${y - 12}`, muted, 2, 'stroke-dasharray="4 3"')
  path(`M${x - 5} ${y - 14}l5 7 5 -7`, muted, 2)
  label(x, y + 32, 'rewind', 19, muted, 'middle')
}
for (let t = 0; t <= 26; t += 2) {
  label(X(t), 486, String(t), 18, muted, 'middle')
  path(`M${X(t)} 452v9`, muted, 2)
}
label(1039, 518, 'Film time (s)', 19, muted, 'end')
for (const [x, color, desc] of [
  [103, warm, '37 ticks early'],
  [395, teal, '38 ticks early'],
  [697, '#76877d', 'Linear guess'],
]) {
  path(`M${x} 551h58`, color, 5, desc[0] === 'L' ? 'stroke-dasharray="9 8"' : '')
  label(x + 74, 558, desc, 21, ink, 'start', 650)
}
assert.equal(frames, 780)
const source = parts.join('\n') + '\n  </g>\n</svg>\n'
if (process.argv.includes('--check'))
  assert(source === (await readFile(file, 'utf8')).replaceAll('\r\n', '\n'))
else await writeFile(file, source)
