// A path in room pixels and a pose in millimetres. All input is local.
const Pivot = (() => {
  const rad = Math.PI / 180
  const scale = (a, s) => a.map(v => v * s)
  const add = (a, b) => a.map((v, i) => v + b[i])
  const sub = (a, b) => a.map((v, i) => v - b[i])
  const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
  const mag = v => Math.hypot(...v)
  const unit = v => scale(v, 1 / mag(v))
  const left = ([x, y]) => [y, -x]
  const aim = (q, old) => mag(q) < 1e-9 ? old : unit(q)

  function run({ target, side, steps, rule }) {
    const path = [[0, 0]]
    const initial = aim(target, [0, -1])
    let face = initial
    for (let n = 0; n < steps; n++) {
      const q = sub(target, path[n])
      const f = aim(q, face)
      let move = scale(left(f), side * 6)
      if (rule === 'screen') move = [-6 * side, 0]
      if (rule === 'arc' && mag(q) >= 1e-9) {
        const theta = side * 6 / mag(q)
        move = add(scale(q, 1 - Math.cos(theta)), scale(left(q), Math.sin(theta)))
      }
      path.push(add(path[n], move))
      face = rule === 'early' ? f : aim(sub(q, move), f)
    }
    const end = path.at(-1)
    const last = sub(target, end)
    return {
      path, face, end, initial,
      step: path[1],
      toward: dot(initial, path[1]),
      range: mag(last) - mag(target),
      error: mag(last) < 1e-9 ? null : Math.abs(Math.atan2(dot(left(face), last), dot(face, last)) / rad),
    }
  }

  // Row-major rotations acting on column vectors. Every pose maps child to parent.
  function yaw(angle) {
    const c = Math.cos(rad * angle), s = Math.sin(rad * angle)
    return [[c, 0, -s], [0, 1, 0], [s, 0, c]]
  }
  function roll(angle) {
    const c = Math.cos(rad * angle), s = Math.sin(rad * angle)
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]]
  }
  const transpose = r => r[0].map((_, i) => r.map(row => row[i]))
  const apply = (r, p) => r.map(row => dot(row, p))
  const mul = (r, s) => r.map(row => apply(transpose(s), row))
  const point = (a, p) => add(a.p, apply(a.r, p))
  const pose = (p = [0, 0, 0], r = yaw(0)) => ({ p, r })
  const chain = (a, b) => pose(point(a, b.p), mul(a.r, b.r))
  const inverse = a => pose(scale(apply(transpose(a.r), a.p), -1), transpose(a.r))
  const bolt = [720, -20, -60]
  function origin(cab) {
    const c = TRACE.cabs[cab]
    return chain(pose(c.origin, mul(yaw(c.yaw), roll(c.bank))), pose(c.seat, yaw(c.toe)))
  }
  function camera({ cab, frame, profile, rule, enabled }) {
    const rest = origin(cab)
    const live = profile === 'turn' || profile === 'tilt'
    const inputYaw = live ? TRACE.yaw[frame] : 0
    const dx = TRACE.lean[frame]
    const offset = live ? [dx, TRACE.heave[frame], -dx / 4] : [0, 0, 0]
    const head = pose(offset, mul(yaw(inputYaw), roll(profile === 'tilt' ? 30 : 0)))
    const lift = TRACE.lift[frame]
    const spring = pose([0, lift, 0])
    const bound = rule !== 'slot' || TRACE.cabs[cab].slot === 2
    const off = chain(rest, head)
    const expected = chain(chain(rest, spring), head)
    let on = expected
    if (!bound) on = off
    if (rule === 'head') on = chain(off, spring)
    if (rule === 'twice') on = chain(chain(chain(rest, spring), spring), head)
    if (rule === 'world') on = chain(spring, off)
    if (rule === 'old' && profile !== 'untracked') {
      const parent = chain(rest, spring)
      const write = chain(inverse(parent), off)
      on = chain(parent, write)
    }
    const eye = enabled ? on : off
    const delta = apply(transpose(rest.r), sub(eye.p, off.p))
    const nose = apply(transpose(rest.r), apply(eye.r, [0, 0, -1]))
    const heading = Math.atan2(nose[0], -nose[2]) / rad
    const mark = point(rest, bolt)
    return { eye, rest, bound, heading, delta, lift, mark, expected: enabled ? expected : off }
  }

  // Logical 800 × 500 frame. The projection agrees with the numerical check.
  function project(eye, world) {
    const [x, y, z] = apply(transpose(eye.r), sub(world, eye.p))
    if (z >= -30) return null
    const u = 400 - 440 * x / z, v = 250 + 440 * y / z
    return u >= 0 && u < 800 && v >= 0 && v < 500 ? [u, v] : null
  }
  return { run, camera, origin, project, bolt, point, add, sub, scale, mag, mul, yaw, roll, apply, transpose }
})()
