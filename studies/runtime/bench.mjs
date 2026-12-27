/** Offline, paired GPU microbenchmark. Run prepare.py first. */
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
const folder = new URL('../../.local/runtime/', import.meta.url)
const read = (name) => readFile(new URL(name, folder))
const input = JSON.parse(await read('input.json'))
const frag = await readFile(new URL('response.frag', import.meta.url), 'utf8')
const textures = {}
for (const level of Object.keys(input.levels))
  textures[level] = (await read(level + '.rgba16f')).toString('base64')
const checkOnly = process.argv.includes('--check')
const config = { width: 1920, height: 1080, repeats: 72, warmups: 24, draws: 4 }
const summary = { ...config, asset: input.asset, sha256: input.sha256, sessions: [] }
const rows = ['session,block,round,order,method,light_index,elapsed_ns']
for (let session = 0; session < (checkOnly ? 1 : 3); session++) {
  const args = ['--enable-gpu']
  if (process.platform === 'win32') args.push('--use-angle=d3d11')
  const browser = await chromium.launch({ channel: 'chromium', headless: true, args })
  try {
    const page = await browser.newPage()
    const run = await page.evaluate(
      async ({ input, frag, textures, config, session, checkOnly }) => {
        const { width, height, repeats, warmups, draws } = config
        const gl = document
          .createElement('canvas')
          .getContext('webgl2', { antialias: false, depth: false, alpha: false })
        if (!gl) throw Error('WebGL2 is unavailable')
        const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
        const gpu = gl.getExtension('WEBGL_debug_renderer_info')
        if (!timer || !gpu || !gl.getExtension('EXT_color_buffer_float'))
          throw Error('Need GPU timer, renderer and float render targets')
        const renderer = gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL)
        if (/swiftshader|llvmpipe|software|basic render/i.test(renderer))
          throw Error('Hardware acceleration required')
        const check = () => {
          const error = gl.getError()
          if (error !== gl.NO_ERROR || gl.isContextLost()) throw Error('WebGL error ' + error)
        }
        const texture = (format, w, h, pixels) => {
          const obj = gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D, obj)
          gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h)
          if (pixels) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.HALF_FLOAT, pixels)
          for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
            gl.texParameteri(gl.TEXTURE_2D, filter, gl.NEAREST)
          return obj
        }
        const maps = {}
        for (const [b, { width: w, height: h }] of Object.entries(input.levels)) {
          const bytes = Uint8Array.from(atob(textures[b]), (c) => c.charCodeAt(0))
          if (bytes.length !== w * h * 8) throw Error('Unexpected input length')
          maps[b] = texture(gl.RGBA16F, w, h, new Uint16Array(bytes.buffer))
        }
        const target = (format, w, h) => {
          const out = texture(format, w, h)
          gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer())
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out, 0)
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
            throw Error('Incomplete output')
          gl.viewport(0, 0, w, h)
          gl.clear(gl.COLOR_BUFFER_BIT)
        }
        const names = ['mean', 'variance', 'four']
        const programs = {}
        const vertex = `#version 300 es
        void main(){
          vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
          gl_Position=vec4(2.0*p-1.0,0.0,1.0);
        }`
        for (const method of names) {
          const program = gl.createProgram()
          const src = frag.replace('\n', '\n#define ' + method.toUpperCase() + '\n')
          for (const [type, text] of [
            [gl.VERTEX_SHADER, vertex],
            [gl.FRAGMENT_SHADER, src],
          ]) {
            const sh = gl.createShader(type)
            gl.shaderSource(sh, text)
            gl.compileShader(sh)
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh))
            gl.attachShader(program, sh)
          }
          gl.linkProgram(program)
          if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw Error(gl.getProgramInfoLog(program))
          const loc = (name) => gl.getUniformLocation(program, name)
          programs[method] = {
            program,
            V: loc('V'),
            L: loc('L'),
            H: loc('H'),
            field: loc('field'),
            size: loc('size'),
          }
        }
        gl.disable(gl.DITHER)
        const vec = (a) => [Math.sin((a * Math.PI) / 180), 0, Math.cos((a * Math.PI) / 180)]
        const use = (block, method) => {
          const p = programs[method]
          gl.useProgram(p.program)
          gl.bindTexture(gl.TEXTURE_2D, maps[method === 'four' ? block / 2 : block])
          gl.uniform1i(p.field, 0)
          gl.uniform2i(p.size, input.levels[block].width, input.levels[block].height)
          gl.uniform3fv(p.V, vec(45))
          return (angle) => {
            gl.uniform3fv(p.L, vec(angle))
            gl.uniform3fv(p.H, vec((45 + angle) / 2))
            gl.drawArrays(gl.TRIANGLES, 0, 3)
          }
        }
        target(gl.RGBA32F, 64, 64)
        const pixel = new Float32Array(4)
        let count = 0,
          maxAbs = 0,
          maxRatio = 0
        for (const { block, x, y, angle, ...expected } of input.probes) {
          for (const method of names) {
            use(block, method)(angle)
            gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, pixel)
            const diff = Math.abs(pixel[0] - expected[method])
            const allowed = 0.000001 + expected[method] * 0.005
            if (!(diff <= allowed))
              throw Error(
                'Invalid GPU result for ' + [block, method, x, y, angle, expected[method], pixel[0]],
              )
            count++
            maxAbs = Math.max(maxAbs, diff)
            maxRatio = Math.max(maxRatio, diff / allowed)
          }
        }
        check()
        const samples = []
        const result = { renderer, count, maxAbs, maxRatio, samples }
        if (checkOnly) return result
        target(gl.RGBA16F, width, height)
        check()
        // Six permutations, balanced within every group of six matched rounds.
        const order = ['012', '120', '201', '210', '102', '021']
        const draw = async (block, method, index) => {
          const render = use(block, method)
          const query = gl.createQuery()
          gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
          for (let i = 0; i < draws; i++) render(-65 + (40 * ((index + i) % 49)) / 48)
          gl.endQuery(timer.TIME_ELAPSED_EXT)
          gl.flush()
          const start = performance.now()
          while (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
            if (performance.now() - start > 8000) throw Error('Timer timeout')
            await new Promise((resolve) => setTimeout(resolve, 1))
          }
          if (gl.getParameter(timer.GPU_DISJOINT_EXT))
            throw Error('GPU clock disjoint. Discard the session.')
          const ns = gl.getQueryParameter(query, gl.QUERY_RESULT)
          gl.deleteQuery(query)
          check()
          if (!Number.isSafeInteger(ns) || ns <= 0) throw Error('Invalid elapsed time')
          return ns
        }
        gl.getParameter(timer.GPU_DISJOINT_EXT)
        for (let i = -warmups; i < repeats; i++) {
          for (const block of (i + session) % 2 ? [4, 16] : [16, 4]) {
            const schedule = order[(i + warmups + 2 * session + (block === 4 ? 3 : 0)) % 6]
            const index = ((i + warmups) * 13 + session * 17) % 49
            for (let k = 0; k < 3; k++) {
              const method = names[Number(schedule[k])]
              const ns = await draw(block, method, index)
              if (i >= 0) samples.push([session, block, i, k, method, index, ns].join(','))
            }
          }
        }
        return result
      },
      { input, frag, textures, config, session, checkOnly },
    )
    const { samples, ...info } = run
    console.log({ session, ...info, samples: samples.length })
    rows.push(...samples)
    summary.sessions.push({ browser: browser.version(), ...info })
  } finally {
    await browser.close()
  }
}
if (!checkOnly) {
  await writeFile(new URL('measurements.csv', folder), rows.join('\n') + '\n')
  await writeFile(new URL('device.json', folder), JSON.stringify(summary, null, 2) + '\n')
}
