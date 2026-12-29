/** Compressed front-page previews. Use the full matched renders for measurement. */
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
const root = new URL('../../docs/', import.meta.url)
const browser = await chromium.launch()
const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
try {
  await p.goto(new URL('frame/index.html', root).href)
  await p.waitForFunction(() => document.getElementById('ratio').textContent === '15.55')
  const shot = await p.screenshot()
  for (const [key, src, w, q] of [
    ['cover', 'orchard/frames/title-on.webp', 1600, 0.93],
    ['base', 'orchard/frames/title-off.webp', 1600, 0.93],
    ['mill', 'orchard/frames/mill-on.webp', 740, 0.9],
    ['gear', 'orchard/frames/contact-on.webp', 740, 0.9],
    ['creek', 'orchard/frames/current-on.webp', 740, 0.9],
    ['inspector', '', 1066, 0.92],
    ['crossing', 'orchard/crossing.webp', 608, 0.88],
    ['exchange', 'media/court/film.webp', 608, 0.9],
    ['moon', 'media/moon/film.webp', 608, 0.89],
    ['ferry', 'media/harbor/crossing.webp', 608, 0.88],
    ['courier', 'media/route/crossing.webp', 608, 0.88],
    ['pour', 'media/play/bar.webp', 608, 0.88],
  ]) {
    const bytes = src ? await readFile(new URL(src, root)) : shot
    const result = await p.evaluate(
      async ([uri, w, q]) => {
        const img = new Image()
        img.src = uri
        await img.decode()
        const c = document.createElement('canvas')
        c.width = w
        c.height = Math.round((w * img.height) / img.width)
        const g = c.getContext('2d')
        g.imageSmoothingQuality = 'high'
        g.drawImage(img, 0, 0, c.width, c.height)
        return c.toDataURL('image/webp', q).split(',')[1]
      },
      ['data:image/' + (src ? 'webp' : 'png') + ';base64,' + bytes.toString('base64'), w, q],
    )
    await writeFile(new URL('media/line/' + key + '.webp', root), Buffer.from(result, 'base64'))
  }
} finally {
  await browser.close()
}
