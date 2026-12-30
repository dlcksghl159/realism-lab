// All four comparisons use the same timestamps and geometry. Time is in seconds.
import { swell } from '../../skills/realism-lab/scripts/swell.mjs'
import { followLine, followArc } from '../../skills/realism-lab/scripts/follow.mjs'
import { alongSegment, critical } from '../../skills/realism-lab/scripts/response.mjs'
import { strand } from '../../skills/realism-lab/scripts/strand.mjs'
import { tau, frame, xyz, mix, lerp, linear, clamp, dot, sub, norm, add } from './space.mjs'
export const length = 8
export const anchor = [0.126, 1.433, 0]
export const sites = [
  [-0.36, 0.292, 0.065],
  [0, 1.193, 0.09],
  [0.36, 0.292, 0.065],
]
export const defaultSettings = {
  trial: 'water',
  fixed: true,
  s: 65,
  angle: 0,
  rate: 24,
  hz: 30,
  omega: 16,
}
export const modes = ['water', 'cloth', 'camera', 'marker']

// Five 1.6 s waves in the loop. Other periods close on the same end frame.
export function water(s, angle = 0) {
  const rows = [{ length: 4, amplitude: 0.2, steepness: s, omega: (5 * tau) / length }]
  if (angle) {
    const a = (angle * tau) / 360
    rows.push(
      {
        length: 4 * (5 / 8) ** 2,
        amplitude: 0.046,
        steepness: (1 - s) * 0.42,
        direction: [Math.cos(a), Math.sin(a)],
        phase: 1.97,
        omega: (8 * tau) / length,
      },
      {
        length: 4 * (5 / 13) ** 2,
        amplitude: 0.013,
        steepness: (1 - s) * 0.19,
        direction: [0.91, -0.39],
        phase: -0.47,
        omega: (13 * tau) / length,
      },
    )
  }
  return swell(rows)
}
// A geometry control, independent of the center height comparison.
export const floatRig = Object.freeze({ radius: 0.37, gain: 0.34, drag: 15, compliance: 0.0004 })

function slope(sea, t, x, radius, center) {
  if (!radius) return center.gradient
  const y = (u, v) => {
    const q = sea.at(x + u, v, t, { tolerance: 1e-6 })
    if (!q.ok) throw Error('Support point unresolved')
    return q.y
  }
  return [(y(radius, 0) - y(-radius, 0)) / (2 * radius), (y(0, radius) - y(0, -radius)) / (2 * radius)]
}

export function contact(sea, t, x = 0, rig = floatRig) {
  const truePoint = sea.at(x, 0, t),
    tag = sea.label(x, 0, t)
  if (!truePoint.ok) throw Error('Surface inverse is outside the budget')
  const [gx, gz] = slope(sea, t, x, rig.radius, truePoint)
  // Use one tilt on both sides of the comparison. This is a marker on
  // a prescribed path with a damped tilt, not a hydrodynamic hull.
  const pose = frame([x, truePoint.y, 0], [-rig.gain * gx, 1, -rig.gain * gz])
  const other = { ...pose, p: [x, tag.y, 0] }
  return { pose, other, truePoint, tag }
}

// A 4 s trip out and back. Accelerate for .25 s, coast, then brake.
function travel(s, dt) {
  const h = 0.125
  for (const a of [8, 0, -8, -8, 0, 8]) {
    if (dt <= 0) break
    const step = Math.min(dt, a ? 0.25 : 1.5)
    s = followArc(s, a, step, h)
    dt -= step
  }
  return s
}
function follow(rate) {
  const half = 0.125
  const initial = { x: -1.75, v: 0, c: -1.75 }
  const start = travel(travel(initial, 4), 4)
  const path = Array.from({ length: rate * 4 + 1 }, (_, i) => travel(start, i / rate))
  const decay = -Math.expm1(-Math.LN2 / (half * rate))
  const samples = []
  let a = start.c,
    b = start.c
  for (let cycle = 0; cycle < 3; cycle++) {
    samples.length = 0
    for (let i = 0; i <= rate * 4; i++) {
      const p = path[i]
      if (i > 0) {
        a = mix(a, p.x, decay)
        b = followLine(b, path[i - 1].x, p.x, 1 / rate, half)
      }
      samples.push({ x: p.x, v: p.v, ref: p.c, a, b })
    }
  }
  return (t) => samples[Math.round(t * rate) % (4 * rate)]
}

