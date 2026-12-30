/** The survey camera. World units in metres and seconds. Angles in degrees. */
export const hz = 60
export const firstTick = -30
export const lastTick = 126
export const degrees = Math.PI / 180
export const focal = 0.5 / Math.tan(30 * degrees)
export const aspect = 16 / 9
const gain = 1 - 2 ** (-1 / 6)
const turn = (n) => n - 360 * Math.floor(n / 360 + 0.5)
const center = (rows) => [0, 1, 2].map((i) => (rows[0][i] + rows[1][i] + rows[2][i]) / 3)
const delta = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Positive yaw to the right, pitch upwards, no roll. */
export function camera(eye, yaw, pitch) {
  const c = Math.cos(degrees * yaw),
    s = Math.sin(degrees * yaw)
  const u = Math.sin(degrees * pitch),
    w = Math.cos(degrees * pitch)
  return { eye, yaw, pitch, right: [c, 0, -s], up: [-s * u, w, -c * u], forward: [s * w, u, c * w] }
}

/** Unit screen with origin at the upper left. Keep off-screen coordinates. */
export function project(view, point) {
  const rel = delta(point, view.eye)
  const depth = dot(rel, view.forward)
  if (depth <= 0) return null
  const x = 0.5 + (focal * dot(rel, view.right)) / depth
  const y = 0.5 - (focal * aspect * dot(rel, view.up)) / depth
  return { x, y, depth }
}

export function fits(p, fraction = 1) {
  return !!p && 2 * Math.max(Math.abs(p.x - 0.5), Math.abs(p.y - 0.5)) <= fraction
}

export function pick(view, points, allowOutside) {
  let nearest = Infinity,
    target = -1
  for (let i = 0; i < points.length; i++) {
    if (!allowOutside && !fits(project(view, points[i]))) continue
    const d = Math.hypot(...delta(points[i], view.eye))
    if (d < nearest) {
      nearest = d
      target = i
    }
  }
  return target
}

function direction(eye, point) {
  const [x, y, z] = delta(point, eye)
  return [Math.atan2(x, z) / degrees, Math.atan2(y, Math.hypot(x, z)) / degrees]
}

function positions(scene, t, inside, side) {
  return scene.kites.map(([x, y, z, u, v, w], id) => {
    if (inside && id === 3) x = z * Math.tan(15 * degrees)
    return [side * (x + t * u), y + t * v, z + t * w]
  })
}

export function manualTurn(tick) {
  const u = Math.max(0, Math.min(1, (tick - firstTick) / 24))
  return -60 * (1 - u * u * (3 - 2 * u))
}

/**
 * One input trace. Select on the image at the press, render after assistance.
 * The mark expires after the photo but its identity persists in the trace.
 * Keep the optional manual offset separate from the experimental factors.
 */
export function shoot(
  scene,
  word,
  edit,
  {
    shutter = 21,
    gate = 1 / 3,
    inside = false,
    reflect = false,
    mark = true,
    manualYaw = 0,
    manualPitch = 0,
    releaseTick = word[3] === '1' ? 6 : -6,
  } = {},
) {
  if (!/^[01]{4}$/.test(word) || !['reserve', 'blend'].includes(edit))
    throw new RangeError('camera settings')
  if (
    !Number.isInteger(shutter) ||
    shutter < 0 ||
    shutter > lastTick ||
    !Number.isInteger(releaseTick) ||
    releaseTick < firstTick ||
    releaseTick > shutter ||
    !Number.isFinite(manualYaw) ||
    !Number.isFinite(manualPitch) ||
    !(gate > 0 && gate <= 1)
  )
    throw new RangeError('trace bounds')
  const group = word[0] === '1',
    allowOutside = word[1] === '1',
    height = word[2] === '1' ? 10 : 2
  const side = reflect ? -1 : 1
  const frames = []
  let yaw,
    pitch,
    target = -1,
    pressed = null
  let first = 0,
    reversed = false,
    lost = 0,
    beforeRelease
  for (let tick = firstTick; tick <= lastTick; tick++) {
    const t = tick / hz
    const eye = [0, height, t * scene.v]
    const points = positions(scene, t, inside, side)
    const held = tick < releaseTick
    if (tick <= releaseTick) {
      yaw = side * (manualTurn(tick) + manualYaw)
      pitch = manualPitch
    }
    if (tick === releaseTick) beforeRelease = { yaw, pitch }
    if (mark && tick === 0) {
      const view = camera(eye, yaw, pitch)
      target = pick(view, points, allowOutside)
      pressed = { view, eligible: points.map((p) => fits(project(view, p))) }
    }
    const live = tick >= 0 && tick <= shutter && target >= 0
    if (!held && (live || group)) {
      const stream = group ? direction(eye, center(points)) : null
      const subject = live ? direction(eye, points[target]) : null
      let [az, el] = subject || stream
      if (stream && subject && edit === 'blend') {
        az += 0.5 * turn(stream[0] - az)
        el += 0.5 * (stream[1] - el)
      }
      const move = turn(az - yaw) * gain
      yaw += move
      pitch += turn(el - pitch) * gain
      if (tick <= shutter && Math.abs(move) > 0.000001) {
        first ||= Math.sign(move)
        if (first !== Math.sign(move)) reversed = true
      }
    }
    const view = camera(eye, yaw, pitch)
    const projected = points.map((p) => project(view, p))
    const visible = projected.slice(0, 3).filter((p) => fits(p)).length
    if (tick >= 0 && tick <= shutter && visible === 0) lost++
    frames.push({ tick, t, held, view, points, projected, visible, live, target })
  }
  const photo = frames[shutter - firstTick]
  const p = photo.projected[target]
  const end = frames[Math.min(lastTick, releaseTick + hz * 2) - firstTick].view
  return {
    frames,
    pressed,
    photo,
    shutter,
    gate,
    releaseTick,
    result: {
      target,
      hit: fits(p, gate),
      sx: p?.x ?? null,
      sy: p?.y ?? null,
      ...beforeRelease,
      endYaw: end.yaw,
      endPitch: end.pitch,
      first,
      reversed,
      lost,
    },
  }
}
