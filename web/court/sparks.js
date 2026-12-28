/** Localized steel and lacquer contact effects in world space. */
import * as T from 'three'
import { stream } from './fall.js'
import { value } from './cloth.js'
import { overlay } from './litter.js'
import common from './sun.glsl'
import vertexShader from './forge.vert.glsl'
import fragment from './forge.frag.glsl'

function emit(stage, world, kind, count) {
  const attr = () =>
    new T.InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(T.DynamicDrawUsage)
  const launch = attr(),
    grainInfo = attr(),
    contact = attr()
  const grid = new T.PlaneGeometry(1, 1)
  const geom = new T.InstancedBufferGeometry()
  geom.index = grid.index
  for (const [name, a] of Object.entries({ ...grid.attributes, launch, grainInfo, contact }))
    geom.setAttribute(name, a)
  geom.instanceCount = count
  const ticks = value(0)
  const mat = new T.ShaderMaterial({
    uniforms: { ...stage.lights, ticks, frameSize: value(world.bath.size) },
    defines: kind === 'glow' ? { BURST: 1 } : {},
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader,
    fragmentShader: common + fragment,
    ...overlay,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
  })
  const mesh = new T.Mesh(geom, mat)
  mesh.visible = false
  mesh.frustumCulled = false
  mesh.renderOrder = 71
  stage.scene.add(mesh)
  let next = 0,
    stop = 0
  function point(t, p, flight, state) {
    const i = next
    next = (next + 1) % count
    contact.setXYZW(i, ...p, t)
    launch.setXYZW(i, ...flight)
    grainInfo.setXYZW(i, ...state)
    stop = Math.max(stop, t + 120 * (flight[3] + state[1]))
    contact.needsUpdate = launch.needsUpdate = grainInfo.needsUpdate = true
  }
  function reset() {
    contact.array.fill(0)
    launch.array.fill(0)
    grainInfo.array.fill(0)
    grainInfo.needsUpdate = true
    next = stop = 0
    mesh.visible = false
    launch.needsUpdate = contact.needsUpdate = true
  }
  function sample(t, enabled) {
    mesh.visible = enabled && t < stop
    ticks.value = t
  }
  function save() {
    return { next, stop, data: [launch, grainInfo, contact].map((a) => a.array.slice()) }
  }
  function restore(state) {
    next = state.next
    stop = state.stop
    for (const [i, a] of [launch, grainInfo, contact].entries()) {
      a.array.set(state.data[i])
      a.needsUpdate = true
    }
  }
  return { mesh, sample, point, reset, save, restore }
}

export function sparks(stage, world) {
  const spray = emit(stage, world, 'spray', 228)
  const light = emit(stage, world, 'glow', 4)
  const flash = stage.lights.heat,
    origin = stage.lights.ember
  let pulse = null
  function reset() {
    pulse = null
    flash.value.set(0, 0, 0)
    light.reset()
    spray.reset()
  }
  function strike(e, frame) {
    const parry = e.key === 'parry'
    const blocked = e.key === 'blocked'
    const win = e.key === 'score'
    if (!parry && !blocked && !win && e.key !== 'hit') return
    const amount = parry ? 59 : blocked ? 13 : win ? 31 : 23
    const scale = parry ? 1 : blocked ? 0.41 : 0.734
    const at = e.at
    const along = new T.Vector3(0, 0, 1).applyQuaternion(frame.weapon.q)
    const cut = new T.Vector3(0, -1, 0).applyQuaternion(frame.weapon.q)
    const across = along.clone().cross(cut)
    const rand = stream(844319 + e.wall * 691 + e.attacker * 147)
    for (let i = 0; i < amount; i++) {
      const direction = rand() > 0.37 ? 1 : -1
      const v = new T.Vector3()
        .addScaledVector(cut, (0.21 + rand() * 0.91) * direction)
        .addScaledVector(across, (rand() - 0.5) * (i % 3 === 0 ? 2.4 : 0.87))
        .addScaledVector(along, (rand() - 0.651) * 1.62)
      v.y += rand() * 0.87
      v.normalize().multiplyScalar((1.054 + rand() ** 1.274 * 7.4) * (0.75 + scale * 0.25))
      const life = (0.07 + rand() ** 1.78 * 0.246) * (0.49 + scale * 0.57)
      const delay = i % 7 ? 0.006 * rand() : 0.005 + rand() * 0.031
      const width = (0.93 + rand() ** 1.52 * 2.38) * (0.46 + 0.62 * scale)
      spray.point(e.wall, at, [v.x, v.y, v.z, life], [2.69 + rand() * 5.1, delay, rand(), width])
    }
    light.point(
      e.wall,
      at,
      [0.362 * scale, 0.261 * scale, 0, parry ? 0.138 : 0.098],
      [1, 0, scale, parry ? 1 : 0.183],
    )
    pulse = { at, tick: e.wall, scale, parry }
  }
  function sample(t, enabled = true) {
    light.sample(t, enabled)
    spray.sample(t, enabled)
    flash.value.set(0, 0, 0)
    if (!enabled || !pulse) return
    const left = 1 - (t - pulse.tick) / (pulse.parry ? 16 : 12)
    if (left <= 0) return
    const { at, scale, parry } = pulse
    origin.value.fromArray(at)
    flash.value.set(1, 0.59, parry ? 0.294 : 0.139).multiplyScalar(3.71 * scale * left ** 3)
  }
  function save() {
    return { pulse, light: light.save(), spray: spray.save() }
  }
  function restore(state) {
    pulse = state.pulse
    light.restore(state.light)
    spray.restore(state.spray)
  }
  return { strike, reset, sample, spray, light, save, restore }
}
