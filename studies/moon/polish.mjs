/** Exact change of direction on a perturbed normal. Flat periodic panels. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { openBrowser, engine } from '../../tests/engines.mjs'

const file = (x) => new URL(x, import.meta.url)
const filter = readFileSync(file('../../skills/realism-lab/scripts/coat.glsl'), 'utf8')
const periods = [8, 16, 32, 64, 128],
  angles = [18, 40, 70],
  scales = [0.012, 0.035],
  heights = [0.15, 1.5, 6, 18]
const turn = Math.PI * 2
const f = 256 / Math.tan(Math.PI * 0.1)
const cases = []
for (const angle of angles)
  for (const slope of scales) for (const h of heights) cases.push({ angle, slope, h })
const samples = 131072

function reference({ angle, slope, h }) {
  const s = Math.sin((turn * angle) / 360),
    c = Math.cos((turn * angle) / 360)
  const axes = periods.map(() => [
    [0, 0],
    [0, 0],
    [0, 0],
  ])
  let missing = 0,
    outside = 0
  for (let j = 0; j < samples; j++) {
    // Low discrepancy disk, then inverse CDF of the Rayleigh radius.
    const radius = slope * Math.sqrt(-2 * Math.log((j + 0.5) / samples))
    const theta = Math.PI * (3 - Math.sqrt(5)) * j
    const u = radius * Math.cos(theta),
      w = radius * Math.sin(theta)
    const k = (2 * (s + c * w)) / (1 + u * u + w * w)
    const outY = k - s
    if (outY <= 0) {
      missing++
      continue
    }
    const t = h / outY
    const x = t * k * u,
      z = t * (k * w - c)
    const scale = f / (24 + s * h - c * z)
    const a = x * scale,
      b = (c * h + s * z) * scale
    if (Math.max(Math.abs(a), Math.abs(b)) > 256) outside++
    for (let p = 0; p < 5; p++) {
      const factor = turn / periods[p]
      for (let axis = 0; axis < 3; axis++) {
        const phase = factor * (axis === 0 ? a : axis === 1 ? b : (a + b) * Math.SQRT1_2)
        axes[p][axis][0] += Math.cos(phase)
        axes[p][axis][1] += Math.sin(phase)
      }
    }
  }
  // The periodic signal is evaluated directly at each continuous hit address.
  const target = axes.map((triplet) =>
    Array.from({ length: 16 }, (_, phase) =>
      triplet.map(([x, y]) => {
        const t = (phase * turn) / 16
        return Number(
          (0.5 + (0.5 * (x * Math.cos(t) - y * Math.sin(t))) / (samples - missing)).toFixed(9),
        )
      }),
    ),
  )
  return { missing, outside, target }
}

function test({ filter, cases, periods, f }) {
  const canvas = document.createElement('canvas')
  canvas.width = cases.length
  canvas.height = 4
  const gl = canvas.getContext('webgl2', { antialias: false })
  if (!gl) throw Error('WebGL2 unavailable')
  gl.disable(gl.DITHER)
  function program(code) {
    const obj = gl.createProgram()
    function pass(type, src) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(obj, shader)
    }
    pass(
      gl.VERTEX_SHADER,
      'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',
    )
    pass(gl.FRAGMENT_SHADER, 'out vec4 color;\n' + code)
    gl.linkProgram(obj)
    if (!gl.getProgramParameter(obj, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(obj))
    return obj
  }
  const fill = program(`
 uniform vec2 frequency;
 void main(){
   vec2 dx=gl_FragCoord.xy-256.;
   vec3 phase=vec3(dx,(dx.x+dx.y)*.7071067811865476)*frequency.x+frequency.y;
   color=vec4(.5+.5*cos(phase),1.);
 }`)
  const read = program(
    filter +
      `
 uniform sampler2D image;
 uniform vec4 plan[24];
 void main(){
   vec4 cfg=plan[int(gl_FragCoord.x)];
   float surface=cfg.x, eye=24.*surface;
   float width=coatWidth(cfg.z,eye,cfg.y,cfg.w);
   int mode=int(gl_FragCoord.y);
   vec2 at=vec2(.5);
   vec3 value;
   if(mode==0)value=coatMip(image,at,0.);
   else if(mode==1)value=coatMip(image,at,coatWidth(6.,eye,cfg.y,cfg.w));
   else if(mode==2)value=coatMip(image,at,width);
   else value=coatLine(image,at,vec2(1./512.),vec2(0.,1.),width,surface);
   color=vec4(value,1.);
 }`,
  )
  const map = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, map)
  gl.texStorage2D(gl.TEXTURE_2D, 10, gl.RGBA8, 512, 512)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  const buffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0)
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Texture target')
  gl.useProgram(read)
  gl.uniform4fv(
    gl.getUniformLocation(read, 'plan[0]'),
    new Float32Array(cases.flatMap((c) => [Math.sin((c.angle * Math.PI) / 180), c.slope, c.h, f])),
  )
  const frequency = gl.getUniformLocation(fill, 'frequency')
  const result = cases.map(() => periods.map(() => []))
  for (let p = 0; p < periods.length; p++) {
    for (let j = 0; j < 16; j++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      gl.viewport(0, 0, 512, 512)
      gl.useProgram(fill)
      gl.uniform2f(frequency, (Math.PI * 2) / periods[p], (Math.PI * j) / 8)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(read)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      const bytes = new Uint8Array(cases.length * 4 * 4)
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
      for (let i = 0; i < cases.length; i++) {
        const row = []
        for (let k = 0; k < 4; k++) {
          const offset = (k * cases.length + i) * 4
          if (bytes[offset + 3] !== 255) throw Error('Incomplete output')
          row.push([...bytes.slice(offset, offset + 3)])
        }
        result[i][p].push(row)
      }
    }
  }
  if (gl.getError()) throw Error('WebGL error')
  return result
}

const exact = cases.map(reference)
const gpu = process.env.LAB_GPU === '1'
const browser = await openBrowser(
  gpu ? { channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] } : undefined,
)
try {
  const page = await browser.newPage()
  const output = await page.evaluate(test, { filter, cases, periods, f })
  const rows = cases.map((record, i) => ({ ...record, ...exact[i], rendered: output[i] }))
  const bytes = JSON.stringify({ periods, samples, engine, version: browser.version(), gpu, rows })
  const suffix = gpu ? '' : '-' + engine
  const path = file('polish' + suffix + '-runs.json.gz')
  if (process.argv.includes('--write')) writeFileSync(path, gzipSync(bytes, { level: 9 }))
  assert(bytes === gunzipSync(readFileSync(path)).toString(), 'Rasterizer, version or outputs differ')
  console.log(engine, browser.version(), gpu ? 'requested GPU' : 'default', rows.length)
} finally {
  await browser.close()
}
