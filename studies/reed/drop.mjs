import { WebGLRenderer } from 'three'
import { wetland } from '../../web/reed/wetland.mjs'
import { span } from '../../skills/realism-lab/scripts/look.mjs'
const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
const v = wetland(renderer, {
  samples: 0,
  layered: LIVE_LENS,
  portrait: LIVE_FACE,
  eyeGrid: LIVE_FACE ? 3 : 1,
})
const { camera, subject, material, tree, spray } = v
const probe = spray.drops.material
probe.transparent = false
probe.uniforms.readout = { value: 0 }
const snip = 'vec3 c=textureLod(behind,bankUV,.8).rgb;'
if (!probe.fragmentShader.includes(snip)) throw Error('Check the spray sampling path')
probe.fragmentShader =
  'uniform float readout;' +
  probe.fragmentShader.replace(
    snip,
    `
   vec2 raw=readout<.5?(mat3(viewMatrix)*normal).xy*.5+.5:readout<1.5?uv+normal.xy*vec2(.009,.013):bankUV;
   vec2 encoded=floor(clamp(raw,0.,1.)*65535.+.5);
   gl_FragColor=vec4(floor(encoded/256.),mod(encoded,256.))/255.;
   return;
   ` + snip,
  )
material.colorWrite = tree.material.colorWrite = false
function measure(width, height, time, x, y, z, roll) {
  v.size(width, height)
  camera.fov = span(9.4, Math.max(1, height / width))
  camera.lookAt(x, y, z)
  camera.rotateZ((roll * Math.PI) / 180)
  camera.updateProjectionMatrix()
  const frames = []
  for (const readout of [0, 1, 2]) {
    probe.uniforms.readout.value = readout
    v.draw(time, 1920)
    const pixels = new Uint8Array(4 * width * height)
    renderer.readRenderTargetPixels(subject, 0, 0, width, height, pixels)
    frames.push(pixels)
  }
  const read = (j, k) => (frames[j][k] * 256 + frames[j][k + 2]) / 65535
  const scale = v.fields.scales.value.x
  const values = [[], []]
  for (let i = 0; i < width * height; i++) {
    const index = i * 4
    if (!read(0, index) && !read(0, index + 1)) continue
    for (const j of [1, 2]) {
      const d = [0, 1].map((axis) => {
        const size = axis ? height : width
        const actual =
          ((read(j, index + axis) - 0.5) * (axis ? v.background.height : v.background.width)) / scale
        const pixel = axis ? Math.floor(i / width) : i % width
        const shift = (read(0, index + axis) * 2 - 1) * 0.013 * Math.min(width, height)
        return actual - (pixel + 0.5 - 0.5 * size + shift)
      })
      values[j - 1].push(Math.hypot(...d))
    }
  }
  const result = []
  for (const list of values) {
    if (!list.length) throw Error('Missing spray')
    list.sort((a, b) => a - b)
    for (const t of [0.5, 0.95, 1]) result.push(+list[Math.floor(t * (list.length - 1))].toFixed(4))
  }
  return {
    width,
    height,
    time,
    roll,
    samples: values[0].length,
    ...Object.fromEntries(
      ['old50', 'old95', 'oldMax', 'new50', 'new95', 'newMax'].map((k, i) => [k, result[i]]),
    ),
  }
}
window.dropTest = () => {
  const rows = []
  for (const [width, height] of [
    [1200, 750],
    [750, 1200],
    [641, 409],
    [409, 641],
  ])
    for (const roll of [0, 31])
      for (const q of [
        [7.771, -312, -165, 93],
        [7.913, -520, -173, 10],
        [8.0, -500, -168, 30],
      ]) {
        rows.push(measure(width, height, ...q, roll))
      }
  if (renderer.getContext().getError()) throw Error('WebGL error')
  return rows
}
