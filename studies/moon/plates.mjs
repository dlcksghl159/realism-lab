/** Save lossless frames locally and encode original WebGL captures for the site. */
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { mkdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { build } from 'esbuild'
const dest = fileURLToPath(new URL('../../.local/moon/plates/', import.meta.url))
await mkdir(dest, { recursive: true })
const js = await build({
  entryPoints: [fileURLToPath(new URL('stand.js', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  loader: { '.glsl': 'text' },
  target: 'es2022',
})
const b = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
try {
  const p = await b.newPage({ viewport: { width: 2240, height: 1260 } })
  const issues = []
  p.on('pageerror', (e) => issues.push(e.stack))
  await p.route('**/moon/moon.js', (r) =>
    r.fulfill({ body: js.outputFiles[0].text, contentType: 'text/javascript' }),
  )
  await p.goto((process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'moon/')
  await p.waitForFunction(() => window.plate || !document.getElementById('surface'), null, {
    timeout: 60000,
  })
  for (const name of ['cover', 'cover-deep', 'focus', 'focus-deep', 'open', 'square', 'desk']) {
    if (name === 'square') await p.setViewportSize({ width: 1120, height: 1120 })
    if (name === 'desk') await p.setViewportSize({ width: 1440, height: 1020 })
    const path = resolve(dest, name + '.png')
    const wide = name.startsWith('cover')
    await p.evaluate(async (name) => {
      window.plate(name)
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
    }, name)
    await p.screenshot({ path })
    if (issues.length) throw Error(issues.join('\n'))
    const f = spawnSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-v',
        'error',
        '-y',
        '-i',
        path,
        '-vf',
        wide || name === 'desk' || name === 'square' ? 'null' : 'scale=1600:900:flags=lanczos',
        '-c:v',
        'libwebp',
        '-quality',
        '90',
        '-compression_level',
        '6',
        resolve(dest, name + '.webp'),
      ],
      { stdio: 'inherit', windowsHide: true },
    )
    if (f.status !== 0) throw f.error || Error('WebP encoding failed')
  }
} finally {
  await b.close()
}
