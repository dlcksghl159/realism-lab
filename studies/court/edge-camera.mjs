/** Synchronous color and coverage crops for edge-frames.mjs. */
import * as T from 'three'
import { Bout } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'
import { assemble } from '../../web/court/stage.js'
import { landscape } from '../../web/court/world.js'

const canvas = document.querySelector('canvas')
const base = new URL('./gear/', location.href)
const stage = await assemble(canvas, base)
const world = await landscape(stage, base, { samples: 4 })
const { renderer: r, scene, director } = stage
const { camera } = director
const layer = new URLSearchParams(location.search).get('layer')
const scenery = [world.outcrops, world.timber, world.crown]
if (layer === 'bare' || layer === 'color') {
  for (const obj of scenery) obj.visible = false
  world.fixed.draw()
}
for (const obj of scenery) obj.visible = layer === 'both' || layer === 'color'
const { costume, rig } = stage.figures[1]
const source = costume.mesh
const gl = r.getContext()
const mask = new T.WebGLRenderTarget(1, 1, { samples: 4, type: T.UnsignedByteType })
if (r.capabilities.maxSamples < 4) throw Error('Four samples required')
const objects = []
const solo = 3
source.layers.enable(solo)

// Use identical vertex stages and discard rules. Replace only the fragment
// output. A blocker must still write depth even when it contributes no white.
scene.traverse((mesh) => {
  if (!mesh.isMesh) return
  const regular = mesh.material
  const { vertexShader, fragmentShader, uniforms, side, depthWrite, defines } = regular
  const coverage = new T.ShaderMaterial({
    uniforms,
    defines,
    vertexShader,
    side,
    depthWrite,
    fragmentShader:
      '#define main originalMain\n' +
      fragmentShader +
      '\n#undef main\nvoid main(){originalMain();float marked=' +
      (mesh === source ? 'steel.x>.5 && steel.z>=.153 ? 1. : 0.' : '0.') +
      ';gl_FragColor=vec4(marked,marked,marked,1.);}',
  })
  objects.push({ mesh, regular, coverage })
})

const game = new Bout()
const poses = []
for (let t = 0; t <= 762; t++) {
  poses.push(game.image(1))
  game.step(demonstrate(game))
}
const weapon = rig.i.sword
const root = rig.rest[weapon]
const mm = costume.uniforms.unitSize.value
const { position: pos, links } = source.geometry.attributes
const points = []
for (let i = 0; i < pos.count; i++)
  if (links.getX(i) === weapon) {
    const v = new T.Vector3().fromBufferAttribute(pos, i).multiplyScalar(mm)
    if (v.z >= root.z + 0.12) points.push(v)
  }
if (points.length < 80) throw Error('Missing blade geometry')
const matrix = new T.Matrix4()
const vec = new T.Vector3()

function crop(w, h) {
  const mv = new T.Matrix4().multiplyMatrices(source.matrixWorld, rig.bones[weapon])
  matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mv)
  let l = w,
    t = h,
    rr = 0,
    b = 0
  const project = (p) => {
    vec.copy(p).applyMatrix4(matrix)
    return [(vec.x + 1) * w * 0.5, (1 - vec.y) * h * 0.5]
  }
  for (const p of points) {
    const [x, y] = project(p)
    l = Math.min(l, x)
    rr = Math.max(rr, x)
    t = Math.min(t, y)
    b = Math.max(b, y)
  }
  const x = Math.max(0, Math.floor(l) - 8),
    y = Math.max(0, Math.floor(t) - 8)
  const width = Math.max(1, Math.min(w, Math.ceil(rr) + 8) - x)
  const height = Math.max(1, Math.min(h, Math.ceil(b) + 8) - y)
  function endpoint(v) {
    const [u, j] = project(root.clone().add(v))
    return [u - x, j - y]
  }
  const axis = [
    ...endpoint(new T.Vector3(0, -0.00024, 0.153)),
    ...endpoint(new T.Vector3(0, 0.059, 0.926)),
  ]
  const focal = vec.copy(root).applyMatrix4(mv).distanceTo(camera.position)
  return { x, y, width, height, axis, focal }
}

function encode(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(s)
}

function capture(rect, layer) {
  const { x, y, width: w, height: h } = rect
  const row = canvas.height - h - y
  const rgba = new Uint8Array(w * h * 4)
  const count = layer === undefined ? 3 : 1
  const data = new Uint8Array(w * h * count)
  if (layer !== undefined) {
    camera.layers.set(layer)
    r.setRenderTarget(mask)
    r.render(scene, camera)
    r.setRenderTarget(null)
    r.readRenderTargetPixels(mask, x, row, w, h, rgba)
  } else {
    gl.readPixels(x, row, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
  }
  for (let j = 0, k = 0; j < h; j++) {
    let p = 4 * w * (h - 1 - j)
    for (let i = 0; i < w; i++, p += 4) {
      data[k++] = rgba[p]
      if (count === 3) {
        data[k++] = rgba[p + 1]
        data[k++] = rgba[p + 2]
      }
    }
  }
  return encode(data)
}

function measure({ w, h, t, shoulder, full = false, obstruction = false }) {
  if (canvas.width !== w || canvas.height !== h) {
    r.setSize(w, h)
    mask.setSize(w, h)
  }
  director.shoulder = shoulder
  const f = poses[t]
  if (!f) throw Error('Tick out of range')
  director.frame(f, 1, w / h, true)
  stage.set(f, t / 120)
  const rect = crop(w, h)
  if (full) {
    rect.axis = rect.axis.map((v, i) => v + (i % 2 === 0 ? rect.x : rect.y))
    Object.assign(rect, { x: 0, y: 0, width: w, height: h })
  }
  let wall
  if (obstruction) {
    wall = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshBasicMaterial({ color: 0x000000 }))
    wall.position.set(0, 0, -0.34).applyMatrix4(camera.matrixWorld)
    wall.quaternion.copy(camera.quaternion)
    scene.add(wall)
  }
  const data = { t, w, h, shoulder, layer, ...rect }
  const u = costume.uniforms
  const bath = world.bath
  const take = (finish, blur, key) => {
    u.finish.value = finish
    u.markBlade.value = bath.keyline.value = key
    bath.dof.value.set(rect.focal, blur, 1)
    world.draw(camera)
    return capture(rect)
  }
  data.unchanged = take(0, 0, 0)
  data.focus = take(0, 2.2, 0)
  data.steel = take(1, 0, 0)
  data.border = take(0, 0, 1)
  for (const { mesh, coverage } of objects) mesh.material = coverage
  try {
    data.visible = capture(rect, 0)
    data.solo = capture(rect, solo)
  } finally {
    for (const { mesh, regular } of objects) mesh.material = regular
    camera.layers.set(0)
  }
  if (wall) {
    scene.remove(wall)
    wall.geometry.dispose()
    wall.material.dispose()
    if (
      atob(data.visible)
        .split('')
        .some((c) => c.charCodeAt(0) > 0) ||
      data.unchanged !== data.border
    )
      throw Error('Weapon visible through an opaque wall')
  }
  if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL error')
  return data
}
const gpu = gl.getExtension('WEBGL_debug_renderer_info')
window.instrument = {
  measure,
  device: gpu ? gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
}
