import { Mesh, DynamicDrawUsage, Quaternion } from 'three'
import { bird, eyeSurface } from './bird.mjs'
import { rad, Fabric, V, mix, smooth } from './form.mjs'
import { uncurl } from './perch.mjs'
import { behavior } from './track.mjs'

const pivot = V(0, 32, 0)
const skull = V(-3, 63, 0)
const eyeCenter = (side) => eyeSurface(side)(0, 0, 2.12).p.sub(skull)

// A light membrane crosses the cornea from the bill side.
function lids(head, portrait) {
  const f = new Fabric()
  for (const side of [1, -1]) {
    const spot = eyeSurface(side, portrait)
    f.grid(
      29,
      19,
      (u, v) => {
        const a = (2 * u - 1) * 1.08,
          b = (2 * v - 1) * Math.sqrt(Math.max(0.000001, 1.18 - a * a))
        const r = Math.hypot(a, b)
        const { p, n } = spot(Math.atan2(b, a), r, 2.245 - 1.31 * r * r)
        f.put(p.sub(skull), n, 0x566776, u, v, 6, 0.72, 0.04, 0.86)
      },
      side < 0,
    )
  }
  const geo = f.finish()
  const mesh = new Mesh(geo, head.material)
  mesh.layers.enable(1)
  mesh.name = 'Blink'
  head.add(mesh)
  // Keep the shape curved by exposing columns of the fixed grid in order.
  const indices = geo.index.array.slice()
  const rows = 19,
    columns = 29
  let j = 0
  for (let i = 0; i < columns; i++)
    for (const s of [0, 1])
      for (let row = 0; row < rows; row++) {
        const base = ((s * rows + row) * columns + i) * 6
        for (let k = 0; k < 6; k++) geo.index.array[j++] = indices[base + k]
      }
  return (alpha) => {
    mesh.visible = alpha > 0
    geo.setDrawRange(0, Math.round(alpha * columns) * rows * 2 * 6)
  }
}

function legs(mesh, model) {
  const { position, normal } = mesh.geometry.attributes
  const anchor = position.array.slice(),
    fixed = normal.array.slice()
  const pull = new Float32Array(position.count)
  const folded = new Float32Array(anchor.length)
  const stand = V(),
    home = V(),
    local = V(),
    saved = V(),
    q = new Quaternion()
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = stand.fromBufferAttribute(position, i)
    const k = (pull[i] = smooth(1.87, 9.0, y))
    const side = i < position.count / 2 ? -1 : 1
    const d = smooth(-10, 11, x)
    folded[3 * i] = mix(7.2 + 0.19 * x + 0.54 * y, x, k)
    folded[3 * i + 1] = mix(-2.7 + 0.39 * y - 4 * d, y, k)
    folded[3 * i + 2] = mix(0.32 * z + 4.6 * side, z, k)
  }
  position.setUsage(DynamicDrawUsage)
  normal.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  let tucked = false
  return ({ lift, tuck, release }) => {
    if (tuck === 1 && tucked) return
    tucked = tuck === 1
    q.copy(model.quaternion).invert()
    // Below the ankle, map the branch-space bind pose through the inverse
    // trunk motion. High vertices follow the body. Lift releases the plant.
    for (let i = 0; i < position.count; i++) {
      home.fromArray(anchor, i * 3)
      const k = (1 - pull[i]) * (1 - lift)
      local.copy(home)
      if (release > 0 && k > 0) uncurl(local, release)
      local.sub(model.position).applyQuaternion(q)
      home.lerp(local, k).lerp(saved.fromArray(folded, i * 3), tuck)
      position.setXYZ(i, home.x, home.y, home.z)
      saved.fromArray(fixed, i * 3)
      saved.lerp(local.copy(saved).applyQuaternion(q), k).normalize()
      normal.setXYZ(i, saved.x, saved.y, saved.z)
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}

function fanTail(mesh) {
  const { position, uv } = mesh.geometry.attributes
  position.setUsage(DynamicDrawUsage)
  const rest = position.array.slice()
  let last = 0
  return ({ fan, flick }) => {
    mesh.rotation.z = flick * rad
    if (last === fan) return
    last = fan
    for (let i = 0; i < position.count; i++) {
      const t = uv.getY(i),
        z = rest[i * 3 + 2],
        d = fan * t
      position.setXYZ(
        i,
        rest[i * 3] - 0.018 * d * z * z,
        rest[i * 3 + 1] + 0.023 * d * z * z,
        z * (1 + 1.39 * d),
      )
    }
    position.needsUpdate = true
  }
}

// Use the identical trunk and skull transforms to sample an attachment
// off the display clock. No wing or eyelid buffers change when sampling.
export function poseCore(model, head, s) {
  model.rotation.set(s.bank * rad, s.yaw * rad, s.tilt * rad, 'YXZ')
  model.position.set(s.x, s.y, s.z).sub(pivot.clone().applyQuaternion(model.quaternion))
  head.rotation.set(0, s.turn * rad, (s.pitch - s.tilt) * rad, 'ZXY')
}

export function kingfisher(material, detail = 1, backing = false, portrait = false) {
  const { model, pose, wings, fly } = bird(material, detail, backing, portrait)
  const blink = lids(pose.head, portrait),
    tail = fanTail(pose.tail),
    tarsus = legs(pose.legs, model)
  const eyeA = eyeCenter(1),
    eyeB = eyeCenter(-1)
  const step = (seconds) => {
    const s = behavior(seconds)
    poseCore(model, pose.head, s)
    blink(s.blink)
    tail(s)
    tarsus(s)
    fly(s.pulse, s.spread, s.flare)
    model.updateWorldMatrix(true, true)
    return s
  }
  const markers = () => {
    const head = (p) => p.clone().applyMatrix4(pose.head.matrixWorld)
    const root = (p) => p.applyMatrix4(model.matrixWorld)
    return {
      a: head(eyeA),
      b: head(eyeB),
      bill: head(V(-64.25, 73.41, 0).sub(skull)),
      center: root(pivot.clone()),
      throat: head(V(-19, 67, 0).sub(skull)),
      left: wings[0].tip(),
      right: wings[1].tip(),
      tail: V(9.4, -38.5, 0).applyMatrix4(pose.tail.matrixWorld),
    }
  }
  return { model, pose, wings, step, markers }
}
