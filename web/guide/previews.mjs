// Render the exact landing page linked from each introduction. No player files.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const out = new URL('previews/', import.meta.url)
await mkdir(out, { recursive: true })
const b = await chromium.launch({ channel: 'chromium' })
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.25 })
  const labels = JSON.parse(await readFile(new URL('./words.json', import.meta.url), 'utf8'))
  for (const tag of Object.keys(labels)) {
    const file = new URL('../../skills/realism-lab/scripts/guide.html', import.meta.url)
    file.hash = tag + '/clarity'
    await p.goto(file.href)
    await p.waitForFunction(
      (tag) =>
        document.documentElement.lang === tag &&
        document.querySelector('.entry[aria-current]')?.dataset.id === 'clarity',
      tag,
    )
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, (el) => el.decode()))
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
    assert.equal(await p.locator('#note').textContent(), labels[tag].figures.camera)
    const shot = await p.screenshot()
    const bytes = execFileSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-i',
        'pipe:0',
        '-frames:v',
        '1',
        '-c:v',
        'libwebp',
        '-quality',
        '91',
        '-compression_level',
        '6',
        '-f',
        'webp',
        'pipe:1',
      ],
      { input: shot, windowsHide: true },
    )
    await writeFile(new URL(tag + '.webp', out), bytes)
    console.log(tag, bytes.length)
  }
} finally {
  await b.close()
}
