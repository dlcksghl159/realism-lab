/** Small WebP covers for the public guide. Requires FFmpeg and a loopback site. */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { reel } from '../../web/tea/lens.mjs'
import { film } from './studio.mjs'
import { paths, days } from '../../web/tea/orders.mjs'
import assert from 'node:assert/strict'

const url = new URL('tea/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
assert(['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
const out = new URL(
  process.argv.includes('--save') ? '../../docs/media/tea/' : '../../.local/tea/covers/',
  import.meta.url,
)
await mkdir(out, { recursive: true })
function send(name, raw) {
  const dest = fileURLToPath(new URL(name + '.webp', out))
  const result = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-i',
      'pipe:0',
      '-frames:v',
      '1',
      '-vf',
      'scale=768:432:flags=lanczos',
      '-c:v',
      'libwebp',
      '-q:v',
      '86',
      dest,
    ],
    { input: raw },
  )
  if (result.error || result.status) throw result.error || Error(result.stderr.toString())
}
await film(1344, 756, async (render) => {
  for (const [name, t] of [
    ['yuja', 13.2],
    ['bloom', 9.5],
    ['drop', 2.43],
    ['counter', 0.25],
  ]) {
    send(name, await render(reel(t), 'png'))
  }
})
const browser = await chromium.launch()
try {
  for (const name of ['ticket', 'switch', 'stamp']) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      reducedMotion: 'reduce',
    })
    await page.goto(new URL(name === 'switch' ? '?still&day=4&scan=1' : '?still&day=1', url).href)
    await page.waitForFunction(
      () => window.render_game_to_text && JSON.parse(render_game_to_text()).status === 'still',
    )
    await page.evaluate(async () => {
      await document.fonts.ready
      advanceTime(0)
    })
    if (name === 'stamp') {
      for (const k of paths(days[0])[0]) {
        await page.keyboard.press(String(k + 1))
        await page.keyboard.press('Enter')
        const state = await page.evaluate(() => JSON.parse(render_game_to_text()))
        if (state.phase === 'thanks') await page.keyboard.press('Enter')
      }
      assert.equal(await page.evaluate(() => JSON.parse(render_game_to_text()).phase), 'won')
    }
    if (name === 'switch') await page.evaluate(() => advanceTime(2010))
    await page.evaluate(() =>
      Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode())),
    )
    send(name, await page.screenshot({ animations: 'disabled' }))
    await page.close()
  }
} finally {
  await browser.close()
}
