/**
 * The look rules choose the view. The wind and moving kite positions choose the poses.
 * In particular, neither the camera edit nor the player's hand moves the paper.
 */
const sizes = [2.04, 2.24, 2.1, 2.45]
const joins = [
  [256, 460],
  [256, 468],
  [287, 478],
]
const tau = 2 * Math.PI
const plus = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]]
const times = (p, s) => [p[0] * s, p[1] * s, p[2] * s]
const offset = (p, u, x, v, y) => plus(plus(p, times(u, x)), times(v, y))

export function paperFrame(flight, frame, id) {
  const center = frame.points[id]
  const t = frame.t
  const phase = 3.1 * t + 2.37 * id + 0.25 * Math.sin(4 * t + id) + flight
  const yaw = Math.atan2(center[0], center[2]) + 0.14 * Math.cos(phase * 0.71)
  const pitch = 0.06 + 0.09 * Math.sin(0.83 * phase)
  const tilt =
    (id - 1.5) * 0.056 - 0.22 + 0.143 * Math.sin(phase * 0.72) + 0.036 * Math.cos(phase * 2.8)
  const [a, b, c, d] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const right = [a, 0, -b],
    down = [b * d, -c, a * d],
    forward = [b * c, d, a * c]
  const u = plus(times(right, Math.cos(tilt)), times(down, Math.sin(tilt)))
  const v = plus(times(down, Math.cos(tilt)), times(right, -Math.sin(tilt)))
  const size = sizes[id]
  function sheet(s, t) {
    const x = s - 0.5,
      y = t - 0.5
    // The spine is tied at the center. The wings bow away from the line.
    const fold = 0.175 * Math.abs(x) + x * x * (0.16 + 0.086 * Math.sin(phase * 1.4 + 4 * y))
    const sag = 0.037 * y * y + 0.02 * y * Math.sin(2 * phase)
    return offset(plus(center, times(forward, size * (fold + sag))), u, x * size, v, y * size)
  }
  const tile = id === 3 ? 1 : 0
  const [x, y] = joins[flight]
  return {
    sheet,
    size,
    center,
    phase,
    right,
    down,
    forward,
    u,
    v,
    knot: sheet(x / 512, y / 512),
    flight,
    tile,
    id,
  }
}

export const cells = 12
export const stride = 7
export const count = cells * cells * 6
export function cutSails(flight, frame, out = new Float32Array(4 * count * stride)) {
  let cursor = 0
  for (let i = 0; i < 4; i++) {
    const body = paperFrame(flight, frame, i)
    const vert = (j, k) => {
      const s = j / cells,
        t = k / cells
      const p = body.sheet(s, t)
      out[cursor++] = p[0]
      out[cursor++] = p[1]
      out[cursor++] = p[2]
      out[cursor++] = (s + flight) / 3
      out[cursor++] = (t + body.tile) / 2
      out[cursor++] = i + 1
      out[cursor++] =
        0.95 + 0.05 * Math.cos((s - 0.5) * tau) + 0.05 * Math.sin(body.phase + 2.4 * s + 3 * t)
    }
    for (let j = 0; j < cells; j++)
      for (let k = 0; k < cells; k++) {
        vert(j, k)
        vert(j + 1, k)
        vert(j + 1, k + 1)
        vert(j, k)
        vert(j, k + 1)
        vert(j + 1, k + 1)
      }
  }
  return out
}

const lines = [
  [
    ['233362', '534995', 'f9d283'],
    ['9c2041', 'f25937', 'ffdc88'],
  ],
  [
    ['175040', '48a364', 'fff3a5'],
    ['572473', 'a668cf', 'ffe4a4'],
  ],
  [
    ['1c4a6c', '16b7b9', 'ffeec1'],
    ['98264a', 'ed474a', 'ffdc98'],
  ],
]
const anchors = [
  [-14, 0.38, 26],
  [-10, 0.44, 23],
  [-6, 0.32, 31],
  [17.2, -1, 45],
]
export function trimSails(m, flight, frame) {
  const { quad } = m
  for (let id = 0; id < 4; id++) {
    const { center, knot, phase, size, right, down, forward, tile } = paperFrame(flight, frame, id)
    const anchor = anchors[id]
    let prev = center
    for (let i = 1; i <= 24; i++) {
      const t = i / 24
      const next = plus(times(center, 1 - t), times(anchor, t))
      next[1] -= 2.4 * t * (1 - t)
      next[0] += 0.63 * Math.sin(Math.PI * t) * Math.sin(1.8 * t + phase * 0.62)
      quad(
        offset(prev, right, -0.008, down, 0),
        offset(next, right, -0.008, down, 0),
        offset(next, right, 0.008, down, 0),
        offset(prev, right, 0.008, down, 0),
        'ece4b5',
        '773e41',
        '4b3448',
        '4b3448',
      )
      prev = next
    }
    for (const back of [true, false]) {
      const palette = lines[flight][tile]
      const length = size * (back ? 0.94 : 1.57),
        half = size * (back ? 0.015 : 0.036)
      const count = 36
      let p = knot
      let previous = null
      for (let i = 0; i <= count; i++) {
        const u = i / count,
          wave = 10.8 * u - phase * 1.16 + (back ? 1.85 : 0)
        const curl = (0.53 + 0.18 * u) * Math.sin(wave) + 0.13 * Math.sin(2.1 * wave + phase)
        const angle = (id === 3 ? 0.78 : 1.02) + 0.21 * (1 - 2 * u) + curl + (back ? -0.21 : 0)
        const side = plus(times(right, Math.sin(angle)), times(down, -Math.cos(angle)))
        const twist = 1.05 * Math.sin(15 * u - phase) + (back ? 0.35 : 0)
        const edge = plus(
          times(side, half * Math.cos(twist) * (1 - 0.46 * u)),
          times(forward, half * Math.sin(twist)),
        )
        const left = plus(p, edge),
          rightEdge = plus(p, times(edge, -1))
        const border = plus(p, times(edge, 0.71))
        if (previous) {
          const [l, b, c, r] = previous
          const accent = (i === 7 || i === 8 || i === 19 || i === 32 || i === 33) && !back
          quad(l, left, border, b, palette[2])
          quad(b, border, p, c, palette[accent ? 2 : 1])
          quad(c, p, rightEdge, r, palette[accent ? 2 : 0])
        }
        previous = [left, border, p, rightEdge]
        const tilt = 0.21 * Math.sin(wave * 0.83)
        const step = length / count
        p = offset(
          plus(p, times(forward, step * Math.sin(tilt))),
          right,
          step * Math.cos(tilt) * Math.cos(angle),
          down,
          step * Math.cos(tilt) * Math.sin(angle),
        )
      }
    }
  }
}
