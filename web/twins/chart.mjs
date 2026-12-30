// The plan view uses a single horizontal distance scale. Its frame never follows the buoy.
import { point } from './model.mjs'
const x0 = 227,
  y0 = 317,
  unit = 33
const p = ([x, y]) => [x0 + x * unit, y0 - y * unit]
const plus = ([x, y], dx, dy) => [x + dx, y + dy]
const ink = '#b6e0da',
  green = '#74ffdb',
  gold = '#ffd683',
  night = '#0d2c35'
const attr = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const path = (d, stroke, width = 1, other = '') =>
  '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + width + '" ' + other + '/>'
const pair = (a, b, color, width = 1, other = '') => path('M' + a + 'L' + b, color, width, other)
const dot = ([x, y], r, fill, stroke = 'none', w = 1) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  fill +
  '" stroke="' +
  stroke +
  '" stroke-width="' +
  w +
  '"/>'
const text = ([x, y], s, color = ink, font = 19, anchor = 'middle') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  font +
  '" fill="' +
  color +
  '" stroke="' +
  night +
  '" stroke-width="5" stroke-linejoin="round" paint-order="stroke fill" text-anchor="' +
  anchor +
  '">' +
  attr(s) +
  '</text>'
const degrees = (n) => (n * 180) / Math.PI
function compass(a, yaw, r) {
  return plus(a, Math.sin(yaw) * r, -Math.cos(yaw) * r)
}
function plate() {
  let s =
    '<defs><pattern id="grid" width="33" height="33" x="-4" y="20" patternUnits="userSpaceOnUse"><path d="M0 33V0H33" fill="none" stroke="#83f5db" opacity=".15"/><circle cx="0" cy="0" r="1.8" fill="#83f5db" opacity=".42"/></pattern></defs>'
  s += '<rect width="420" height="420" fill="url(#grid)"/>'
  for (let i = 0; i < 17; i++) {
    s += path(
      'M-80 ' +
        (233 + i * 6) +
        ' Q' +
        (84 + i) +
        ' ' +
        (214 + i * 6) +
        ' ' +
        (52 + i * 2) +
        ' 326 T' +
        (112 + i * 7) +
        ' 500',
      '#73bfab40',
    )
    s += path('M' + (383 + i * 4) + ' -40 q-51 64 28 137 t-23 121', '#75e6cf2f')
  }
  for (let i = 0; i < 432; i += 12) {
    const len = i % 60 === 0 ? 9 : 4
    s += path(
      'M' +
        i +
        ' 0v' +
        len +
        'M' +
        i +
        ' 420v-' +
        len +
        'M0 ' +
        i +
        'h' +
        len +
        'M420 ' +
        i +
        'h-' +
        len,
      '#8fe2d556',
    )
  }
  const o = p([0, 0])
  for (let i = 2; i <= 10; i += 2) s += dot(o, i * unit, 'none', '#ccf5e833')
  // Small rose in the unoccupied corner.
  s += '<g transform="translate(48 53)">'
  s += dot([0, 0], 14, 'none', '#85cabd88', 1.5)
  s += path('M-19 0H19M0 28V-28', '#b6e0daba', 1.4)
  s += '<path d="M0-24 6 0 0 22-6 0Z" fill="#b6e0da"/><path d="M0-22 5 0 0 20Z" fill="#20505b"/></g>'
  return s
}
const chartBase = plate()
function boat([x, y], lit) {
  const edge = lit ? gold : ink
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ')">' +
    '<path d="M0-48Q27-28 17 47L12 55H-12L-17 47Q-27-28 0-48Z" fill="#102a34" stroke="' +
    edge +
    '" stroke-width="2.5"/>' +
    '<path d="M0-39Q21-22 13 41L9 49H-9L-13 41Q-21-22 0-39Z" fill="' +
    edge +
    '" opacity=".21"/>' +
    path('M0-47V-11M-12 17H12V35H-12ZM-8 44H8M-19 9L0-9 19 9', '#b6e0da', 1.45) +
    dot([0, 0], 6, edge) +
    path('M0-59 8-49M0-59-8-49', edge, 3) +
    '</g>'
  )
}
export function chart(s, d, label) {
  const { angle, camera, aim, pivot, yaw, target, answer, delayed } = d
  const o = p([0, 0]),
    eye = p(camera),
    t = p(target),
    e = p(aim),
    a = p(pivot)
  const left = compass(eye, yaw - Math.PI / 6, 620)
  const right = compass(eye, yaw + Math.PI / 6, 620)
  let out = chartBase
  out += '<path fill="#c5fff710" d="M' + eye + 'L' + left + 'L' + right + 'Z"/>'
  const dash = 'stroke-dasharray="7 7"'
  out += pair(eye, left, '#99c7c665', 1, dash) + pair(eye, right, '#99c7c665', 1, dash)
  out += pair(o, [x0, 0], gold, 2.5, dash)
  if (s.offset > 0 || s.eye !== 0) out += pair(eye, compass(eye, yaw, 570), ink, 1.8, dash)
  out += pair(eye, p(point(s.offset, 14)), green, 2.6)
  if (s.instrument === 'bow' || delayed) out += pair(a, e, gold, 2.9)
  if (s.offset > 0) {
    out += pair(o, eye, ink, 2.2)
    out += pair(plus(o, 29, 25), plus(eye, -8, 25), ink, 1.6)
    out += text(plus(o, 62, 52), label(3), ink, 20)
  }
  out += boat(o, s.instrument === 'bow')
  let eyec = s.instrument === 'camera' ? gold : ink
  out +=
    '<g transform="translate(' +
    eye.join(' ') +
    ') rotate(' +
    degrees(yaw) +
    ')"><path d="M-10-19H10L5-6H-5Z" fill="' +
    eyec +
    '"/>' +
    dot([0, 0], 10, night, eyec, 2.5) +
    dot([0, 0], 4.6, eyec) +
    '</g>'
  for (const r of [2, 5, 8]) {
    const b = p(point(s.offset, r))
    out += dot(b, 5.8, night, green, 2.3)
    const shift = s.offset ? [-84, 6] : [84, 6]
    const side = s.offset ? -1 : 1
    out += pair(plus(b, 77 * side, 0), plus(b, 61 * side, 0), ink, 1.5)
    out += text(plus(b, ...shift), label(r), ink, 21, s.offset ? 'end' : 'start')
  }
  if (delayed) {
    out += pair(t, e, green, 2.5, 'stroke-dasharray="3 3"')
    out += dot(e, 9, gold, night, 2) + dot(e, 23, 'none', gold, 2.5)
  }
  out += dot(t, 19, '#59d9b933', green, 1.8) + dot(t, 9, green, night, 2)
  out += path(
    'M' +
      plus(t, -25, 0) +
      'h10M' +
      plus(t, 15, 0) +
      'h10M' +
      plus(t, 0, -25) +
      'v10M' +
      plus(t, 0, 15) +
      'v10',
    green,
    2,
  )
  // Leave the target visible when the turn would be small.
  if (s.guess && Math.abs(answer.angle) > 0.01) {
    const end = compass(a, angle + answer.angle, 39)
    out += path(
      'M' + compass(a, angle, 39) + ' A39 39 0 0 ' + (answer.angle > 0 ? 1 : 0) + ' ' + end,
      gold,
      5,
    )
    out += dot(end, 3.7, gold)
  }
  out += path('M24 383v9h33v-9', ink, 2)
  out += text([70, 394], label(1), ink, 18, 'start')
  return out
}
