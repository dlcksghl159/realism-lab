/** Same grid, analytic trajectories and patterns as studies/light/correction.py. */
import { transport } from './dye.js'

export const n = 160,
  count = 64
export const methods = ['bilinear', 'limited', 'bfecc']
const pixels = n * n
const axis = Float64Array.from({ length: n }, (_, i) => ((i + 0.5) * 2) / n - 1)
const dots = [
  [0.17, -0.112, 0.029],
  [0.179, -0.254, 0.022],
  [-0.064, 0.712, 0.011],
  [0.125, 0.625, 0.037],
  [0.312, -0.521, 0.014],
  [-0.458, -0.281, 0.031],
  [-0.308, 0.285, 0.042],
  [0.573, 0.125, 0.021],
]
const sq = (a) => a * a
function value(kind, x, y) {
  if (kind === 'ring') return Math.exp(-sq((Math.hypot(x + 0.21, y - 0.13) - 0.274) / 0.092))
  if (kind === 'cross') {
    const u = Math.abs(x + 0.254),
      v = Math.abs(y - 0.205)
    return +((u < 0.061 && v < 0.349) || (v < 0.091 && u < 0.332))
  }
  if (kind === 'bands')
    return (
      Math.exp(-(sq(x + 0.17) + sq(y + 0.31)) / sq(0.24)) *
      (0.5 + 0.5 * Math.sin(63 * x + 74 * y + 2.11 * Math.cos(8 * x - 4 * y)))
    )
  if (kind !== 'seeds') throw Error('Unknown pattern')
  let best = Infinity
  for (const p of dots) best = Math.min(best, (sq(x - p[0]) + sq(y - p[1])) / sq(p[2]))
  return Math.exp(-best)
}
function phase(k, motion) {
  if (motion === 'translation') return k / count
  return k === count || k === 0 ? 0 : Math.sin((k * Math.PI) / count)
}
function wrap(v) {
  return v - 2 * Math.floor((v + 1) * 0.5)
}
function map(motion, start, end, visit) {
  let a = phase(start, motion),
    b = phase(end, motion)
  for (let j = 0; j < n; j++) {
    const y = axis[j]
    for (let i = 0; i < n; i++) {
      const x = axis[i]
      if (motion === 'translation') {
        visit(j * n + i, wrap(x - 0.742 * (a - b)), wrap(y + 0.418 * (a - b)))
      } else {
        const v = y - 0.491 * b * Math.sin(Math.PI * (x + 0.14))
        const u = x + 0.346 * (a - b) * Math.sin(Math.PI * (v + 0.1))
        visit(j * n + i, wrap(u), wrap(v + 0.491 * a * Math.sin(Math.PI * (u + 0.14))))
      }
    }
  }
}
export function exact(pattern, motion, at) {
  const field = new Float64Array(pixels)
  map(motion, 0, at, (k, x, y) => {
    field[k] = value(pattern, x, y)
  })
  return field
}

export function cpuSolver() {
  // The return-map refinement in the cup is separate. The paths here have exact inverses.
  const input = () => new Float64Array(pixels)
  const s = [input(), input(), input()]
  const u = input(),
    v = input(),
    w = input()
  const b = input(),
    c = input(),
    vCorrection = input()
  function lerp(src, x, y, k) {
    const p = (x + 1) * 0.5 * n - 0.5,
      q = (y + 1) * 0.5 * n - 0.5,
      i = Math.floor(p),
      j = Math.floor(q)
    const a = i < 0 ? n - 1 : i,
      d = i + 1 === n ? 0 : i + 1,
      e = (j < 0 ? n - 1 : j) * n,
      f = (j + 1 === n ? 0 : j + 1) * n
    const x0 = src[e + a],
      x1 = src[e + d],
      y0 = src[f + a],
      y1 = src[f + d]
    if (k !== undefined) {
      b[k] = Math.min(x0, x1, y0, y1)
      c[k] = Math.max(x0, x1, y0, y1)
    }
    return (
      ((1 - (p - i)) * x0 + (p - i) * x1) * (1 - (q - j)) + ((1 - (p - i)) * y0 + (p - i) * y1) * (q - j)
    )
  }
  const limit = (x, k) => Math.max(b[k], Math.min(c[k], x))
  return {
    backend: 'CPU',
    reset(initial) {
      for (const x of s) x.set(initial)
    },
    step(index, motion) {
      map(motion, index, index + 1, (k, x, y) => {
        u[k] = lerp(s[0], x, y)
        v[k] = lerp(s[1], x, y, k)
        w[k] = lerp(s[2], x, y)
      })
      map(motion, index + 1, index, (k, x, y) => {
        s[1][k] = limit(v[k] + 0.5 * (s[1][k] - lerp(v, x, y)), k)
        vCorrection[k] = s[2][k] + 0.5 * (s[2][k] - lerp(w, x, y))
      })
      s[0].set(u)
      map(motion, index, index + 1, (k, x, y) => {
        lerp(s[2], x, y, k)
        w[k] = limit(lerp(vCorrection, x, y), k)
      })
      s[2].set(w)
    },
    snapshot() {
      return s.map((data) => data.slice())
    },
    close() {},
  }
}

export function gpuSolver(gl) {
  const sim = transport(gl, n)
  const textures = methods.map(() => [sim.field(), sim.field()])
  let active = 0
  return {
    backend: 'WebGL 2',
    reset(initial) {
      active = 0
      const x = Float32Array.from(initial)
      for (const pair of textures) sim.upload(pair[0], x)
    },
    step(index, motion) {
      methods.forEach((mode, i) =>
        sim.step(mode, textures[i][active], textures[i][1 - active], index, count, motion),
      )
      active = 1 - active
    },
    snapshot() {
      return textures.map((pair) => sim.read(pair[active]))
    },
    close() {
      sim.dispose()
    },
  }
}
