/** Capture only the real WebGL scene and DOM. Write local footage for review. */
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { mixdown } from './mix.mjs'

const has = (k) => process.argv.includes('--' + k)
const uncut = has('play')
const prefix = uncut ? 0 : 384
const length = uncut ? 870 : 1104
const name = uncut ? 'play' : 'film'
const where = fileURLToPath(new URL('../../.local/moon/', import.meta.url))
const out = resolve(where, name)
const take = (i) => resolve(out, String(i).padStart(4, '0') + '.jpg')
const fps = 30
await mkdir(out, { recursive: true })
const draft = has('draft')
const audio = resolve(out, 'stereo.f32')
const soundtrack = mixdown(prefix, (length * 120) / fps)
await writeFile(audio, soundtrack)
if (!has('encode')) {
  const bundled = await build({
    entryPoints: [fileURLToPath(new URL('cut.mjs', import.meta.url))],
    loader: { '.glsl': 'text' },
    write: false,
    bundle: true,
    format: 'esm',
    target: 'es2022',
  })
  const width = draft ? 960 : 1920
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
  })
  try {
    const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 } })
    const issues = []
    page.on('pageerror', (e) => issues.push(e.stack))
    page.on('console', (message) => {
      if (message.type() === 'error') issues.push(message.text())
    })
    await page.route('**/moon/moon.js', (r) =>
      r.fulfill({ contentType: 'text/javascript', body: bundled.outputFiles[0].text }),
    )
    await page.goto((process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'moon/')
    await page.waitForFunction(() => window.drawCut || !document.querySelector('#surface'), null, {
      timeout: 60000,
    })
    const inspect = [
      0, 56, 94, 96, 105, 121, 136, 137, 162, 168, 169, 183, 190, 202, 203, 230, 262, 263, 301, 365, 377,
      403, 448, 449, 497, 520, 530, 618, 621, 654, 690, 719, 720, 760, 772, 810, 845, 846, 881, 918, 919,
      945, 1000, 1045, 1103,
    ]
    const frames = draft ? inspect.filter((i) => i < length) : Array.from({ length }, (_, i) => i)
    const cuts = {}
    const started = performance.now()
    for (const i of frames) {
      if (issues.length) throw Error(issues.join('\n'))
      const style = await page.evaluate((q) => window.drawCut(q), {
        tick: i * (120 / fps) - prefix,
        uncut,
      })
      cuts[style] = (cuts[style] ?? 0) + 1
      // A second present avoids recording the compositor's previous frame at a cut.
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      )
      await page.screenshot({ path: draft ? resolve(out, 'look' + i + '.jpg') : take(i), quality: 98 })
      if (i % 150 === 0 && !draft) console.log(i, Math.round(performance.now() - started), 'ms')
    }
    if (issues.length) throw Error(issues.join('\n'))
    console.log(name, cuts)
  } finally {
    await browser.close()
  }
}
if (!draft) {
  const result = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-framerate',
      String(fps),
      '-i',
      resolve(out, '%04d.jpg'),
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      audio,
      '-vf',
      'scale=-2:1080:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-crf',
      '24',
      '-preset',
      'slow',
      '-g',
      '60',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-t',
      String(length / fps),
      resolve(where, name + '.mp4'),
    ],
    { stdio: 'inherit', windowsHide: true },
  )
  if (result.status !== 0) throw result.error || Error('ffmpeg failed')
  console.log(name, length / fps, 'seconds')
}
