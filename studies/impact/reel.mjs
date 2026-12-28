/** Capture the live renderer to a local review directory. No external video or art. */
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const dest = fileURLToPath(new URL('../../.local/impact/movie/', import.meta.url))
const flags = process.argv
const preview = flags.includes('--preview')
const length = 780
await mkdir(dest, { recursive: true })
if (!flags.includes('--encode')) {
  const built = await build({
    entryPoints: [fileURLToPath(new URL('shots.mjs', import.meta.url))],
    write: false,
    format: 'esm',
    bundle: true,
    target: 'es2022',
    loader: { '.glsl': 'text' },
  })
  const browser = await chromium.launch({
    channel: 'chromium',
    args: [
      '--enable-gpu',
      ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
      '--enable-unsafe-swiftshader',
    ],
  })
  const errors = []
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    p.on('pageerror', (err) => {
      errors.push(String(err))
      console.error(err)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 360))
    })
    await p.route('**/arc/', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="arc.css"><canvas id="stage" width="1920" height="1080"></canvas><script src="export.js" type="module"></script>',
      }),
    )
    await p.route('**/arc/export.js', (r) =>
      r.fulfill({ contentType: 'text/javascript', body: built.outputFiles[0].text }),
    )
    await p.goto(new URL('arc/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href)
    if (errors.length) throw Error(errors.join('\n'))
    await p.waitForFunction(() => window.capture, null, { timeout: 30000 })
    console.log('Software', await p.evaluate(() => window.capture.software))
    const keys = preview
      ? [
          'cover',
          'pair',
          'tile',
          'macro',
          'above',
          'chord',
          'pivot',
          'angle',
          0,
          50,
          83,
          84,
          136,
          197,
          198,
          238,
          311,
          312,
          397,
          469,
          522,
          567,
          677,
          678,
          720,
          779,
        ]
      : Array.from({ length }, (_, i) => i)
    const start = Date.now()
    for (const k of keys) {
      const bytes = await p.evaluate((i) => window.capture.render(i), k)
      const file = typeof k === 'number' ? String(k).padStart(4, '0') : k
      await writeFile(resolve(dest, file + '.jpg'), Buffer.from(bytes, 'base64'))
      if (!preview && k % 90 === 0)
        console.log(k, 'of', length, ((Date.now() - start) / 1000).toFixed(2), 'seconds')
      if (errors.length) throw Error(errors.join('\n'))
    }
  } finally {
    await browser.close()
  }
}
if (!preview) {
  for (const [name, width, crf] of [
    ['swing.mp4', 1920, 17],
    ['replay.mp4', 1280, 21],
  ]) {
    const result = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-framerate',
        '30',
        '-i',
        '%04d.jpg',
        '-frames:v',
        String(length),
        '-vf',
        'scale=' +
          width +
          ':-2:flags=lanczos+accurate_rnd:in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
        '-c:v',
        'libx264',
        '-threads',
        '6',
        '-movflags',
        '+faststart',
        '-preset',
        'slow',
        '-crf',
        String(crf),
        '-an',
        name,
      ],
      { cwd: dest, stdio: 'inherit' },
    )
    if (result.status !== 0) throw Error('ffmpeg failed')
  }
}
