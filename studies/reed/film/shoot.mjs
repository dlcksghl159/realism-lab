import { build } from 'esbuild'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { mkdirSync, existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { cuts, frames, take, fps } from './timeline.mjs'

const args = process.argv.slice(2)
const flag = (key, fallback) =>
  args.find((s) => s.startsWith('--' + key + '='))?.slice(key.length + 3) ?? fallback
const folder = flag('out')
if (!folder) throw Error('Supply --out=path/to/frames')
const preview = args.includes('--preview')
const contact = args.includes('--study')
if (preview && contact) throw Error('Choose preview or study')
const [w, h, skip] = contact ? [704, 396, 1] : preview ? [960, 540, 2] : [1920, 1080, 1]
const n = Number(flag('samples', contact ? 96 : preview ? 72 : 384))
const ticks = Number(flag('poses', preview || contact ? 12 : 48))
if (!Number.isInteger(n) || !Number.isInteger(ticks) || n <= 0 || ticks <= 0 || n % ticks)
  throw Error('Check the sample counts')
const start = Number(flag('start', 0)),
  end = Number(flag('end', frames))
if (
  !Number.isInteger(start) ||
  !Number.isInteger(end) ||
  start < 0 ||
  end > frames ||
  end <= start ||
  start % skip
)
  throw Error('Check the frame range')
const list = flag('only')
const chosen =
  list === undefined ? null : new Set(list.split(',').map((s) => (s.trim() ? Number(s) : NaN)))
if (chosen && Array.from(chosen).some((i) => !Number.isInteger(i) || i % skip || i < start || i >= end))
  throw Error('Check the list of output frames')
const { outputFiles } = await build({
  bundle: true,
  stdin: {
    contents: `import {movie} from './camera.mjs'; window.movie=movie`,
    resolveDir: fileURLToPath(new URL('.', import.meta.url)),
  },
  loader: { '.glsl': 'text' },
  format: 'iife',
  write: false,
})
const gpu = args.includes('--d3d11')
const settings = {
  w,
  h,
  skip,
  n,
  ticks,
  fps: fps / skip,
  gpu,
  grade: 2,
  splash: args.includes('--legacy') ? 'legacy' : 'fine',
  connected: !args.includes('--unjoined'),
  hardCamera: args.includes('--hard-camera'),
  diameter: 0.3,
  gem: 3.15,
  build: createHash('sha256').update(outputFiles[0].contents).digest('hex'),
}
mkdirSync(folder, { recursive: true })
const manifest = join(folder, 'settings.json'),
  json = JSON.stringify(settings, null, 2) + '\n'
if (existsSync(manifest)) {
  if (readFileSync(manifest, 'utf8') !== json)
    throw Error('Choose a fresh directory for a different render')
} else writeFileSync(manifest, json, { flag: 'wx' })
const b = await chromium.launch({
  channel: 'chromium',
  args: gpu
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const stop = []
try {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  p.on('pageerror', (e) => stop.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') stop.push(m.text())
  })
  await p.addScriptTag({ content: outputFiles[0].text })
  const driver = await p.evaluate(
    ([w, h, splash]) => {
      const m = (window.stage = window.movie(w, h, splash))
      const ext = m.gl.getExtension('WEBGL_debug_renderer_info')
      return ext ? m.gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL2'
    },
    [w, h, settings.splash],
  )
  if (gpu && /swiftshader|basic render driver/i.test(driver)) throw Error('No matching renderer')
  console.log(driver, w, h, n, ticks, start, end)
  const t0 = performance.now()
  let written = 0
  const wanted = []
  for (let i = start; i < end; i += skip) {
    if (chosen && !chosen.has(i)) continue
    const name = join(folder, String(i / skip).padStart(4, '0') + '.png')
    if (!existsSync(name)) wanted.push([i, name])
    else validate(readFileSync(name))
  }
  for (const [frame, file] of wanted) {
    const data = await p.evaluate(
      ({ frame, settings }) => {
        const s = window.stage
        s.render(frame, settings)
        const pixels = new Uint8Array(4)
        s.gl.readPixels(s.w >> 1, s.h >> 1, 1, 1, s.gl.RGBA, s.gl.UNSIGNED_BYTE, pixels)
        if (s.gl.getError() || s.gl.isContextLost() || pixels[3] !== 255)
          throw Error('Film framebuffer failed')
        return s.renderer.domElement.toDataURL('image/png')
      },
      { frame, settings },
    )
    if (stop.length) throw Error(stop[0])
    const buf = Buffer.from(data.split(',')[1], 'base64')
    validate(buf)
    const partial = file + '.' + process.pid + '.part'
    writeFileSync(partial, buf, { flag: 'wx' })
    renameSync(partial, file)
    written++
    if (
      written % 24 === 0 ||
      written < 3 ||
      written === wanted.length ||
      cuts.some((c) => c.start === frame)
    ) {
      const elapsed = (performance.now() - t0) / 1000
      console.log(
        frame,
        take(frame).name,
        written,
        'of',
        wanted.length,
        'seconds',
        elapsed.toFixed(1),
        'avg',
        (elapsed / written).toFixed(3),
      )
    }
  }
} finally {
  await b.close()
}

function validate(buf) {
  if (
    buf.length < 1200 ||
    !buf.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ||
    buf.readUInt32BE(16) !== w ||
    buf.readUInt32BE(20) !== h ||
    buf.toString('ascii', buf.length - 8, buf.length - 4) !== 'IEND'
  )
    throw Error('Incomplete image')
}
