import { names, wagons } from './yard.mjs'
export const ink = '#212e29'
const brass = '#ffce75',
  linen = '#fff3cd'
export const colors = {
  a: '#be4734',
  m: '#6b9ca5',
  l: '#975e3e',
  p: '#3b7575',
  b: '#e39639',
  c: '#53615d',
  h: '#c4943a',
  f: '#a04f78',
}
export const circle = (x, y, r, fill, stroke = 'none', width = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
export const rect = (x, y, w, h, r, fill, stroke = 'none', width = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
export const path = (d, fill = 'none', stroke = 'none', width = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const line = (d, color = ink, w = 2) => path(d, 'none', color, w)
export const group = (x, y, content, r = 0, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${content}</g>`
const along = (points, fn) => points.map(fn).join('')
const apple =
  path('M0-16C-17-25-20-6-11 4Q-7 9 0 6Q9 9 13 1C20-13 13-22 0-16', '#ed5137', ink, 2) +
  path('M-12-8Q-12-17-4-15L-9-9Z', '#ffb768') +
  line('M1-14Q1-20-4-23') +
  path('M0-19Q3-28 12-26Q12-16 0-19', '#75a345', ink, 1.75)
const can =
  path('M-8-17L-6-18V-21H6V-18L8-17L11-11V6Q0 9-11 6V-11Z', '#d3e8df', ink, 2.2) +
  path('M4-16L10-11V5L4 6Z', '#80acb5') +
  rect(-8, -23, 16, 4, 1.9, '#769796', ink, 1.9) +
  line('M-10-10Q0-7 10-10M-10 2Q0 5 10 2', '#4d7b84', 2) +
  line('M-6-6V0', linen, 3)
const post =
  rect(-22, -21, 44, 28, 2.8, linen, ink, 2.4) +
  line('M-21 5 -5-8M21 5 5-8', '#c99350', 2) +
  path('M-21-20L0-3 21-20', '#ffedb9', ink, 2.1) +
  circle(0, -5, 4.6, '#bd3423', ink, 1.5) +
  circle(-1, -6, 1.3, '#ffd58f')
const log =
  circle(0, 0, 9.1, '#a55733', ink, 2.2) +
  circle(-0.1, -0.51, 6.07, '#e8af6f') +
  circle(0.1, 0.1, 2.13, 'none', '#9e6138', 1.38)
const logs =
  along(
    [
      [-16, -3],
      [0, -3],
      [16, -3],
      [-8, -14],
      [8, -14],
    ],
    ([x, y]) => group(x, y, log),
  ) + line('M-24 8V-12M24 8V-12', ink, 3.2)
const barrel =
  path('M-10-20Q0-23 10-20Q15-7 10 6Q1 9-10 6Q-15-7-10-20Z', '#db8c38', ink, 2.3) +
  path('M-7-19L-2-20V6L-7 5Q-10-5-7-19', '#ffca65') +
  line('M-11-15Q0-12 11-15M-12 0Q0 3 12 0', ink, 2.9) +
  circle(1, -6.7, 2.3, '#733f23')
const coal =
  path('M-26 6V-6L-18-14L-12-13L-3-23L6-21L9-16L16-17L25-10V7Z', '#435055', ink, 2.5) +
  path('M-23-5L-18-11L-13-10L-15-6ZM-10-11L-3-20L3-18L-3-13ZM10-12L16-14L22-9L16-10Z', '#a6b2ab') +
  path('M-24 3L-15-4L-6-1L0-10L9-11L15-4L21-5L25 6H-24Z', '#283337') +
  line('M7-6L11-2M-8 2L-13 0', '#879895', 2.9)
const bale =
  rect(-23, -17, 46, 24, 4, '#f0b639', ink, 2.35) +
  path('M-19-9L-14-21L-4-17L4-24L10-17L20-20L19-9', '#ffd768', ink, 2) +
  line('M-20-12L-14-7M-4-12L5-6M-18-2L-12 2M12-12L17-9M4 1L-3-3', '#fff091', 2.6) +
  line('M-10-19V6M10-19V6', '#86552f', 3.7)
const petal = (x, y, c) => circle(x, y, 7, c, ink, 1.6) + circle(x, y, 2.8, '#ffd976')
const flowers =
  path('M-21 9L-25-11L-15-3L-9-21L4-3L15-17L15-1L25-9L17 9', '#69a153', ink, 2.2) +
  petal(-9, -16, '#ffc6bc') +
  petal(8, -18, '#f4879a') +
  petal(-18, -7, '#e76280') +
  petal(16, -6, '#ffc7b4') +
  petal(0, -7, '#f981ad')

const loads = {
  a: group(-11, 0, apple, -11, 0.861) + group(10, 1, apple, 13, 0.931),
  m: group(-11, 0, can, -2, 0.936) + group(10, -1, can, 5, 1.012),
  p: post,
  l: logs,
  b: group(-12, 0, barrel, 0, 0.915) + group(10, 1, barrel),
  c: coal,
  h: bale,
  f: flowers,
}
export function tyre(x, y, r) {
  return (
    circle(x, y, r, '#202a25', ink, 1.7) +
    circle(x, y, r * 0.58, '#7e7560') +
    circle(x, y, r * 0.236, linen)
  )
}
const frame = tyre(-17, 17, 6.25) + tyre(17, 17, 6.25) + rect(-32, 11, 64, 3.9, 1, ink)
function wagon(k) {
  const body = rect(-27, -0.41, 54, 15.8, 1.847, colors[k], ink, 2.36)
  return (
    frame +
    loads[k] +
    body +
    line('M-25 2H25', brass, 2.25) +
    line('M-25 11H25', ink, 1.43) +
    rect(-5, 4.42, 10, 4.19, 1.35, linen) +
    line('M-19 .4v13M19 .4v13', ink, 3.16)
  )
}
export function symbols() {
  return `<svg class="stencils" width="0" height="0" aria-hidden="true" focusable="false"><defs>${[
    ...wagons,
  ]
    .map((k) => `<g stroke-linecap="round" stroke-linejoin="round" id="wagon-${k}">${wagon(k)}</g>`)
    .join('')}</defs></svg>`
}
export const cargo = (k) =>
  `<svg viewBox="-33 -27 66 52" aria-hidden="true" class="cargo"><use href="#wagon-${k}"/></svg>`
export const list = (row) => [...row].map((k) => names[k]).join(', ')
export const word = (row) => [...row].map((k) => names[k]).join(' + ')
