import * as T from 'three'
import { impulse } from './step.js'
import { fitGroup, fitZones } from '../../skills/realism-lab/scripts/framing.mjs'
import { translated, actions, pointAt } from './motion.js'

export const rehearsalMargins = [0.04, 0.12, 0.04, 0.14]
const axes = new T.Matrix4(),
  v = new T.Vector3()
export function points(frame) {
  const { pose: p, feet, weapon: w, yaw } = frame
  const map = (x, y, z) => {
    const world = translated(frame, yaw, x, z)
    return new T.Vector3(world.x, y, world.z)
  }
  const shoulder = map(p[7], p[0] + 0.178, p[6])
  const head = new T.Vector3(0, 0.403, 0)
    .applyEuler(new T.Euler(p[3], yaw + p[2], p[4], 'YXZ'))
    .add(shoulder)
  head.y += 0.118
  return [
    ['head', head, 0.179],
    ...feet.flatMap(([x, y, z, angle, tilt]) =>
      [-0.054, 0.165].map((toe) => {
        const pt = new T.Vector3(0, -0.072, toe).applyEuler(new T.Euler(tilt, angle + yaw, 0, 'YXZ'))
        return ['foot', pt.add(map(x, y, z)), 0.044]
      }),
    ),
    ['grip', w.p, 0.067],
    ['tip', new T.Vector3(0, 0.059, 0.926).applyQuaternion(w.q).add(w.p), 0.019],
  ]
}
export function viewBasis(yaw, tilt) {
  const h = Math.cos(yaw),
    g = Math.sin(yaw),
    c = Math.cos(tilt),
    s = Math.sin(tilt)
  const right = new T.Vector3(-h, 0, g),
    up = new T.Vector3(g * s, c, h * s),
    back = new T.Vector3(-g * c, s, -h * c)
  return { right, up, back }
}
export function toView(world, origin, basis, r = 0) {
  const d = v.copy(world).sub(origin)
  return [d.dot(basis.right), d.dot(basis.up), d.dot(basis.back), r]
}
export function putCamera(camera, origin, { right, up, back }, [x, y, d], aspect) {
  camera.position.copy(origin).addScaledVector(right, x).addScaledVector(up, y).addScaledVector(back, d)
  camera.quaternion.setFromRotationMatrix(axes.makeBasis(right, up, back))
  camera.aspect = aspect
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return camera
}

