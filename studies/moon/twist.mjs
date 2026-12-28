/** Compare the actual WebP and runtime GLSL against the archived raw tiles, offline. */
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { openBrowser, engine } from '../../tests/engines.mjs'
import assert from 'node:assert/strict'

const data = (file) => readFileSync(new URL(file, import.meta.url))
const image = data('../../docs/moon/workshop/twist.webp')
const shader = data('../../web/moon/turn.glsl').toString()
const archive = gunzipSync(data('./turn-runs.bin.gz'))
const start = 4 + archive.readUInt32LE(0)
const n = 128 * 128 * 3
const wanted = Buffer.concat(
  Array.from({ length: 16 }, (_, i) => archive.subarray(start + 2 * i * n, start + (2 * i + 1) * n)),
)
const browser = await openBrowser(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] }
    : undefined,
)
try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (/CONTEXT_LOST/.test(m.text())) console.log('Lost the graphics context')
  })
  const result = await page.evaluate(
    async ({ shader, tex, tiles }) => {
      const canvas = document.createElement('canvas')
      const width = (canvas.width = 143)
      canvas.height = width
      const img = new Image()
      img.src = 'data:image/webp;base64,' + tex
      await img.decode()
      const table = Uint8Array.from(atob(tiles), (c) => c.charCodeAt(0))
      const gl = canvas.getContext('webgl2', { antialias: false })
      if (!gl) throw Error('WebGL 2 required')
      function alive(where) {
        if (gl.isContextLost()) throw Error('Context lost while ' + where)
      }
      alive('decoding')
      const sample = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, sample)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      alive('uploading texture')
      gl.disable(gl.DITHER)
      const program = gl.createProgram()
      function attach(type, source) {
        const s = gl.createShader(type)
        gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + source)
        gl.compileShader(s)
        alive('compiling shader')
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
        gl.attachShader(program, s)
      }
      attach(
        gl.VERTEX_SHADER,
        'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',
      )
      attach(
        gl.FRAGMENT_SHADER,
        shader +
          '\nuniform vec4 setup;out vec4 result;void main(){result=vec4(lossAt((gl_FragCoord.xy-71.5)*.25+setup.xy,setup.z,setup.w),1.);}',
      )
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
      gl.useProgram(program)
      gl.uniform1f(gl.getUniformLocation(program, 'castTurn'), 1)
      const loc = gl.getUniformLocation(program, 'setup')
      const pixels = new Uint8Array(4 * width * width)
      const frac = (n) => n - Math.floor(n)
      let count = 0,
        delta = 0,
        outside = 0,
        large = 0,
        peak = 0
      for (const row of [0, 1]) {
        const turns = [
          -1,
          -0.001,
          0,
          0.001,
          0.3125,
          0.99,
          0.999,
          1,
          1.0001,
          ...Array.from({ length: 17 }, (_, i) => (i + 0.275) / 17),
        ]
        for (const t of turns) {
          const xShift = Math.sin(16 * t) * 0.083,
            zShift = Math.sin(38 * t) * 0.074
          gl.uniform4f(loc, xShift, zShift, t * Math.PI * 2, row)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
          gl.readPixels(0, 0, width, width, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
          const f = frac(t) * 8,
            a = Math.floor(f),
            b = (a + 1) % 8
          for (let j = 0; j < width; j++)
            for (let i = 0; i < width; i++) {
              const x = (i - 71) * 0.25 + xShift,
                z = (j - 71) * 0.25 + zShift
              const s = Math.max(0, Math.min(1, (16 - Math.max(Math.abs(x), Math.abs(z))) / 1.25))
              const strength = s * s * (3 - 2 * s)
              const coord = (q) => Math.max(0, Math.min(127, 4 * q + 63.5))
              const u = coord(x),
                v = coord(z)
              const at = (k, c) => {
                const val = (du, dv) =>
                  table[
                    3 *
                      ((row * 8 + k) * 128 * 128 +
                        Math.min(127, Math.floor(v) + dv) * 128 +
                        Math.min(127, Math.floor(u) + du)) +
                      c
                  ]
                const line = (dv) => val(0, dv) * (1 - frac(u)) + val(1, dv) * frac(u)
                return line(0) * (1 - frac(v)) + line(1) * frac(v)
              }
              for (let c = 0; c < 3; c++) {
                const rendered = pixels[4 * (j * width + i) + c]
                const expected = Math.round(strength * (at(a, c) * (1 - frac(f)) + at(b, c) * frac(f)))
                const residual = Math.abs(expected - rendered)
                if (residual > 0) delta++
                if (!s && rendered !== 0) outside++
                if (residual > 2) large++
                peak = Math.max(peak, residual)
                count++
              }
            }
        }
      }
      if (gl.getError()) throw Error('WebGL error')
      return { count, delta, peak, large, outside }
    },
    { shader, tex: image.toString('base64'), tiles: wanted.toString('base64') },
  )
  console.log(engine, browser.version(), result)
  assert.equal(result.count, 52 * 143 * 143 * 3)
  assert.equal(result.outside, 0)
  assert.equal(result.large, 0)
} finally {
  await browser.close()
}
