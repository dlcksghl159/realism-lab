/** Cross-check the CPU rasterizer against an independent WebGL2 draw.
 * Do not assume subpixel precision or an edge ownership rule across drivers. */
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { sampleContact, view } from './view.mjs'
const base = JSON.parse(await readFile(new URL('view.json', import.meta.url)))
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const result = { browser: browser.version(), shots: {} }
try {
  const p = await browser.newPage()
  for (const key of ['end', 'inset']) {
    const { blade, mask } = sampleContact(key)
    const matrices = base[key].rows.map(([az, el]) => view(az, el).matrix.toArray())
    const run = await p.evaluate(
      ({ blade, mask, matrices }) => {
        const canvas = document.createElement('canvas')
        const gl = canvas.getContext('webgl2', {
          antialias: false,
          alpha: false,
          depth: false,
          stencil: false,
        })
        if (!gl || gl.getContextAttributes().antialias) throw Error('Need single-sample WebGL 2')
        const debug = gl.getExtension('WEBGL_debug_renderer_info')
        const vendor = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null
        const program = gl.createProgram()
        function shader(kind, source) {
          const s = gl.createShader(kind)
          gl.shaderSource(s, source)
          gl.compileShader(s)
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
          gl.attachShader(program, s)
        }
        shader(
          gl.VERTEX_SHADER,
          `#version 300 es
      layout(location=0) in vec3 point;
      uniform mat4 view;
      void main(){gl_Position=view*vec4(point,1.0);}`,
        )
        shader(
          gl.FRAGMENT_SHADER,
          `#version 300 es
      precision highp float;
      out vec4 colour;
      void main(){colour=vec4(1.0);}`,
        )
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
        gl.useProgram(program)
        const matrix = gl.getUniformLocation(program, 'view')
        const meshes = [blade, mask].map(({ points, triangles }) => {
          const vao = gl.createVertexArray()
          gl.bindVertexArray(vao)
          gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
          gl.enableVertexAttribArray(0)
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(triangles), gl.STATIC_DRAW)
          return { vao, size: triangles.length }
        })
        const counts = {}
        for (const w of [320, 960]) {
          const h = (w * 9) / 16
          canvas.width = w
          canvas.height = h
          gl.viewport(0, 0, w, h)
          const pixels = new Uint8Array(w * h * 4)
          counts[w] = matrices.map((values) => {
            gl.uniformMatrix4fv(matrix, false, values)
            gl.colorMask(true, true, true, true)
            gl.clear(gl.COLOR_BUFFER_BIT)
            for (const [i, { vao, size }] of meshes.entries()) {
              gl.bindVertexArray(vao)
              gl.colorMask(i === 0, i === 1, false, false)
              gl.drawElements(gl.TRIANGLES, size, gl.UNSIGNED_INT, 0)
            }
            gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
            if (gl.getError() !== gl.NO_ERROR) throw Error('Readback failed')
            let a = 0,
              b = 0,
              both = 0
            for (let j = 0; j < pixels.length; j += 4) {
              const m = pixels[j] > 0,
                n = pixels[j + 1] > 0
              a += m
              b += n
              both += m && n
            }
            return [a, b, both]
          })
        }
        return { counts, vendor, precision: gl.getParameter(gl.SUBPIXEL_BITS) }
      },
      { blade, mask, matrices },
    )
    result.shots[key] = run.counts
    result.renderer = run.vendor
    result.bits = run.precision
    for (const [i, w] of [320, 960].entries()) {
      const same = run.counts[w].filter(([, , n], j) => !!n === !!base[key].rows[j][i + 2][2])
      console.log(key, w, 'same', same.length, 'of', matrices.length)
    }
  }
  console.log(result.bits, result.renderer)
  if (process.argv.includes('--write'))
    await writeFile(new URL('view-gpu.json', import.meta.url), JSON.stringify(result) + '\n')
} finally {
  await browser.close()
}
