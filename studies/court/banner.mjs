/** A 2:1 GitHub and link preview using the playable rig. */
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
const browser = await chromium.launch()
const root = new URL('../../docs/', import.meta.url)
const source = async (file, format) =>
  'data:' + format + ';base64,' + (await readFile(new URL(file, root))).toString('base64')
try {
  const p = await browser.newPage()
  const img = await p.evaluate(
    async ([poster, mark, heading, body]) => {
      const load = async (url) => {
        const i = new Image()
        i.src = url
        await i.decode()
        return i
      }
      const hero = await load(poster),
        logo = await load(mark)
      for (const [family, url, weight] of [
        ['Heading', heading, '600'],
        ['Body', body, '400 700'],
      ]) {
        const f = new FontFace(family, 'url(' + url + ')', { weight })
        document.fonts.add(await f.load())
      }
      const c = document.createElement('canvas')
      c.width = 1600
      c.height = 800
      const g = c.getContext('2d')
      g.imageSmoothingQuality = 'high'
      g.drawImage(hero, 0, -21, 1600, 900)
      const dim = g.createLinearGradient(0, 0, 1040, 65)
      for (const [k, r] of [
        [0, '.984'],
        [0.31, '.935'],
        [0.59, '.84'],
        [0.78, '.535'],
        [1, 0],
      ])
        dim.addColorStop(k, 'rgba(5,13,17,' + r + ')')
      g.fillStyle = dim
      g.fillRect(0, 0, 1600, 800)
      const edge = g.createLinearGradient(0, 600, 0, 800)
      edge.addColorStop(0, '#09101400')
      edge.addColorStop(1, '#08101567')
      g.fillStyle = edge
      g.fillRect(0, 600, 1600, 200)
      const label = (x, y, t, size, weight = 600, space = 0, color = '#fef9ed', font = 'Body') => {
        g.font = weight + ' ' + size + 'px ' + font
        g.letterSpacing = space + 'px'
        g.fillStyle = color
        g.fillText(t, x, y)
        return x + g.measureText(t).width
      }
      g.drawImage(logo, 83, 68, 60, 60)
      label(163, 108, 'OPEN SOURCE', 25, 700, 3.6)
      const gold = '#ffb444'
      label(80, 344, 'REALISM', 233, 600, -3.4, '#fff9ec', 'Heading')
      const x = label(80, 535, 'LAB', 233, 600, -3.4, '#fff9ec', 'Heading')
      function disk(x, y, r) {
        g.fillStyle = gold
        g.beginPath()
        g.arc(x, y, r, 0, 2 * Math.PI)
        g.fill()
      }
      disk(x + 26, 515, 20.5)
      label(89, 612, 'An agent skill for building 3D games', 37, 500, -0.5)
      disk(119, 704, 30)
      g.fillStyle = '#151716'
      g.beginPath()
      g.moveTo(112, 691)
      g.lineTo(133, 704)
      g.lineTo(112, 717)
      g.fill()
      label(166, 715, 'Play The Lacquer Court', 32, 650, -0.2)
      return c.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
    await Promise.all([
      source('media/court/cover.webp', 'image/webp'),
      source('mark.svg', 'image/svg+xml'),
      source('fonts/barlow.woff2', 'font/woff2'),
      source('fonts/instrument.woff2', 'font/woff2'),
    ]),
  )
  await writeFile(new URL('media/court/realism-lab.jpg', root), Buffer.from(img, 'base64'))
} finally {
  await browser.close()
}
