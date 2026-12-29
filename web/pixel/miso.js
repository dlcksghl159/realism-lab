/** Courier drawn about one point between the feet. Eight shared strides with
 * paired foot trajectories and independent tail, scarf and ear arcs. */
import { paper, ink } from './paint.js'
const line = '#17152c',
  fur = '#fff6d8',
  shade = '#efa679',
  tip = '#d56845',
  socks = '#ae573f'
const red = '#eb3442',
  blush = '#ff7255',
  purple = '#792743'
const cache = new Map()
export function pose(s, reduced = false) {
  const air = s.ground === null,
    fast = !air && Math.abs(s.vx) > 12
  if (air) return s.vy < -39 ? 'rise' : s.vy < 44 ? 'float' : 'fall'
  if (!reduced && s.tick - s.landed < 8) return 'land'
  if (fast) return 'run' + (Math.floor(s.run / 4) % 8)
  const beat = reduced ? 1 : s.tick
  return beat % 351 >= 330 ? 'blink' : Math.floor(beat / 36) % 2 ? 'rest' : 'sit'
}
export function miso(action) {
  if (cache.has(action)) return cache.get(action)
  const sheet = paper(46, 36),
    g = sheet.getContext('2d')
  g.translate(27, 34)
  const { box, dot, disk, stroke } = ink(g)
  const frame = action.startsWith('run') ? Number(action.slice(3)) : null
  const run = frame !== null
  const jump = ['rise', 'float', 'fall'].includes(action)
  const walk = run || jump
  const lift = action === 'rise',
    down = action === 'fall',
    landing = action === 'land'
  const phase = ((frame ?? 0) * Math.PI) / 4
  const bob = landing
    ? 3
    : run
      ? Math.round(Math.sin(2 * phase) * 1.35) - 1
      : action === 'sit' || down
        ? 1
        : 0
  // Tail is behind the satchel and moves opposite the spine.
  const wag = lift ? 6 : down ? -7 : run ? Math.round(2 * Math.sin(phase)) : bob ? 1 : -1
  const tail = walk
    ? [
        [-5, -9],
        [-8, -9],
        [-11, -8],
        [-14, -8],
        [-17, -10 + Math.round(wag / 2)],
        [-19, -13 + wag],
      ]
    : [
        [-3, -6],
        [-6, -5],
        [-9, -5],
        [-11, -7],
        [-12, -10],
        [-12 + bob, -13],
        [-10 + bob, -15],
      ]
  for (let [x, y] of tail) disk(x, y, 3, 3, line)
  for (let i = 0; i < tail.length; i++) {
    const [x, y] = tail[i]
    disk(x, y, 2, 2, i === tail.length - 1 ? fur : i % 3 ? tip : shade)
  }
  // Each paw has a separate return and planted phase.
  const paws = jump
    ? down
      ? [
          [-10, -1],
          [9, -1],
          [-3, -3],
          [6, -4],
        ]
      : lift
        ? [
            [-12, -1],
            [11, -10],
            [-7, -3],
            [6, -5],
          ]
        : [
            [-10, -4],
            [13, -5],
            [-3, -2],
            [8, -2],
          ]
    : run
      ? [
          [-12, 10, -8, 7],
          [-9, 9, -4, 5],
          [-6, 6, -1, 2],
          [-3, 3, 3, 4],
          [-1, 4, -8, 9],
          [-4, 5, -11, 11],
          [-8, 9, -13, 12],
          [-11, 11, -11, 10],
        ][frame].map((x, i) => [
          x,
          i < 2 ? [-3, -1, -1, -1, -3, -5, -6, -5][frame] : [-5, -5, -4, -3, -2, -1, -1, -2][frame],
        ])
      : [
          [-5, -1],
          [4, -1],
          [-2, -1],
          [1, -1],
        ]
  function paw(i, back) {
    const [x, y] = paws[i]
    const a = i % 2 ? (walk ? 4 : 2) : walk ? -5 : -3
    const c = back ? '#d17d55' : fur
    stroke(a - 2, bob - 6, x - 2, y - 1, line, 4, 3)
    stroke(a - 1, bob - 6, x - 1, y - 2, c, 2, 3)
    box(x - 1, y - 1, 3, 2, line)
    box(x - 1, y - 1, 2, 1, c)
  }
  paw(2, true)
  paw(3, true)
  disk(walk ? -2 : -1, -8 + bob, walk ? 8 : 6, walk ? 5 : 7, line)
  disk(walk ? -2 : -1, -8 + bob, walk ? 7 : 5, walk ? 4 : 6, shade)
  disk(walk ? -2 : -1, -9 + bob, walk ? 7 : 5, walk ? 3 : 5, fur)
  if (!walk) disk(-4, -4, 3, 3, line)
  if (!walk) disk(-4, -4, 2, 2, shade)
  paw(0, false)
  paw(1, false)
  // Body bag and brass clasp.
  const a = walk ? -5 : -4,
    b = -11 + bob
  box(a - 4, b - 3, 9, 8, line)
  box(a - 3, b - 2, 7, 6, '#26516a')
  box(a - 3, b + 1, 7, 1, '#5cb2ac')
  box(a - 3, b - 2, 6, 1, '#89e0c1')
  box(a - 1, b, 2, 2, '#ffbe51')
  // The loose end is attached to the same frame as the neck.
  const high = lift ? 6 : down ? -6 : run ? Math.round(2 * Math.cos(phase)) : 4 + bob
  const ribbon = walk
    ? [
        [-19, -18 + high],
        [-14, -16 + high],
        [-10, -17 + high],
        [-3, -15 + bob],
        [5, -13 + bob],
      ]
    : [
        [-15, -13 + bob],
        [-11, -11 + bob],
        [-7, -14 + bob],
        [0, -13 + bob],
      ]
  for (const [color, yadd, h] of [
    [line, -2, 5],
    [purple, -1, 3],
    [red, -1, 2],
    [blush, -1, 1],
  ]) {
    for (let i = 1; i < ribbon.length; i++) {
      const [x1, y1] = ribbon[i - 1],
        [x2, y2] = ribbon[i]
      stroke(x1, y1 + yadd, x2, y2 + yadd, color, 1, h)
    }
  }
  const dx = walk ? 6 : 1,
    dy = -18 + bob + (run ? 2 : 0) + (lift ? -1 : 0)
  g.translate(dx, dy)
  box(-7, 4, 14, 4, line)
  box(-6, 4, 12, 3, red)
  box(-6, 5, 10, 1, blush)
  box(1, 6, 3, 3, line)
  box(2, 6, 2, 2, '#ffcf5f')
  // Ears, face and a patch over one eye.
  box(-7, -8, 3, 8, line)
  box(-6, -7, 4, 7, line)
  box(-5, -6, 4, 5, line)
  box(3, -7, 4, 6, line)
  box(5, -8, 2, 4, line)
  box(-7, -4, 14, 8, line)
  box(-5, -5, 10, 10, line)
  box(-8, -2, 17, 5, line)
  box(-6, 2, 13, 3, line)
  box(-6, -7, 1, 7, fur)
  box(-5, -6, 1, 5, shade)
  box(-4, -5, 1, 4, fur)
  box(5, -7, 1, 5, tip)
  box(4, -6, 1, 4, shade)
  box(-6, -3, 12, 6, fur)
  box(-7, -2, 14, 4, fur)
  box(-4, -4, 8, 8, fur)
  box(-5, 2, 11, 2, fur)
  box(0, 1, 8, 2, fur)
  box(-6, -4, 4, 3, tip)
  box(-5, -5, 2, 2, tip)
  box(-6, -2, 2, 2, tip)
  box(-6, 0, 1, 2, shade)
  dot(-4, 3, shade)
  box(-1, -4, 2, 2, shade)
  box(4, -4, 2, 3, tip)
  if (action === 'blink') {
    box(-3, 0, 3, 1, line)
    box(4, 0, 2, 1, line)
  } else {
    box(-2, -2, 2, 3, line)
    box(4, -2, 2, 3, line)
    dot(-2, -2, '#558499')
    dot(4, -2, '#558499')
  }
  dot(2, 1, socks)
  box(1, 2, 2, 1, '#e18862')
  box(-4, 1, 2, 1, '#f89975')
  dot(7, 1, shade)
  cache.set(action, sheet)
  return sheet
}
