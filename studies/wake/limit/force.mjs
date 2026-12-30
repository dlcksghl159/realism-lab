// An independent positive-compliance spring model. One 6-vector per free
// mass [x,y,z,vx,vy,vz]. No XPBD update, constraint multiplier or pose solve.
import assert from 'node:assert/strict'
import {
  seconds,
  mass,
  rest,
  compliance,
  drag,
  field,
  mast,
  gap,
  distance,
  closer,
} from './paths.mjs'

export const rates = [2880, 5760, 11520]
export const minLength = 0.00001

export function springs(root, count = 6, extension = 0) {
  const q = new Float64Array(count * 6)
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) q[6 * i + k] = root[k]
    q[6 * i] += (i + 1) * (rest + extension)
  }
  const [a, b, c, d, temp] = Array.from({ length: 5 }, () => new Float64Array(q.length))
  let shortest = Infinity

  // Equal and opposite edge forces. Compression is intentional.
  function derivative(state, root, g, out) {
    const inverse = 1 / (mass * compliance)
    let x = root[0],
      y = root[1],
      z = root[2]
    for (let i = 0; i < q.length; i += 6) {
      const dx = state[i] - x,
        dy = state[i + 1] - y,
        dz = state[i + 2] - z
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz)
      if (!(L >= minLength)) throw Error('Undefined or very short edge at an RK stage')
      shortest = Math.min(shortest, L)
      const u = (inverse * (L - rest)) / L
      const fx = u * dx,
        fy = u * dy,
        fz = u * dz
      out[i] = state[i + 3]
      out[i + 1] = state[i + 4]
      out[i + 2] = state[i + 5]
      out[i + 3] = g[0] - drag * state[i + 3] - fx
      out[i + 4] = g[1] - drag * state[i + 4] - fy
      out[i + 5] = g[2] - drag * state[i + 5] - fz
      if (i > 0) {
        out[i - 3] += fx
        out[i - 2] += fy
        out[i - 1] += fz
      }
      x = state[i]
      y = state[i + 1]
      z = state[i + 2]
    }
  }
  function stage(delta, dt) {
    for (let i = 0; i < q.length; i++) temp[i] = q[i] + dt * delta[i]
  }
  function step(dt, p0, pm, p1, g0, gm, g1) {
    derivative(q, p0, g0, a)
    stage(a, dt / 2)
    derivative(temp, pm, gm, b)
    stage(b, dt / 2)
    derivative(temp, pm, gm, c)
    stage(c, dt)
    derivative(temp, p1, g1, d)
    for (let i = 0; i < q.length; i++) q[i] += (dt / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])
  }
  function tip() {
    const i = q.length - 6
    return [q[i], q[i + 1], q[i + 2]]
  }
  function pose(pin) {
    const points = [pin.slice()]
    for (let i = 0; i < q.length; i += 6) points.push([q[i], q[i + 1], q[i + 2]])
    return points
  }
  return { step, tip, pose, minimum: () => shortest }
}

// Known curves are queried directly at every needed stage time and cached
// once per sea. Each coarser grid reads an exact subset. No interpolation
// between cached points for the curved input.
export function directClock(f) {
  const rate = 2 * rates.at(-1)
  const n = seconds * rate
  const pins = [],
    forces = []
  for (let i = 0; i <= n; i++) {
    pins.push(mast(f.sea, i / rate))
    forces.push(field(i / rate))
  }
  return { rate, pins, forces }
}

export function integrate(f, rate, mode = 'LH', clock = null, third = false, observe = 0) {
  // L interpolates between tick pins. C uses the mast at the RK stage.
  // H holds the tick's acceleration. V evaluates the varying wind on stage.
  assert(['LH', 'LV', 'CH', 'CV'].includes(mode))
  const steps = rate / f.hz
  assert(Number.isInteger(steps))
  const spacing = observe ? rate / observe : 0
  assert(Number.isInteger(spacing))
  const poses = []
  const stride = clock ? clock.rate / (2 * rate) : 0
  if (mode !== 'LH') assert(clock && Number.isInteger(stride))
  const m = springs(f.pins[0])
  const path = [],
    extra = []
  const scratch = Array.from({ length: 3 }, () => [0, 0, 0])
  let seam = 0
  for (let cycle = 0; cycle < (third ? 3 : 2); cycle++) {
    for (let i = 0; i < f.n; i++) {
      if (cycle === 1) path.push(m.tip())
      if (cycle === 2) extra.push(m.tip())
      const start = f.pins[i],
        end = f.pins[i + 1],
        g = f.forces[i]
      for (let j = 0; j < steps; j++) {
        const k = (i * steps + j) * 2 * stride
        let p0, pm, p1
        if (mode[0] === 'C') {
          p0 = clock.pins[k]
          pm = clock.pins[k + stride]
          p1 = clock.pins[k + 2 * stride]
        } else {
          p0 = scratch[0]
          pm = scratch[1]
          p1 = scratch[2]
          for (let l = 0; l < 3; l++) {
            const dx = end[l] - start[l]
            p0[l] = start[l] + dx * (j / steps)
            pm[l] = start[l] + dx * ((j + 0.5) / steps)
            p1[l] = start[l] + dx * ((j + 1) / steps)
          }
        }
        if (observe && cycle === 1 && (i * steps + j) % spacing === 0) poses.push(m.pose(p0))
        // Both boundary stages use the force INSIDE this tick. The next
        // tick will evaluate its own first stage at the same time.
        if (mode[1] === 'H') m.step(1 / rate, p0, pm, p1, g, g, g)
        else
          m.step(
            1 / rate,
            p0,
            pm,
            p1,
            clock.forces[k],
            clock.forces[k + stride],
            clock.forces[k + 2 * stride],
          )
      }
    }
    if (cycle === 1) seam = gap(m.tip(), path[0])
  }
  assert(Number.isFinite(seam))
  if (observe) assert.equal(poses.length, seconds * observe)
  return {
    path,
    poses,
    rate,
    seam,
    repeat: third ? distance(path, extra).rms : null,
    min: m.minimum(),
  }
}

export const resolved = (diff) => diff.rms <= 0.05 && diff.peak <= 0.5

export function refine(f, mode = 'LH', clock = null) {
  const more = closer.has(f.key)
  const low = integrate(f, rates[0], mode, clock)
  const mid = integrate(f, rates[1], mode, clock)
  const first = distance(low.path, mid.path)
  const high = more || !resolved(first) ? integrate(f, rates[2], mode, clock, more) : mid
  const last = high === mid ? first : distance(mid.path, high.path)
  return {
    low,
    mid,
    high,
    first,
    last,
    ok: resolved(last),
    min: Math.min(low.min, mid.min, high.min),
  }
}