// Three visible fittings and two quick reversals. All coordinates are local
// to the buoy, so the accent and the real selection move with the same rig.
export const visits = [
  [0, 0],
  [0.35, 1],
  [0.43, 0],
  [1.28, 2],
  [1.4, 1],
  [1.57, 2],
  [2.48, 1],
  [2.58, 0],
  [3.36, 2],
  [3.488, 0],
]
const approach = (state, time, omega) => {
  const goal = sites[state.id],
    dt = Math.max(time - state.t, 0)
  const next = state.p.map((x, i) => critical({ x, v: state.v[i] }, goal[i], omega, dt))
  return { ...state, t: time, p: next.map((s) => s.x), v: next.map((s) => s.v) }
}
export function retarget(state, t, id, omega, fixed) {
  const { p, v } = approach(state, t, omega)
  return { id, p, t, start: p, v: fixed ? alongSegment(p, v, sites[id], omega) : v }
}
export function focus(state, t, omega) {
  const { p, v, id, start } = approach(state, t, omega)
  const d = sub(sites[id], start)
  const foot = lerp(start, sites[id], clamp(dot(sub(p, start), d) / (dot(d, d) || 1)))
  return { p, v, id, start, foot, error: norm(sub(p, foot)) }
}
function markers(omega, fix) {
  let state = { p: sites[0], v: [0, 0, 0], t: -4, id: 0 }
  const track = []
  for (let k = -1; k <= 0; k++)
    for (const [t, id] of visits) {
      state = retarget(state, t + k * 4, id, omega, fix)
      if (k === 0) track.push(state)
    }
  // Compare absolute times at the boundary. For example 4.35 - 4 can
  // land just before a selection that was scheduled at 0.35.
  track.push(...track.map((s) => ({ ...s, t: s.t + 4 })))
  return (time) => {
    const t = time === length ? 0 : time
    let i = track.length - 1
    while (i > 0 && t < track[i].t) i--
    return focus(track[i], t, omega)
  }
}

export const links = 6
const rest = 0.12
function cloth(rig, fps, pins, steps, passes, measure) {
  const dt = 1 / fps
  const root = pins[0]
  const chain = strand(
    Array.from({ length: links + 1 }, (_, i) => add(root, [rest * i, 0, 0])),
    Array(links).fill(0.012),
    rig.compliance,
  )
  const samples = []
  for (let n = 0; n < 2; n++) {
    samples.length = 0
    for (let i = 0; i < fps * length; i++) {
      const t = (tau * i) / (fps * length)
      if (n === 1) samples.push(chain.pos.map((p) => p.slice()))
      // Same force for the whole simulation tick under every policy.
      const breeze = [25 + 5 * Math.sin(19 * t), -9.81 + 7 * Math.sin(11 * t), 4.8 * Math.cos(13 * t)]
      chain.step(dt, (f) => lerp(pins[i], pins[i + 1], f), breeze, {
        substeps: steps,
        passes,
        drag: rig.drag,
      })
    }
  }
  if (measure) {
    const delta = norm(sub(chain.pos[links], samples[0][links]))
    measure.loopTip = delta
  }
  return samples
}
const error = (p, q) => norm(sub(p[links], q[links]))
function ribbons(rig, sea, hz, subject, trial) {
  const pin = (t) => xyz(contact(sea, t, subject(t), rig).pose, anchor)
  const pins = Array.from({ length: length * hz + 1 }, (_, i) => pin(i / hz))
  const loop = {}
  const b = cloth(rig, hz, pins, 6, 1, loop)
  const a = trial ? cloth(rig, hz, pins, 1, 6) : b
  const ref = trial ? cloth(rig, hz, pins, 36, 2) : b
  const len = b.length
  return (t, root) => {
    const f = t * hz,
      i = Math.floor(f) % len,
      j = (i + 1) % len,
      k = f - Math.floor(f)
    const actual = (frames) => {
      const pts = linear(frames[i], frames[j], k)
      // The comparison between simulation ticks is interpolated for display.
      // Maintain the exact attachment of both ribbons to the current mast.
      const d = sub(root, pts[0])
      return pts.map((p) => add(p, d))
    }
    const base = actual(a),
      current = actual(b),
      fine = actual(ref)
    return {
      base,
      current,
      fine,
      ea: error(base, fine),
      eb: error(current, fine),
      loopTip: loop.loopTip,
    }
  }
}

