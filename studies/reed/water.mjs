import { Mesh, ShaderMaterial, SphereGeometry, WebGLRenderer } from 'three'
import { wetland } from '../../web/reed/wetland.mjs'
import { WATER } from '../../web/reed/track.mjs'

const width = 1200,
  height = 750
const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
const v = wetland(renderer, { layered: LIVE_LENS, portrait: LIVE_FACE, eyeGrid: LIVE_FACE ? 3 : 1 }),
  gl = renderer.getContext()
v.size(width, height)
v.camera.fov = 9.4
v.camera.updateProjectionMatrix()
const target = v.pool.mirror
const flag = { value: 0 }
const marker = new Mesh(
  new SphereGeometry(13, 36, 20),
  new ShaderMaterial({
    uniforms: { on: flag },
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float on;void main(){if(on<.5)discard;gl_FragColor=vec4(1.,0.,1.,1.);}',
  }),
)
marker.onBeforeRender = (_, scene, camera) => {
  flag.value = Number(camera !== v.camera)
}
v.bank.add(marker)
function read(time, clip, mirror = true, dy = null) {
  marker.visible = dy !== null
  if (marker.visible) marker.position.y = WATER + dy
  v.draw(time, 1920, { mirror, clip })
  const color = new Uint8Array(width * height * 4)
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, color)
  const reflection = new Uint8Array(target.width * target.height * 4)
  if (mirror) renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, reflection)
  return { color, reflection }
}
function compare(a, b) {
  if (a.length !== b.length) throw Error('Dimensions changed')
  let n = 0,
    strong = 0,
    mae = 0,
    peak = 0
  for (let i = 0; i < a.length; i += 4) {
    const r = Math.abs(a[i] - b[i]),
      g = Math.abs(a[i + 1] - b[i + 1]),
      c = Math.abs(a[i + 2] - b[i + 2])
    const k = Math.max(r, g, c)
    peak = Math.max(peak, k)
    mae += r + g + c
    if (k > 0) n++
    if (k >= 8) strong++
  }
  return [n, strong, peak, +(mae / (a.length * 0.75)).toFixed(6)]
}
window.waterTest = () => {
  const rows = []
  for (const [title, x, y, z, time] of [
    ['entry', -306, -160, 94, 7.737],
    ['exit', -557, -160, 94, 7.913],
  ]) {
    v.camera.lookAt(x, y, z)
    marker.position.set(x + 58, 0, z)
    for (const clip of [false, true]) {
      const base = read(time, clip)
      for (const [key, d] of [
        ['below', -28],
        ['above', 28],
        ['repeat', null],
        ['sky', null],
      ]) {
        const shot = read(time, clip, key !== 'sky', d)
        const rt = key === 'sky' ? ['', '', '', ''] : compare(base.reflection, shot.reflection)
        const final = compare(base.color, shot.color)
        rows.push([title, time, +clip, key, target.width, target.height, ...rt, ...final])
      }
    }
  }
  if (gl.getError()) throw Error('WebGL error')
  return rows
}
