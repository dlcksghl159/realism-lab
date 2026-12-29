/** Sample actual film times, the poster and a deliberately white background. */
import { chromium } from 'playwright'
import { captureLabels } from '../../skills/realism-lab/scripts/mattes.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
const b = await chromium.launch({
  channel: 'chromium',
  args: ['--mute-audio', '--disable-gpu-rasterization'],
})
const chosen = new URL('teahouse/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
if (!['127.0.0.1', 'localhost', '[::1]'].includes(chosen.hostname)) throw Error('Use a loopback server')
const early = process.argv.includes('--before')
const out = '.local/tea/film-ink-' + (early ? 'a' : 'b') + '/'
await mkdir(out, { recursive: true })
const batches = []
try {
  for (const [width, height] of [
    [1440, 910],
    [1280, 810],
    [1024, 900],
    [800, 980],
    [390, 844],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await p.goto(chosen.href)
    if (!(await p.locator('video').count())) throw Error('Use Chromium with H.264 playback')
    if (early)
      await p.addStyleTag({
        content: `
.filmLabel{background:transparent;border-radius:0;padding:0}
.time,.hand .tag{text-shadow:none}
@media(min-width:1171px){
  .shade{background:linear-gradient(90deg,rgba(19,12,6,.94),rgba(19,12,6,.71) 22%,rgba(19,12,6,.24) 42%,transparent 60%),linear-gradient(0deg,rgba(12,8,4,.77),transparent 18%,transparent 72%,rgba(10,6,2,.69))}
}
@media(min-width:731px) and (max-width:1170px){
  .shade{background:linear-gradient(90deg,#160f09ea,#160f09b3 28%,#160f0900 69%),linear-gradient(0deg,#100c07b5,transparent 25%,transparent 80%,#100c07b5)}
}`,
      })
    await p.evaluate(async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
    await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' })
    for (const [i, t] of ['poster', 0, 2.85, 5.7, 8.1, 11.9, 'white'].entries()) {
      if (typeof t === 'number') {
        await p.evaluate(async (t) => {
          const m = document.querySelector('video')
          if (m.readyState < 1) {
            let r = new Promise((ok) => (m.onloadedmetadata = ok))
            m.load()
            await r
          }
          let wait = new Promise((ok) => (m.onseeked = ok))
          m.currentTime = t
          await wait
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        }, t)
      } else if (t !== 'poster')
        await p.addStyleTag({ content: '#cinema{background:' + t + '}#movie{visibility:hidden}' })
      await p.waitForTimeout(80)
      const name = 'w' + width + '-' + i
      const { frame, files, issues } = await captureLabels(p, { scope: '#film', name })
      for (const [path, bytes] of Object.entries(files)) await writeFile(out + path, bytes)
      batches.push({ tag: t, view: [width, height], ...frame, issues })
    }
    await p.close()
    console.log(width, batches.length)
    await writeFile(out + 'labels.json', JSON.stringify({ frames: batches }))
  }
} finally {
  await b.close()
}
