/** Hold the same camera before the first change in the ring. */
import { gameFor } from '../lookalikes/common.mjs'
import { play, launch } from '../lookalikes/open.mjs'
import { options, replay } from './probes.mjs'
import { writeFileSync } from 'node:fs'
const { html, scripts } = await gameFor('E')
const browser = await launch()
try {
  const images = []
  for (const name of ['clean', 'fault1', 'fault2']) {
    await play(
      async (p) => {
        await p.addScriptTag({ content: 'window.pose=' + replay.toString() })
        for (const slot of [3, 4]) {
          images.push(await p.evaluate((opts) => pose(window, opts).toDataURL(), options('E', slot)))
        }
      },
      { browser, html, js: scripts[name] },
    )
  }
  const stage = await browser.newPage()
  const data = await stage.evaluate(async (inputs) => {
    const sheet = document.createElement('canvas')
    sheet.width = 1632
    sheet.height = 926
    const ctx = sheet.getContext('2d')
    ctx.fillStyle = '#10262b'
    ctx.fillRect(0, 0, sheet.width, sheet.height)
    const white = '#fff2d5',
      copper = '#ffc277',
      mint = '#a7e0db'
    function label(text, x, y, color, font) {
      ctx.fillStyle = color
      ctx.font = font
      ctx.fillText(text, x, y)
    }
    const headers = ['Working flight', 'Early event', 'Early drawing']
    for (const [i, src] of inputs.entries()) {
      const img = new Image()
      img.src = src
      await img.decode()
      const j = Math.floor(i / 2),
        k = i % 2
      const x = 122 + j * 500,
        y = 92 + k * 392
      if (!k) label(headers[j], x, 62, j === 0 ? mint : white, 'bold 38px Georgia, serif')
      if (!j) {
        label('TICK', 26, y + 158, mint, 'bold 19px Arial')
        label(k ? '69' : '68', 24, y + 202, white, 'bold 39px Arial')
      }
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x, y, 484, 378, 13)
      ctx.clip()
      ctx.drawImage(img, 632, 103, 484, 378, x, y, 484, 378)
      ctx.restore()
    }
    label('Same two faults, one tick apart', 122, 903, copper, 'bold 23px Arial')
    label('Power 44     /     Paws land on tick 72', 1124, 903, mint, '22px Arial')
    return sheet.toDataURL('image/webp', 0.97)
  }, images)
  if (!data.startsWith('data:image/webp;base64,')) throw Error('No WebP')
  writeFileSync(new URL('rings.webp', import.meta.url), Buffer.from(data.split(',')[1], 'base64'))
} finally {
  await browser.close()
}
