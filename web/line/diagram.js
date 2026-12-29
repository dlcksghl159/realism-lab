/** A hand-drawn railway diagram which follows the very same motor and drawbars. */
import { S, laneZ } from './rail.mjs'
import { wagons } from './yard.mjs'
import { path, circle, rect, tyre, group, ink } from './freight.js'

const gold = '#f1b74e',
  wood = '#9b5732',
  paper = '#fbefd0',
  blue = '#61a9a4',
  green = '#146052'
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const rule = (d, c, w) => path(d, 'none', c, w)
function engine() {
  const wheels = [-16, 15]
    .map(
      (x) =>
        tyre(x, 10, 12) +
        circle(x, 10, 8.1, '#b83f24', '#f8c579', 1.54) +
        rule(`M${x} 4v12m-6-6h12`, gold, 1.633),
    )
    .join('')
  return (
    rect(-44, 6, 88, 5, 1, ink) +
    wheels +
    rect(-39, 0, 76, 8, 1, '#b33a21', ink, 2.4) +
    rect(-33, -18, 55, 19, 7.4, green, ink, 2.5) +
    rule('M-19-16V-1M-3-16V-1', gold, 3) +
    path('M-29-16L-31-28H-20L-22-16Z', ink, ink, 1.5) +
    rect(-34, -31, 17, 5, 2, gold, ink, 2.1) +
    rect(-14, -25, 10, 9, 3, gold, ink, 2.1) +
    rect(7, -26, 27, 28, 1, green, ink, 2.4) +
    rect(3, -31, 36, 6, 3, ink) +
    rect(13, -21, 15, 12, 2, brassTint, ink, 2.2) +
    circle(-34, -9, 4.8, '#ffe887', ink, 2.1) +
    rule('M-33 1H34', gold, 1.75) +
    '<g id="drawbar">' +
    rect(-19, 8, 38, 4, 2, '#e1d6ab', ink, 1.46) +
    '</g>'
  )
}
const brassTint = '#fcd57e'
function rails(lane, d, begin, end) {
  const s = S(lane)
  const n = Math.ceil((end - begin) / 6)
  return range(n + 1, (i) => {
    const [x, z] = s.side(begin + ((end - begin) * i) / n, d)
    return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + z.toFixed(2)
  })
}
function route() {
  const paths = [1, 0, 2].map((i) => {
    const at = i === 1 ? -514 : S(i).start
    const end = S(i).station(514)
    return { line: rails(i, 0, at, end), edges: [-10, 10].map((d) => rails(i, d, at, end)).join('') }
  })
  const mark = paths.map((p) => p.line).join('')
  const sides = paths.map((p) => p.edges).join('')
  return (
    rule(mark, '#f4e9c9', 52) +
    rule(mark, '#c7af80', 37) +
    `<path d="${mark}" fill="none" stroke="#937557" stroke-width="31" stroke-dasharray="5 8"/>` +
    rule(sides, '#4b4c3d', 5.9) +
    rule(sides, '#e5c694', 2.46) +
    [0, 1, 2]
      .map((i) =>
        group(
          512,
          laneZ(i),
          rect(-4, -17, 9, 34, 1, ink) +
            rule('M0 -14v28', '#c55237', 5) +
            rule('M-2-4L2-8M-2 8L2 4', paper, 3),
        ),
      )
      .join('') +
    rect(-513, -16, 6, 32, 1, ink)
  )
}

function tree(i) {
  const f = i % 3 === 1 ? '#7ba165' : '#517e57'
  const crown = path(
    'M-2 15Q-14 16-14 8C-25 5-18-10-12-10Q-13-21 1-19Q10-21 13-11Q24-9 18 2Q21 13 11 13Q6 20-2 15Z',
    f,
    '#386446',
    2.1,
  )
  return (
    circle(4, 8, 17, '#b2b47b') +
    crown +
    path('M-16-2Q-7-6-10-10Q3-23 10-10Q-2-12-4-3Q-8-4-16 0', '#a6bd65') +
    (i % 4
      ? circle(-9, -6, 3.1, '#ce4022') + circle(3, 8, 3.4, '#e95b2b') + circle(7, -6, 2.4, '#f6cd6d')
      : '')
  )
}