// A comparison may supply a different pin clock without changing the
// visible camera path or the cloth experiment.
export function pinClock({ trial, hz, subject }) {
  // Evaluate the known path at the pin's own times. Never reuse the last
  // visible camera tick as a moving attachment sample.
  if (trial === 'camera') return { hz: 60, subject: positionAt }
  return { hz: trial === 'cloth' ? hz : 30, subject }
}
export function positionAt(t) {
  return travel({ x: -1.75, v: 0, c: -1.75 }, t % 4).x
}
export function createTrial(settings = {}, clock = pinClock) {
  const opt = { ...defaultSettings, ...settings }
  const rig = { ...floatRig, ...settings.rig }
  const { s, angle, trial, rate, hz, omega } = opt
  const sea = water(s / 100, angle)
  const track = follow(rate),
    ride = trial === 'camera'
  const subject = (t) => (ride ? track(t).x : 0)
  const markA = markers(omega, false),
    markB = markers(omega, true)
  const pin = clock({ trial, hz, rate, subject })
  const ribbonsAt = ribbons(rig, sea, pin.hz, pin.subject, trial === 'cloth')
  function sample(time, fixed = opt.fixed, manual = null) {
    const display = ride ? Math.round(time * rate) / rate : time
    const t = clamp(display, 0, length)
    const driven = track(t)
    const x = ride ? driven.x : 0
    const { pose, other, truePoint, tag } = contact(sea, t, x, rig)
    const camera = ride ? (fixed ? driven.b : driven.a) : 0
    const body = trial === 'water' && !fixed ? other : pose
    const ribbons = ribbonsAt(t, xyz(body, anchor))
    const ribbon = trial === 'cloth' && !fixed ? ribbons.base : ribbons.current
    const m1 = manual?.a || markA(t),
      m2 = manual?.b || markB(t)
    const marker = fixed ? m2 : m1
    // Compare both decisions with the same tighter inverse. In the study we
    // check that reference separately against forward samples and the GPU grid.
    const referenceY = trial === 'water' ? sea.at(x, 0, t, { tolerance: 1e-13, steps: 48 }) : truePoint
    if (!referenceY.ok) throw Error('Tighter surface inverse failed')
    const errors =
      trial === 'cloth'
        ? [ribbons.ea, ribbons.eb]
        : trial === 'camera'
          ? [Math.abs(driven.a - driven.ref), Math.abs(driven.b - driven.ref)]
          : trial === 'marker'
            ? [m1.error, m2.error]
            : [Math.abs(tag.y - referenceY.y), Math.abs(truePoint.y - referenceY.y)]
    return {
      trial,
      t,
      sea,
      body,
      pose,
      other,
      truePoint,
      referenceY: referenceY.y,
      tag,
      fixed,
      driven,
      camera,
      ribbon,
      ribbons,
      marker,
      m1,
      m2,
      errors,
    }
  }
  return { sample, opt, sea, indicators: (t) => ({ a: markA(t), b: markB(t) }) }
}
