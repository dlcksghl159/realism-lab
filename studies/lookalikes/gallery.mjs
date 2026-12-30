/** Capture the six working games. The contact sheet is illustrative and never graded. */
import { writeFileSync } from 'node:fs'
import { gameFor, here } from './common.mjs'
import { play, launch } from './open.mjs'

const pose = {
  A: () =>
    replayFlight('dawn', [
      { keys: 'R', ticks: 76 },
      { keys: 'L', ticks: 30 },
    ]),
  B: () => window.airmail.replay(170, [[96, 'f']]),
  C: () => window.shoal.replay([{ ticks: 30 }, { ticks: 130, keys: ['ArrowRight'] }, { ticks: 55 }]),
  D: () => window.tidewire.replay('shelf', ['feed', 'feed', 'feed', 'feed', 'trim', 12, 'ping', 12]),
  E: () => window.replay({ hold: 44, after: 68, view: 'high' }),
  F: () => window.replay(190, [[0, 'Space']]),
}
const browser = await launch()
try {
  const frames = []
  for (const [f, act] of Object.entries(pose)) {
    const { html, scripts } = await gameFor(f)
    await play(
      async (page) => {
        await page.evaluate(act)
        frames.push(await page.locator('#game').evaluate((el) => el.toDataURL()))
      },
      { html, js: scripts.clean, browser },
    )
  }
  const stage = await browser.newPage()
  const result = await stage.evaluate(async (frames) => {
    const sheet = document.createElement('canvas')
    sheet.width = 1600
    sheet.height = 672
    const ctx = sheet.getContext('2d')
    ctx.fillStyle = '#101a2a'
    ctx.fillRect(0, 0, sheet.width, sheet.height)
    ctx.imageSmoothingQuality = 'high'
    for (const [i, src] of frames.entries()) {
      const img = new Image()
      img.src = src
      await img.decode()
      const w = Math.min(522, (323 * img.width) / img.height)
      const h = (w * img.height) / img.width
      const a = (i % 3) * 530 + 270,
        b = Math.floor(i / 3) * 332 + 170
      ctx.drawImage(img, a - w / 2, b - h / 2, w, h)
    }
    return sheet.toDataURL('image/webp', 0.94)
  }, frames)
  if (!result.startsWith('data:image/webp;base64,')) throw Error('No WebP')
  writeFileSync(here('games.webp'), Buffer.from(result.split(',')[1], 'base64'))
} finally {
  await browser.close()
}