function details() {
  let seed = 91077
  const pick = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  let rows = ''
  for (const [x, y, len, n] of [
    [-509, -188, 111, 5],
    [-443, -92, 92, 3],
    [-169, -206, 277, 9],
    [-228, -161, 296, 8],
    [-159, 186, 224, 8],
    [-244, 144, 237, 8],
    [-505, 181, 126, 5],
    [-474, 98, 76, 3],
    [316, 191, 192, 5],
  ]) {
    for (let i = 0; i < n; i++)
      rows += group(
        x + (len * i) / n,
        y + 38 * (pick() - 0.5),
        tree(i),
        pick() * 360,
        0.81 + pick() * 0.33,
      )
  }
  const water = 'M-403-270Q-330-169-366-37T-328 124T-325 265'
  const creek =
    rule(water, '#8d9b62', 64) +
    rule(water, '#357e80', 48) +
    rule(water, blue, 43) +
    `<path d="${water}" fill="none" stroke="#aeceb4" stroke-width="3.5" stroke-dasharray="11 48"/>`
  const barn =
    rect(-48, -15, 96, 51, 3, '#ad7048') +
    rect(-45, -29, 90, 58, 2, paper, wood, 3) +
    rect(-50, -29, 100, 51, 2, '#9e452f', ink, 2.5) +
    rect(-49, -25, 98, 20, 1, '#de7947') +
    rule('M-48 -4H48', gold, 2) +
    rect(3, -28, 13, 13, 2, '#743724', ink, 2)
  const wheel = group(
    -335,
    -166,
    circle(0, 0, 21, wood, ink, 2) +
      circle(0, 0, 15, ink) +
      range(6, (i) => group(0, 0, rule('M0-17V16', '#c69254', 3.3), i * 30)) +
      circle(0, 0, 5, gold, ink, 2),
  )
  const platform =
    rect(177, -227, 291, 78, 5, '#b5a573') +
    rect(179, -225, 286, 70, 5, '#ddc69c') +
    group(
      307,
      -186,
      rect(-83, -30, 166, 59, 3, '#5a725f', ink, 2) +
        rect(-82, -29, 164, 24, 2, '#718f7c') +
        rule('M-81-4H81', '#384b3e', 4) +
        rect(-20, -37, 40, 73, 3, green, ink, 2) +
        rect(-17, -36, 10, 71, 0, '#51836f') +
        circle(0, 12, 14, paper, ink, 2.6) +
        rule('M-6 7L0 12V4', ink, 2.3),
    ) +
    group(202, -204, tree(1), 0, 0.85) +
    group(441, -209, tree(2), 0, 0.92)
  const stand = group(
    171,
    182,
    rect(-36, -22, 72, 46, 4, '#926243') +
      rect(-38, -25, 76, 39, 2, paper, ink, 2) +
      range(5, (i) => rect(-37 + i * 16, -24, 8, 37, 1, '#ce5132')) +
      rule('M-38-9H38', '#893125', 2),
  )
  const dirt = rule('M-568 134C-270 320-59 180 137 211Q321 236 564 162', '#dfc38c', 24)
  return (
    dirt +
    creek +
    rows +
    wheel +
    group(-273, -176, barn) +
    platform +
    stand +
    rect(-410, -27, 106, 53, 1, wood, ink, 2.3) +
    rect(-406, -25, 98, 47, 1, '#c08148')
  )
}
let land
export function diagram(svg) {
  land ??= `<defs>
   <pattern id="meadow" x="0" y="0" width="117" height="63" patternUnits="userSpaceOnUse">
    ${rect(0, 0, 117, 63, 0, '#c4c587')}
    <path d="M8 17l3 6 5-10M76 35l3 5 4-7m-1-25 3 6" fill="none" stroke="#a8b474" stroke-width="2"/>
    ${circle(52, 30, 1.9, paper) + circle(55, 35, 1.4, gold) + circle(98, 16, 1.6, paper)}
   </pattern>
   <clipPath id="paperedge">${rect(-560, -251, 1120, 502, 28, 'white')}</clipPath>
 </defs>
 ${rect(-572, -253, 1144, 531, 38, '#0c211c') + rect(-572, -264, 1144, 530, 38, '#78492c', ink, 3) + rect(-570, -265, 1140, 525, 36, '#ab7740', gold, 3) + rect(-564, -256, 1128, 511, 33, '#fff0cd', ink, 1.5)}
 <g clip-path="url(#paperedge)">
   ${rect(-560, -252, 1120, 505, 0, 'url(#meadow)') + details() + route()}
 </g>`
  svg.innerHTML =
    land +
    `<g id="rolling" stroke-linejoin="round" stroke-linecap="round">
    <g data-car="engine">${engine()}</g>
    ${[...wagons].map((k) => `<use data-car="${k}" href="#wagon-${k}"/>`).join('')}
 </g>`
  const [motor, ...items] = svg.querySelectorAll('[data-car]')
  const bar = svg.querySelector('#drawbar')
  function pose(node, p) {
    if (!p) {
      node.style.display = 'none'
      return
    }
    node.style.display = ''
    node.setAttribute(
      'transform',
      `translate(${p.x.toFixed(3)} ${p.z.toFixed(3)}) rotate(${(p.angle * 180) / Math.PI})`,
    )
  }
  function show(placement, state) {
    svg.setAttribute('viewBox', placement.viewBox.join(' '))
    pose(motor, state.motor)
    const a = state.motor.station / 10.5
    bar.setAttribute('transform', `translate(${4 * Math.cos(a)} ${4 * Math.sin(a)})`)
    for (const node of items) pose(node, state.cars[node.dataset.car])
  }
  return { show }
}
