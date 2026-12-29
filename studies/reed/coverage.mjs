import { Scene, WebGLRenderer } from 'three'
import { priority, fitLining } from './lining.mjs'
import { holes, layerMask } from './voids.mjs'
import { daylight } from '../../web/reed/light.mjs'
import { kingfisher } from '../../web/reed/actor.mjs'
import { poseTimes, views } from './poses.mjs'
import { camera } from './raster.mjs'

const scale = typeof SIZE_FACTOR === 'undefined' ? 1 : SIZE_FACTOR
const width = 600 * scale,
  height = 450 * scale
const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
renderer.setSize(width, height, false)
const gl = renderer.getContext()
const material = priority(daylight()),
  stage = new Scene()
material.fragmentShader = material.fragmentShader.replace(
  'float nv=sat',
  `
   bool bridge=abs(coat.x-10.)<.01&&abs(coat.y-.5)<.01;
   gl_FragColor=vec4((bridge?3.:wing?2.:1.)/255.,0.,0.,1.);return;
   float nv=sat`,
)
let actor
renderer.setClearColor(0x000000)
const cells = new Uint8Array(width * height * 4)
function mask(cam, mm, taper = 0) {
  material.uniforms.taper.value = taper
  const open = mm === -1
  for (const wing of [actor.pose.left, actor.pose.right])
    wing.geometry.setDrawRange(open ? 40 * 14 * 6 : 0, Infinity)
  material.uniforms.supportMM.value = Math.max(0, mm)
  renderer.render(stage, cam)
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, cells)
  const ids = new Uint8Array(width * height)
  for (let i = 0; i < ids.length; i++) {
    const k = (ids[i] = cells[4 * i])
    if (
      k > 3 ||
      (k &&
        (!Math.floor(i / width) ||
          i >= (height - 1) * width ||
          i % width === 0 ||
          i % width === width - 1))
    )
      throw Error('Unexpected or clipped mask')
  }
  return ids
}
function count(ref, shot, removed) {
  let bird = 0,
    wing = 0,
    sheet = 0,
    base = 0,
    lost = 0,
    cover = 0,
    body = 0,
    gained = 0,
    needed = 0
  for (let j = 0; j < shot.length; j++) {
    const a = ref[j],
      b = shot[j]
    if (a) bird++
    if (a >= 2) wing++
    if (a === 3) {
      base++
      if (removed[j] === 0) needed++
      if (b === 2) cover++
      if (b === 1) body++
    }
    if (b === 3) sheet++
    if (a && !b) lost++
    if (!a && b) gained++
  }
  return { bird, wing, base, sheet, cover, body, lost, gained, needed }
}
window.measureBridge = ({ taper, extra, detail }) => {
  actor = kingfisher(material, detail, true)
  stage.add(actor.model)
  const rows = []
  const times = poseTimes(extra)
  for (const time of times) {
    const state = actor.step(time / 1000)
    const middle = actor.markers().center
    for (const [yaw, pitch] of views(extra)) {
      const cam = camera(yaw, pitch, width / height)
      cam.position.add(middle)
      cam.position.y -= 32
      cam.lookAt(middle)
      cam.updateMatrixWorld()
      const ref = mask(cam, 0),
        removed = mask(cam, -1)
      for (const value of taper ? [0, 10, 20, 30, 40, 50] : [-1, 0, 1, 2, 4, 6, 10]) {
        const test = taper
          ? mask(cam, 6, value)
          : value < 0
            ? removed
            : value === 0
              ? ref
              : mask(cam, value)
        rows.push({
          time,
          yaw,
          pitch,
          spread: +state.spread.toFixed(5),
          value,
          ...count(ref, test, removed),
        })
      }
    }
  }
  if (gl.getError()) throw Error('WebGL error')
  return rows
}
window.measureShape = ({ extra, detail, which }) => {
  actor = kingfisher(material, detail, true)
  const fit = [actor.pose.left, actor.pose.right].map(fitLining)
  stage.add(actor.model)
  const rows = []
  for (const time of poseTimes(extra)) {
    const state = actor.step(time / 1000)
    const middle = actor.markers().center
    const update = (length) => {
      actor.step(time / 1000)
      for (const w of fit) {
        w.setting.length = length
        if (state.spread > 0) w.apply(state.spread)
      }
    }
    for (const [yaw, pitch] of views(extra)) {
      const cam = camera(yaw, pitch, width / height)
      cam.position.add(middle)
      cam.position.y -= 32
      cam.lookAt(middle)
      cam.updateMatrixWorld()
      update(0)
      const ref = mask(cam, 6, 40),
        removed = mask(cam, -1)
      const background = holes(removed, width).ext
      for (const value of which) {
        if (value > 0) update(value)
        const test = value < 0 ? removed : value === 0 ? ref : mask(cam, 6, 40)
        rows.push({
          time,
          yaw,
          pitch,
          spread: +state.spread.toFixed(5),
          value,
          ...layerMask(test, ref, removed, background, width),
        })
      }
    }
  }
  if (gl.getError()) throw Error('WebGL error')
  return rows
}
