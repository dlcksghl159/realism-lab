// Render a diagram from the same trials as the table. One SVG unit is a pixel
// on the original 960 × 600 oblique board. The spool surfaces are simplified.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { camera, comparison, grip, screen, start, turn } from './bench.mjs'
import { pin } from './pin.mjs'

const view = camera('oblique')
const { pointer, follow, gap } = comparison(view)
const hold = h => pin(view.project, grip, pointer, { ...turn, h })
const panels = [
  [start, 'At press', 'Seated, 0°'],
  [follow, 'Follow the center', 'Lift 12 mm, turn 90°'],
  [hold(12), 'Keep the grip', 'Lift 12 mm, turn 90°'],
  [hold(20), 'Reach the stop', 'Lift 20 mm, turn 90°']
]
const out = []
const put = s => out.push(s)
const xy = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`
const coords = ({ u, v }) => xy(u - pointer.u, v - pointer.v)
function path(p, fill, stroke = 'none', width = 1, close = true) {
  put(`<path d="M${p.join(' ')}${close ? 'Z' : ''}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`)
}
function spool(pose) {
  const { x, z, h } = pose
  const azimuth = Math.atan2(300 * Math.cos(38 * Math.PI / 180) - z, -x)
  const distance = Math.hypot(x, 300 * Math.cos(38 * Math.PI / 180) - z)
  function arc(y, r, half = false, slope = 0) {
    const span = half ? Math.acos(r / distance) : Math.PI
    const n = half ? 20 : 44
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = azimuth + span * (2 * i / n - 1)
      return coords(view.project(x + r * Math.cos(a), h + y + slope * (i / n - .5), z + r * Math.sin(a)))
    })
  }
  function band(r, lower, upper, side, top) {
    path([...arc(lower, r, true), ...arc(upper, r, true).reverse()], side, '#674123', .8)
    path(arc(upper, r), top, '#84522b', .8)
  }
  band(12, 0, 2.2, 'url(#wood)', '#e7ad64')
  band(10.85, 2.2, 23.7, 'url(#thread)', '#36938a')
  for (let i = 0; i < 19; i++) {
    path(arc(3.1 + 1.09 * i, 10.85, true, .9), 'none', '#9bdbbf', .55, false)
  }
  path(arc(12, 10.85, true, -10), 'none', '#124f4d', 1.4, false)
  band(8.5, 23.7, 26, 'url(#wood)', '#eeb674')
  path(arc(26, 6.95), '#ffefd1', '#ae7842', .7)
  path(arc(26, 1.72), '#774625', '#f8c385', 1.5)
  const tie = [[3, -1.75], [8.2, -1.75], [8.2, 1.75], [3, 1.75]]
  path(tie.map(([x, z]) => coords(screen(view, pose, { x, y: 26.1, z }))), '#c33c28')
}

put(`<svg xmlns="http://www.w3.org/2000/svg" width="920" height="390" viewBox="0 0 920 390" role="img" aria-labelledby="title desc">
<title id="title">Keep one grip point under the pointer</title>
<desc id="desc">The pointer stays still. After the lift and turn, following the cap center leaves a 44.40 pixel gap. Moving the spool to follow the yellow dot closes it. A higher lift reaches the table limit and a 28.68 pixel gap remains.</desc>
<defs>
<linearGradient id="wood"><stop stop-color="#cf7c39"/><stop offset=".3" stop-color="#eda457"/><stop offset="1" stop-color="#8b481c"/></linearGradient>
<linearGradient id="thread"><stop stop-color="#156258"/><stop offset=".3" stop-color="#278b80"/><stop offset="1" stop-color="#0f4945"/></linearGradient>
</defs>
<rect width="920" height="390" fill="#faf5eb"/>
<path d="M230 16V374M460 16V374M690 16V374" stroke="#d6cbb6"/>
<path d="M12 161H908" stroke="#b3a893" stroke-dasharray="5 4"/>
<g font-family="Arial, sans-serif" text-anchor="middle" stroke-linejoin="round" fill="#183a38">`)
for (const [i, [pose, label, detail]] of panels.entries()) {
  const error = gap(pose), dot = coords(screen(view, pose))
  put(`<g transform="translate(${115 + 230 * i},161)">
<text y="-124" font-size="20" font-weight="bold">${label}</text>
<text y="-99" font-size="16" fill="#625443">${detail}</text>`)
  spool(pose)
  if (error > .01) {
    path(['0,0', dot], 'none', '#fff8e8', 5, false)
    path(['0,0', dot], 'none', '#a53322', 2.5, false)
  }
  put(`<circle r="12" fill="none" stroke="#fffaf0" stroke-width="6"/>
<circle r="12" fill="none" stroke="#172924" stroke-width="2.5"/>
<path d="M0 -20V-10M0 10V20M-20 0H-10M10 0H20" stroke="#fffaf0" stroke-width="5"/>
<path d="M0 -20V-10M0 10V20M-20 0H-10M10 0H20" stroke="#172924" stroke-width="2.5"/>
<circle transform="translate(${dot})" r="5.8" fill="#ffd52d" stroke="#1e2a23" stroke-width="2.5"/>
<text y="201" font-size="18" font-weight="bold" fill="${error > .01 ? '#a53322' : '#11635a'}">${error.toFixed(2)} px gap</text>
</g>`)
}
put('</g></svg>\n')
const svg = out.join('\n')
const file = new URL('contact.svg', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, svg)
else assert.ok(readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === svg, 'Review changes to contact.svg')
