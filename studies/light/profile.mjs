/** WebGL2 transport verification and matched timer queries. No network required. */
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const out = new URL('../../.local/illumination/gpu/', import.meta.url)
const checked = process.argv.includes('--check')
const code = await readFile(new URL('../../docs/dye.js', import.meta.url), 'utf8')
const input = JSON.parse(await readFile(new URL('inputs.json', out), 'utf8'))
const buffers = {}
for (const [file, hash] of Object.entries(input)) {
  if (!/^[a-z0-9-]+\.f(32|64)$/.test(file)) throw Error('Unexpected input')
  const b = await readFile(new URL(file, out))
  if (createHash('sha256').update(b).digest('hex') !== hash) throw Error('Changed input')
  buffers[file] = b.toString('base64')
}
const config = { sizes: [512, 1024], steps: 64, draws: 4, repeats: 72, warmups: 24 }
const sessions = []
const queries = ['session,size,round,order,method,step,elapsed_ns']
const checks = [
  'session,motion,source,method,quarter,mae_vs_cpu,max_vs_cpu,mae_vs_truth,cpu_vs_truth,min_value,max_value',
]
for (let index = 0; index < (checked ? 1 : 3); index++) {
  const args = ['--enable-gpu']
  if (process.platform === 'win32') args.push('--use-angle=d3d11')
  const browser = await chromium.launch({ channel: 'chromium', headless: true, args })
  try {
    const page = await browser.newPage()
    await page.addScriptTag({ content: code.replace('export function transport', 'function transport') })
    const result = await page.evaluate(
      async ({ buffers, config, index, checked }) => {
        const { sizes, steps, draws, repeats, warmups } = config
        const gl = document
          .createElement('canvas')
          .getContext('webgl2', { antialias: false, alpha: false, depth: false })
        if (!gl) throw Error('WebGL2 unavailable')
        const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
        const info = gl.getExtension('WEBGL_debug_renderer_info')
        if (!timer || !info) throw Error('GPU timer or renderer unavailable')
        const renderer = gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
        if (/swiftshader|llvmpipe|software|basic render/i.test(renderer))
          throw Error('Hardware GL required')
        function check() {
          const e = gl.getError()
          if (e !== gl.NO_ERROR || gl.isContextLost()) throw Error('WebGL error ' + e)
        }
        const views = {}
        function unpack(key) {
          if (views[key]) return views[key]
          const raw = atob(buffers[key])
          const data = new Uint8Array(raw.length)
          for (let k = 0; k < raw.length; k++) data[k] = raw.charCodeAt(k)
          return (views[key] = key.endsWith('32')
            ? new Float32Array(data.buffer)
            : new Float64Array(data.buffer))
        }
        const methods = ['bilinear', 'limited', 'bfecc']
        const signals = ['ring', 'cross', 'bands', 'seeds']
        const rows = [],
          profile = []
        const n = 160,
          pixels = n * n
        const api = transport(gl, n)
        const pair = [api.field(), api.field()]
        let worstMean = 0,
          worstMax = 0
        for (const motion of ['translation', 'shear']) {
          for (const [j, field] of signals.entries()) {
            for (const method of methods) {
              api.upload(pair[0], unpack('start.f32').subarray(j * pixels, (j + 1) * pixels))
              for (let i = 0; i < steps; i++) {
                const out = pair[(i + 1) % 2]
                api.step(method, pair[i % 2], out, i, steps, motion)
                if ((i + 1) % (steps / 4)) continue
                const q = ((i + 1) * 4) / steps
                const values = api.read(out)
                const cpu = unpack(motion + '-' + q + '-' + method + '.f64')
                const exact = unpack(motion + '-' + q + '-truth.f64')
                let err = 0,
                  maximum = 0,
                  truth = 0,
                  baseline = 0,
                  minimum = Infinity,
                  peak = -Infinity
                for (let k = 0; k < pixels; k++) {
                  const p = j * pixels + k
                  const x = values[k],
                    expected = cpu[p],
                    abs = Math.abs(x - expected)
                  err += abs / pixels
                  maximum = Math.max(maximum, abs)
                  truth += Math.abs(x - exact[p]) / pixels
                  baseline += Math.abs(expected - exact[p]) / pixels
                  minimum = Math.min(x, minimum)
                  peak = Math.max(x, peak)
                }
                worstMean = Math.max(worstMean, err)
                worstMax = Math.max(worstMax, maximum)
                const record = [
                  index,
                  motion,
                  field,
                  method,
                  q,
                  err,
                  maximum,
                  truth,
                  baseline,
                  minimum,
                  peak,
                ].join(',')
                if (!(err <= 0.001 && maximum <= 0.05)) throw Error('Exceeded tolerance ' + record)
                rows.push(record)
              }
            }
          }
        }
        api.dispose()
        check()
        const reply = { renderer, worstMean, worstMax, rows, profile }
        if (checked) return reply
        const engines = sizes.map((size) => {
          const e = transport(gl, size)
          return {
            e,
            size,
            start: e.field(unpack('bands-' + size + '.f32')),
            buffers: [e.field(), e.field()],
          }
        })
        check()
        const orders = ['012', '120', '201', '210', '102', '021']
        async function measure(engine, method, step) {
          const { e, start, buffers } = engine
          const q = gl.createQuery()
          gl.beginQuery(timer.TIME_ELAPSED_EXT, q)
          let current = start
          for (let j = 0; j < draws; j++) {
            const output = buffers[j % 2]
            e.step(method, current, output, step + j, steps, 'shear')
            current = output
          }
          gl.endQuery(timer.TIME_ELAPSED_EXT)
          gl.flush()
          const before = performance.now()
          while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
            if (performance.now() - before > 12000) throw Error('Timer timeout')
            await new Promise((resolve) => setTimeout(resolve, 1))
          }
          if (gl.getParameter(timer.GPU_DISJOINT_EXT)) throw Error('Disjoint clock. Discard the run.')
          const ns = gl.getQueryParameter(q, gl.QUERY_RESULT)
          gl.deleteQuery(q)
          check()
          if (!Number.isSafeInteger(ns) || ns <= 0) throw Error('Invalid timer result')
          return ns
        }
        gl.getParameter(timer.GPU_DISJOINT_EXT)
        for (let round = -warmups; round < repeats; round++) {
          const i = round + warmups
          const step = (i * 17 + index * 13) % (steps - draws + 1)
          for (const slot of (i + index) % 2 ? [1, 0] : [0, 1]) {
            const order = orders[(i + slot * 3 + index * 2) % orders.length]
            for (let k = 0; k < methods.length; k++) {
              const method = methods[Number(order[k])]
              const ns = await measure(engines[slot], method, step)
              if (round >= 0) profile.push([index, sizes[slot], round, k, method, step, ns].join(','))
            }
          }
        }
        for (const engine of engines) engine.e.dispose()
        check()
        return reply
      },
      { buffers, config, index, checked },
    )
    const { rows, profile, ...metadata } = result
    console.log(index, metadata, rows.length, 'field checks,', profile.length, 'timings')
    sessions.push({ browser: browser.version(), ...metadata })
    checks.push(...rows)
    queries.push(...profile)
  } finally {
    await browser.close()
  }
}
if (!checked) {
  const meta = {
    ...config,
    sessions,
    source: createHash('sha256').update(code.replaceAll('\r\n', '\n')).digest('hex'),
  }
  await writeFile(new URL('gpu.json', out), JSON.stringify(meta, null, 2) + '\n')
  await writeFile(new URL('gpu-fields.csv', out), checks.join('\n') + '\n')
  await writeFile(new URL('gpu-times.csv', out), queries.join('\n') + '\n')
}
