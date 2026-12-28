import { warningTriangles } from '../../skills/realism-lab/scripts/footprint.mjs'
import { sites, solids, chart, degrees, range } from './dial.js'
import { button, icon } from './ui.js'

export const marks = ['ease', 'half', 'phase', 'star']

function view(eye, i) {
  const data = warningTriangles({
    origin: [eye.x, eye.z],
    forward: [eye.fx, eye.fz],
    range: eye.reach,
    boxes: solids,
    halfAngle: eye.spread * degrees,
    intervals: 12,
  })
  let d = ''
  for (let j = 0; j < data.length; j += 3) {
    d +=
      'M' +
      data
        .slice(j, j + 3)
        .map(([x, z]) => x.toFixed(5) + ' ' + z.toFixed(5))
        .join('L') +
      'Z'
  }
  return `<clipPath id="sight-${i}"><circle cx="${eye.x}" cy="${eye.z}" r="${eye.reach}"/></clipPath>
  <path clip-path="url(#sight-${i})" d="${d}" fill="#ffc581" opacity=".56"/>`
}
function guard(eye) {
  return `<g transform="translate(${eye.x} ${eye.z}) rotate(${eye.angle / degrees})" fill="none" stroke="#ffc481" stroke-width=".34">
 <circle r="4.48" fill="#241b12"/><path d="M-3 -3 0 -6.6 3 -3"/>
 <circle r="1.64" cx="-1.89"/><circle r="1.64" cx="1.89"/>
 <path d="M-2.36 0h1M1.36 0h1M-.41 2 .0 3 .41 2" stroke-width=".73"/>
 </g>`
}
function spot(p, i, done, target) {
  const color = done ? '#8ddfd5' : i === target ? '#ffe7a2' : '#b3d3dc'
  return `<g transform="translate(${p.x} ${p.z})" stroke="${color}" fill="none">
   <circle r="${p.radius}" stroke-width=".24"/>
   ${i === target ? '<circle r="' + (p.radius + 0.78) + '" stroke-width=".5" stroke-dasharray=".49 .48"/>' : ''}
   ${
     done
       ? '<path d="M-2.7 0-.48 2 3 -2" stroke-width=".87"/>'
       : '<use color="' +
         color +
         '" href="glyphs.svg#' +
         marks[i] +
         '" width="8" height="8" x="-4" y="-4"/>'
   }
 </g>`
}
export function map(game, target) {
  const { x, z, yaw } = game.root
  const pins = game.goals
    .map((i) =>
      button('pin-' + i, icon(marks[i]) + sites[i].name, 'pin', 'aria-pressed="' + (target === i) + '"'),
    )
    .join('')
  const sign = sites[target]
  return `<div class="chart">
 <svg viewBox="-49 -35 98 70" role="img" aria-label="Desk seen from above. You are the teal arrow.">
   <rect x="-48" y="-34" width="96" height="68" stroke="#e2bd7b" stroke-width=".3" fill="#081417"/>
   ${game.eyes.map((e) => '<circle cx="' + e.x + '" cy="' + e.z + '" r="' + chart.brass + '" stroke="#a68150" stroke-width=".21" fill="#46301b" opacity=".48"/>').join('')}
   ${game.watching ? game.eyes.map(view).join('') : ''}
   ${solids.map(([a, b, c, d]) => '<rect x="' + a + '" y="' + b + '" rx=".83" width="' + (c - a) + '" height="' + (d - b) + '" fill="#2f4043" stroke="#778485" stroke-width=".24"/>').join('')}
   ${game.eyes.map(guard).join('')}
   ${sites.map((p, i) => spot(p, i, game.keys.includes(i), target)).join('')}
   ${
     range(game.root, sign) > chart.use
       ? '<path d="M' +
         x +
         ' ' +
         z +
         ' L' +
         sign.x +
         ' ' +
         sign.z +
         '" stroke="#fff1bc" fill="none" stroke-width=".37" stroke-dasharray=".55 .94"/>'
       : ''
   }
   <g transform="translate(${x} ${z}) rotate(${-yaw / degrees})">
    <circle r="3.23" stroke="#09202c" stroke-width="1" fill="#082836"/>
    <path d="M0-3.64 2.6 2.5 0 1.56 -2.6 2.5Z" fill="#70fff2" stroke="#f5fffa" stroke-width=".32"/>
   </g>
 </svg>
 <div class="legend"><span>${icon('arrow')}You</span><span>${icon('eye')}Owl</span><span>${icon('star')}Home</span><span>▰ &nbsp;Cover</span></div>
 </div>
 <p>${game.keys.length === 3 ? 'Return to the sky clock.' : 'Choose a moon to track. The line shows direction. Go around cover.'}</p>
 <div class="pins">${pins}</div>`
}
