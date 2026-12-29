import {
  Scene,
  WebGLRenderer,
  OrthographicCamera,
  PlaneGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three'
import { holes } from './voids.mjs'
import { priority } from './lining.mjs'
import { daylight, sunlight } from '../../web/reed/light.mjs'
import { perch } from '../../web/reed/wood.mjs'
import { kingfisher } from '../../web/reed/actor.mjs'
import { camera } from './raster.mjs'
import { poseTimes, views } from './poses.mjs'

const width = 600,
  height = 450,
  resolution = 1536
const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
const gl = renderer.getContext()
const light = daylight(new Vector3(-0.68, 0.76, 0.48).normalize())
const material = priority(light),
  stage = new Scene(),
  shadow = sunlight(light, resolution)
const actor = kingfisher(material, 1, true)
stage.add(actor.model, perch(light))
renderer.setClearColor(0x342c21)

const plane = new Scene()
plane.add(
  new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: { depth: light.shadeDepth },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D depth;
 void main(){
    float d=texelFetch(depth,ivec2(gl_FragCoord.xy),0).r;
    float code=floor(.5+65535.*d);
    gl_FragColor=vec4(floor(code/256.)/255.,mod(code,256.)/255.,0.,1.);
 }`,
    }),
  ),
)
const ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
const bias = material.uniforms.supportMM
let choice = bias.value
function geometry(k) {
  bias.value = Math.max(0, k)
  for (const wing of [actor.pose.left, actor.pose.right])
    wing.geometry.setDrawRange(k < 0 ? 40 * 14 * 6 : 0, Infinity)
}
const depthBytes = new Uint8Array(4 * resolution * resolution)
function caster(state, k, mid) {
  geometry(k)
  renderer.setSize(resolution, resolution, false)
  const span = state.spread > 0.05 ? 308 : 185
  shadow.render(renderer, stage, mid, span)
  renderer.render(plane, ortho)
  gl.readPixels(0, 0, resolution, resolution, gl.RGBA, gl.UNSIGNED_BYTE, depthBytes)
  const out = new Uint16Array(resolution * resolution)
  for (let i = 0; i < out.length; i++) out[i] = depthBytes[4 * i] * 256 + depthBytes[4 * i + 1]
  geometry(choice)
  return out
}
function compareDepth(first, second, state) {
  let changed = 0,
    max = 0,
    lost = 0,
    gained = 0,
    nearer = 0
  for (let i = 0; i < first.length; i++) {
    if (first[i] === second[i]) continue
    changed++
    if (first[i] > second[i]) nearer++
    if (!first[i] || !second[i]) throw Error('Unexpected zero depth')
    if (first[i] === 65535) gained++
    if (second[i] === 65535) lost++
    max = Math.max(max, second[i] - first[i])
  }
  return {
    changed,
    maxMM: +((max * 2 * (state.spread > 0.05 ? 308 : 185)) / 65535).toFixed(4),
    lost,
    gained,
    nearer,
  }
}
function compareColor(a, b) {
  let pixels = 0,
    large = 0,
    biggest = 0,
    diff = 0
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(
      Math.abs(a[i] - b[i]),
      Math.abs(a[i + 1] - b[i + 1]),
      Math.abs(a[i + 2] - b[i + 2]),
    )
    if (d > 0) pixels++
    if (d >= 16) large++
    biggest = Math.max(biggest, d)
    diff += d
  }
  return { pixels, large, biggest, diff }
}
function render(yaw, pitch, middle) {
  const cam = camera(yaw, pitch, width / height)
  cam.position.add(middle)
  cam.position.y -= 32
  cam.lookAt(middle)
  cam.updateMatrixWorld()
  renderer.render(stage, cam)
  const dst = new Uint8Array(width * height * 4)
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, dst)
  return dst
}
window.compareCasters = (cut) => {
  choice = cut ? -1 : 6
  const rows = []
  for (const time of poseTimes(false)) {
    const state = actor.step(time / 1000)
    const middle = actor.markers().center
    const directions = views(false)
    const base = caster(state, 0, middle)
    renderer.setSize(width, height, false)
    const ref = directions.map(([yaw, pitch]) => render(yaw, pitch, middle))
    const current = caster(state, choice, middle)
    const depth = compareDepth(base, current, state)
    if (cut) {
      const classification = holes(
        Uint8Array.from(current, (v) => +(v !== 65535)),
        resolution,
      ).ext
      depth.external = depth.internal = 0
      for (let j = 0; j < current.length; j++)
        if (base[j] !== 65535 && current[j] === 65535) {
          if (classification[j] === 1) depth.external++
          else depth.internal++
        }
    }
    renderer.setSize(width, height, false)
    directions.forEach(([yaw, pitch], i) => {
      const second = render(yaw, pitch, middle)
      const delta = compareColor(ref[i], second)
      rows.push({ time, yaw, pitch, ...depth, ...delta })
    })
  }
  if (gl.getError()) throw Error('WebGL error')
  return rows
}