// Forecast the authored motion in the current root frame. No future command or state.
const previews = new Map()
export function previewTips(frame) {
  const key = frame.action,
    clip = actions[key]
  if (!clip) return []
  if (!previews.has(key)) {
    const tips = []
    for (let i = 0; i < clip.finish; i += 4) {
      const w = pointAt({ x: 0, z: 0, yaw: 0 }, clip.sample(i))
      tips.push(new T.Vector3(0, 0.059, 0.926).applyQuaternion(w.q).add(w.p))
    }
    previews.set(key, tips)
  }
  const path = previews.get(key),
    i = Math.floor(frame.age / 4)
  const out = []
  for (const a of path.slice(Math.max(0, i - 3), i + 10)) {
    const p = translated(frame, frame.yaw, a.x, a.z)
    out.push(new T.Vector3(p.x, a.y, p.z))
  }
  return out
}
// Let the body and steel occupy different rectangles. Keep the hard body
// fit when the predicted tip needs a faster camera move than the budget.
export function playableView(rig, height) {
  rig.mode = 'budget'
  rig.span = 5.2
  rig.upright = Math.min(3.15, height * 0.0081)
  rig.budget = 1.4
  rig.zones = [0.014, rig.margins[1], 0.014, 0.08]
}
export function portraitView(rig, height, aspect, version = 'release') {
  playableView(rig, height)
  const use = aspect < 0.9 && version !== 'budget'
  const alternative = use && ['angle', 'reach', 'step'].includes(version)
  rig.span = use && !alternative ? 5.35 : 5.2
  rig.flank = alternative ? 0.984 : 1.175
  rig.yawRate = use ? 5.55 : 7.25
  rig.retreat = alternative ? 6.32 : 4.7
  rig.extra = use && version !== 'angle'
  rig.sidestep = use && (version === 'step' || !alternative)
}
export function compose(rig, frames, seconds, aspect, reset) {
  const { camera, azimuth, center, mode, tilt, margins } = rig
  const basis = viewBasis(azimuth, tilt)
  const subjects = [],
    tips = []
  for (const f of frames)
    for (const [part, p, radius] of points(f)) {
      if (mode !== 'fit' && part === 'tip') {
        tips.push(toView(p, center, basis, 0.036))
        continue
      }
      subjects.push(toView(p, center, basis, radius))
    }
  const lensAt = (s) =>
    fitGroup({ subjects: s, fov: camera.fov, aspect, near: camera.near, far: camera.far, margins })
  const bounded = mode === 'bounded'
  const zone = mode === 'zoned' || mode === 'budget'
  const body = lensAt(subjects)
  const tipMargins = rig.zones || [0.009, margins[1], 0.009, 0.038]
  const together = (v, actors = subjects) =>
    fitZones({
      groups: [
        { subjects: actors, margins },
        { subjects: v, margins: tipMargins },
      ],
      fov: camera.fov,
      aspect,
      near: camera.near,
      far: camera.far,
    })
  const lens = bounded ? lensAt(subjects.concat(tips)) : zone ? together(tips) : body
  if (!lens) throw Error('The pair exceeds the camera range')
  const direct = mode === 'fit'
  const room = mode === 'room' || bounded || zone
  const ahead = mode === 'lead' || room
  const soft = subjects.concat(tips)
  if (ahead)
    for (const f of frames) {
      for (const p of previewTips(f)) soft.push(toView(p, center, basis, 0.066))
    }
  const framing = ahead ? ((zone ? together(soft.slice(subjects.length)) : lensAt(soft)) ?? lens) : lens
  const neutral = Math.max(
    4.34,
    (rig.span ?? 4.55) / aspect + 0.21,
    (rig.upright ?? 0) / (1 - margins[1] - margins[3]),
  )
  let desired = room
    ? Math.max(neutral, lens.nearest + 0.235, Math.min(neutral + 0.66, framing.nearest + 0.17))
    : ahead
      ? Math.max(4.285, framing.nearest + 0.298)
      : direct
        ? lens.nearest
        : Math.max(4.185, lens.nearest + 0.315)
  if (rig.extra) {
    let ahead = framing.nearest
    if (rig.sidestep)
      for (const f of frames) {
        if (f.action !== 'slip' || !f.move || f.age >= 31) continue
        // Use the remaining, already committed root displacement as a soft target.
        const shift = translated({ x: 0, z: 0 }, f.yaw, ...impulse(f, f.age, f.age + 19))
        const offset = new T.Vector3(shift.x, 0, shift.z)
        const moved = points(f)
          .filter(([part]) => part !== 'tip')
          .map(([, p, r]) => toView(p.clone().add(offset), center, basis, r))
        const preview = together(soft.slice(subjects.length), subjects.concat(moved))
        if (preview) ahead = Math.max(ahead, preview.nearest)
      }
    desired = Math.max(desired, Math.min(neutral * 1.37, ahead))
  }
  // Keep pan in camera coordinates during an orbit. Reprojecting the old eye
  // onto the new axes would apply yaw lag a second time.
  const old = room ? rig.shift || [0, 0] : toView(camera.position, center, basis)
  const k = desired > rig.range ? (room ? (rig.retreat ?? 4.7) : 7.9) : room ? 1.16 : 1.68
  const depth =
    direct || reset ? desired : rig.range + (desired - rig.range) * (1 - Math.exp(-seconds * k))
  const [pan, pedestal] = framing.place([0, 0, depth])
  const d = lens.place([0, 0, depth])[2]
  const slow = direct || reset ? 1 : 1 - Math.exp(-seconds * (room ? 9 : ahead ? 10 : 16))
  let p = lens.place([old[0] + (pan - old[0]) * slow, old[1] + (pedestal - old[1]) * slow, d])
  if (mode === 'budget' && !reset && body) {
    const jump = Math.hypot(...p.map((v, i) => v - old[i]))
    const cap = (rig.budget ?? 1.43) * rig.range * seconds
    if (jump > cap) p = body.place(p.map((v, i) => old[i] + ((v - old[i]) * cap) / jump))
  }
  rig.range = p[2]
  rig.shift = p
  return putCamera(camera, center, basis, p, aspect)
}
