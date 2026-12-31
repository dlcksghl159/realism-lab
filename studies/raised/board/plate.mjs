// Original cover. Run from the repository root with Playwright and Chrome.
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
const art = await readFile(new URL('../../../web/raised/art/dial.mjs', import.meta.url), 'utf8')
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage()
  await p.addScriptTag({ type: 'module', content: art + '\nwindow.paint=render' })
  await p.waitForFunction(() => window.paint)
  const src = await p.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 1680
    c.height = 746
    const g = c.getContext('2d')
    const background = g.createRadialGradient(600, 300, 0, 780, 0, 1120)
    background.addColorStop(0, '#1d4146')
    background.addColorStop(0.72, '#0a2830')
    background.addColorStop(1, '#071c26')
    g.fillStyle = background
    g.fillRect(0, 0, c.width, c.height)
    function stroke(color, width, draw) {
      g.strokeStyle = color
      g.beginPath()
      g.lineWidth = width
      draw()
      g.stroke()
    }
    function rings(x, y, r, tilt) {
      g.save()
      g.translate(x, y)
      g.scale(1, Math.cos((tilt * Math.PI) / 180))
      for (const delta of [3, 16, 37])
        stroke('#fbe4aa4a', 1, () => g.arc(0, 0, r + delta, 0, 2 * Math.PI))
      for (let n = 0; n < 120; n++) {
        stroke(n % 10 ? '#d5ddb654' : '#ffd080c2', n % 10 ? 1 : 2, () => {
          g.moveTo(0, -r - 20)
          g.lineTo(0, -r - (n % 10 ? 25 : 37))
        })
        g.rotate(Math.PI / 60)
      }
      g.restore()
    }
    function show(x, y, size, angle, tilt, cue) {
      const tmp = document.createElement('canvas')
      tmp.width = tmp.height = 1100
      const c = tmp.getContext('2d', { willReadFrequently: true })
      window.paint(c, {
        size: tmp.width,
        material: 'mixed-ice',
        raised: true,
        light: 'map',
        angle,
        tilt,
        cue,
      })
      g.save()
      g.shadowColor = '#01141de6'
      g.shadowOffsetY = 16
      g.shadowBlur = 30
      g.imageSmoothingQuality = 'high'
      g.drawImage(tmp, x - size / 2, y - size / 2, size, size)
      g.restore()
    }
    rings(404, 372, 297, 0)
    rings(1256, 355, 348, 39)
    show(404, 372, 606, 345, 0, false)
    show(1256, 355, 718, 165, 39, true)
    g.translate(804, 363)
    stroke('#ffe2a4', 4, () => {
      g.arc(0, 0, 46, Math.PI, 2 * Math.PI)
      g.lineTo(34, -11)
      g.moveTo(46, 0)
      g.lineTo(57, -12)
    })
    g.fillStyle = '#ffe2a4'
    g.font = '38px Georgia,serif'
    g.textAlign = 'center'
    g.fillText('180°', 0, 36)
    return c.toDataURL('image/webp', 0.92)
  })
  if (!src.startsWith('data:image/webp;base64,')) throw Error('WebP encoder required')
  const bytes = Buffer.from(src.split(',')[1], 'base64')
  console.log(bytes.length, 'bytes')
  await writeFile(new URL('./turn.webp', import.meta.url), bytes)
} finally {
  await b.close()
}
