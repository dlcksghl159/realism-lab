/** Check both first-use transitions and the startup cost of avoiding them. */
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const src = new URL('../../web/tea/', import.meta.url)
const html = new URL('../../docs/tea/', import.meta.url)
const url = new URL('tea/?day=1', process.env.LAB_URL || 'http://127.0.0.1:4178/')
assert(
  ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname),
  'Run on loopback with the matching local sources',
)
const css = await readFile(new URL('house.css', html), 'utf8')
const without = css.replace(/(#queue\s*\{\s*)transform:\s*translateZ\(0\);/, '$1')
assert.notEqual(css, without)
const code = await readFile(new URL('house.js', src), 'utf8')
const cold = code.replace(
  /room\.draw\(\{\s*flow:\s*1\.52,\s*choice:\s*'mint',\s*mist:\s*0?\.57\s*,?\s*\}\)/,
  '',
)
assert.notEqual(code, cold)
const js = await Promise.all(
  [cold, code].map(
    async (contents) =>
      (
        await build({
          stdin: { contents, loader: 'js', sourcefile: 'house.js', resolveDir: fileURLToPath(src) },
          target: 'es2022',
          bundle: true,
          format: 'esm',
          minify: true,
          write: false,
          legalComments: 'none',
          external: ['./porcelain.js'],
        })
      ).outputFiles[0].text,
  ),
)

const hardware = process.env.LAB_GPU === '1'
const options = hardware
  ? {
      channel: 'chromium',
      args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'],
    }
  : { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }
const manifest = JSON.parse(await readFile(new URL('manifest.json', html)))
const report = {
  renderer: '',
  chromium: '',
  width: 1440,
  height: 810,
  rendererHash: manifest.files['porcelain.js'].sha256,
  sourceHash: createHash('sha256').update(css).update(code).digest('hex'),
  runs: [],
}
async function sample(layer, prime) {
  const b = await chromium.launch(options)
  try {
    const p = await b.newPage({
      viewport: { width: report.width, height: report.height },
      deviceScaleFactor: 1,
    })
    await p.route('**/tea/house.js', (r) =>
      r.fulfill({ body: js[prime], contentType: 'text/javascript' }),
    )
    await p.route('**/tea/house.css', (r) =>
      r.fulfill({ body: layer ? css : without, contentType: 'text/css' }),
    )
    await p.addInitScript(() => {
      let first = -1,
        origin = -1,
        shaders = 0
      const trace = []
      const original = WebGL2RenderingContext.prototype.compileShader
      WebGL2RenderingContext.prototype.compileShader = function (...args) {
        if (origin >= 0) shaders++
        return original.apply(this, args)
      }
      requestAnimationFrame(function sample() {
        const t = performance.now()
        if (
          first < 0 &&
          window.render_game_to_text &&
          JSON.parse(window.render_game_to_text()).status === 'live'
        )
          first = t
        if (first >= 0 && origin < 0 && t >= first + 700) {
          origin = t
          document.getElementById('primary').click()
        }
        if (origin >= 0) {
          trace.push(t - origin)
          if (t - origin >= 3700) {
            window.finished = {
              trace,
              first,
              shaders,
              phase: JSON.parse(window.render_game_to_text()).phase,
            }
            return
          }
        }
        requestAnimationFrame(sample)
      })
    })
    await p.goto(url.href)
    await p.waitForFunction(() => window.finished)
    const { trace, first, shaders, phase, gpu, w, h } = await p.evaluate(() => {
      const gl = document.getElementById('table').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        ...window.finished,
        gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
        w: gl.drawingBufferWidth,
        h: gl.drawingBufferHeight,
      }
    })
    assert.equal(phase, 'thanks')
    assert.equal(w, report.width)
    assert.equal(h, report.height)
    if (report.renderer) assert.equal(report.renderer, gpu)
    report.renderer = gpu
    report.chromium = b.version()
    const differences = trace.slice(1).map((t, i) => [trace[i], t, t - trace[i]])
    const gaps = differences.map((g) => g[2]).sort((a, b) => a - b)
    const r = (n) => Number(n.toFixed(2))
    const peak = (a, b) =>
      r(Math.max(...differences.filter(([s, t]) => t >= a && s <= b).map((g) => g[2])))
    return {
      layer,
      prime,
      live: r(first),
      stream: peak(800, 1450),
      reply: peak(2840, 3620),
      p95: r(gaps[Math.ceil(gaps.length * 0.95) - 1]),
      max: r(gaps.at(-1)),
      over50: gaps.filter((v) => v > 50).length,
      shaders,
      phase,
    }
  } finally {
    await b.close()
  }
}
const schedule = [
  [0, 1, 3, 2],
  [1, 2, 0, 3],
  [2, 3, 1, 0],
  [3, 0, 2, 1],
]
for (const j of [...schedule, ...schedule].flat()) {
  const result = await sample(j >> 1, j & 1)
  report.runs.push(result)
  console.log(report.runs.length, JSON.stringify(result))
}
console.log(report.renderer, report.chromium)
if (process.argv.includes('--save'))
  await writeFile(new URL('stalls.json', import.meta.url), JSON.stringify(report, null, 2) + '\n')
