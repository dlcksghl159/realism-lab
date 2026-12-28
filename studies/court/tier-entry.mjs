/** Swap whole mesh tiers while retaining the original skeleton and gameplay state. */
import './lens.mjs'
import * as T from 'three'
import { MeshoptDecoder as decoder } from 'meshoptimizer/decoder'
import { decode } from '../../web/court/mesh.js'
import { fitGlove, padSleeve } from '../../web/court/grip.js'
import { sequence } from '../../skills/realism-lab/scripts/sequence.mjs'
const { stage, world, show } = window.studio
const { renderer: r, scene, lights, director: d, figures } = stage
const { bath } = world
const gl = r.getContext()
const camera = d.camera
const names = {
  'granite-pass': 'land',
  timber: 'timber',
  pavilion: 'hall',
  terrace: 'terrace',
  crag: 'outcrops',
}
const roots = Object.entries(names).map(([key, id]) => [key, [world[id]]])
roots.push(['guards', figures.map((a) => a.costume.mesh)])
const original = Object.fromEntries(roots.map(([key, [mesh]]) => [key, mesh.geometry]))
const levels = { full: original }
let active = 'full'
const masks = figures.map(
  ({ costume }) =>
    new T.ShaderMaterial({
      uniforms: costume.uniforms,
      vertexShader: costume.mesh.material.vertexShader,
      fragmentShader: `varying vec3 steel;
    void main(){gl_FragColor=vec4(1.,steel.x>.5&&steel.z>=.153?1.:0.,0.,1.);}`,
      side: T.DoubleSide,
    }),
)
const matte = new T.WebGLRenderTarget(2, 2, { samples: 4 })
const colors = figures.map((a) => a.costume.mesh.material)
bath.ratio = lights.polish.value = 0
bath.glare.value = 0.053
bath.settle.value = 0.47
for (const u of figures) u.costume.uniforms.coarse.value = 1
bath.eye.dispose()
bath.eye.samples = 0
async function load(name) {
  if (levels[name]) return
  const assets = await Promise.all(
    roots.map(async ([key]) => {
      const f = await fetch('tier/' + name + '/' + key + '.bin')
      if (!f.ok) throw Error('Missing ' + key)
      const m = await decode(await f.arrayBuffer())
      if (key === 'guards') {
        fitGlove(m)
        padSleeve(m)
        if (JSON.stringify(m.spec.joints) !== JSON.stringify(figures[0].costume.spec.joints))
          throw Error('Skeleton mismatch')
      }
      return [key, m.geometry]
    }),
  )
  levels[name] = Object.fromEntries(assets)
}
let shadowGeometry = null
const cast = stage.cast.draw.bind(stage.cast)
const actors = figures.map((f) => f.costume.mesh)
stage.cast.draw = (...args) => {
  if (!shadowGeometry) return cast(...args)
  const back = actors.map((m) => m.geometry)
  for (const mesh of actors) mesh.geometry = shadowGeometry
  try {
    return cast(...args)
  } finally {
    actors.forEach((m, i) => {
      m.geometry = back[i]
    })
  }
}
async function shared(tier = 'paint') {
  const response = await fetch('tier/' + tier + '/caster.bin')
  if (!response.ok) throw Error('Missing caster')
  const buffer = await response.arrayBuffer(),
    raw = new Uint8Array(buffer, 4)
  const count = new DataView(buffer).getUint32(0, true)
  const ids = new Uint32Array(count)
  await decoder.ready
  decoder.decodeIndexBuffer(new Uint8Array(ids.buffer), count, 4, raw)
  const guards = new T.BufferGeometry()
  const model = original.guards
  if (ids.some((i) => i >= model.attributes.position.count)) throw Error('Invalid caster')
  for (const [key, attr] of Object.entries(model.attributes)) guards.setAttribute(key, attr)
  guards.setIndex(new T.BufferAttribute(ids, 1))
  levels.shared = { guards }
}
function choose(label, rebuild = true) {
  if (active === label) return
  const [worldTier, body = worldTier, shadow = body] = label.split('/')
  shadowGeometry = shadow === body ? null : levels[shadow].guards
  for (const [name, meshes] of roots) {
    const table = levels[name === 'guards' ? body : worldTier]
    for (const mesh of meshes) mesh.geometry = table[name]
  }
  const reset = active.split('/')[0] !== worldTier
  active = label
  if (!reset || !rebuild) return
  // The initial atlas is drawn before the game advances. Never bake the previous
  // test's wind pose into a subsequent comparison.
  const time = lights.time.value
  lights.time.value = 0
  world.fixed.draw()
  lights.time.value = time
}
function shot(label, c) {
  choose(label)
  camera.fov = 42
  return show({
    effects: false,
    aperture: 0,
    lens: {
      mode: 'budget',
      span: 5.2,
      flank: 1.175,
      upright: 3.15,
      budget: 1.4,
      zones: [0.014, 0.14, 0.014, 0.08],
      margins: [0.055, 0.14, 0.055, 0.235],
    },
    ...c,
  })
}
function frame(label, config) {
  const { w, h } = config
  shot(label, config)
  const a = new Uint8Array(w * h * 4),
    mask = new Uint8Array(w * h * 4)
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a)
  matte.setSize(w, h)
  r.setRenderTarget(matte)
  camera.layers.set(1)
  figures.forEach(({ costume }, i) => {
    costume.mesh.material = masks[i]
  })
  r.render(scene, camera)
  r.setRenderTarget(null)
  r.readRenderTargetPixels(matte, 0, 0, w, h, mask)
  figures.forEach(({ costume }, i) => {
    costume.mesh.material = colors[i]
  })
  camera.layers.set(0)
  if (gl.getError()) throw Error('GL sample')
  return { a, mask }
}
function assess(list, variants) {
  const { w, h } = list[0]
  const n = w * h
  const zones = { body: new Uint8Array(n), blade: new Uint8Array(n), rest: new Uint8Array(n) }
  const reference = list.map((shot) => frame('full', shot))
  function grow(area, i) {
    const x = i % w,
      y = Math.floor(i / w)
    for (let j = Math.max(0, y - 1); j <= Math.min(h - 1, y + 1); j++)
      area.fill(1, j * w + Math.max(x - 1, 0), j * w + Math.min(x + 2, w))
  }
  for (const { mask } of reference)
    for (let i = 0; i < n; i++) {
      if (mask[4 * i]) grow(zones.body, i)
      if (mask[4 * i + 1]) grow(zones.blade, i)
    }
  for (let i = 0; i < n; i++) zones.rest[i] = +!zones.body[i]
  const result = {}
  for (const label of variants) {
    const regions = Object.keys(zones).filter((k) => zones[k].some((v) => v > 0))
    const measures = regions.map((k) => sequence(w, h, zones[k]))
    const counts = regions.map(() => 0)
    const mass = [0, 0],
      lost = [0, 0],
      extra = [0, 0]
    for (let j = 0; j < list.length; j++) {
      const { a, mask } = frame(label, list[j]),
        ref = reference[j]
      for (const m of measures) m.push(ref.a, a)
      for (let i = 0; i < n; i++) {
        const p = i * 4
        if (
          Math.max(
            Math.abs(ref.a[p] - a[p]),
            Math.abs(ref.a[p + 1] - a[p + 1]),
            Math.abs(ref.a[p + 2] - a[p + 2]),
          ) >= 24
        )
          for (let k = 0; k < regions.length; k++) if (zones[regions[k]][i]) counts[k]++
        for (let k = 0; k < 2; k++) {
          const v = ref.mask[p + k],
            u = mask[p + k]
          mass[k] += v
          lost[k] += Math.max(0, v - u)
          extra[k] += Math.max(0, u - v)
        }
      }
    }
    const metrics = Object.fromEntries(
      regions.map((k, i) => [k, { ...measures[i].result(), over: counts[i] }]),
    )
    result[label] = { metrics, mass, lost, extra }
  }
  return result
}
Object.assign(window.studio, { load, choose, assess, shot, shared })
