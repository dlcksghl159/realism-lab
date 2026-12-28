/** One view, native colours, 2× nearest. The middle two crops simplify the visible actor. */
import { studio } from './studio.mjs'
import { enter } from './lod.mjs'
import { writeFile } from 'node:fs/promises'
await studio(
  async (p) => {
    await enter(p)
    const png = await p.evaluate(() => {
      const sheet = document.createElement('canvas'),
        g = sheet.getContext('2d', { alpha: false })
      const w = 178,
        h = 236,
        gap = 16
      sheet.width = 4 * (w * 2 + gap) + gap
      sheet.height = h * 2 + 108
      g.imageSmoothingEnabled = false
      g.fillStyle = '#0a1416'
      g.fillRect(0, 0, sheet.width, sheet.height)
      const sample = { w: 960, h: 540, t: 0 }
      const columns = [
        ['full', 'Original', '187,306 faces per guard'],
        ['paint', '25% on screen', '46,291 faces per guard'],
        ['fine', '44% on screen', '83,300 faces per guard'],
        ['fine/full/shared', '25% for shadows only', '187,306 faces in colour'],
      ]
      for (const [i, [mode, name, tag]] of columns.entries()) {
        const x = gap + i * (2 * w + gap)
        g.fillStyle = i === 3 ? '#ffce79' : '#f7f4ee'
        g.font = '600 25px Arial,sans-serif'
        g.fillText(name, x + 3, 38)
        g.font = '19px Arial,sans-serif'
        g.fillStyle = '#c0c7c7'
        g.fillText(tag, x + 3, 69)
        g.drawImage(studio.shot(mode, sample), 522, 93, w, h, x, 92, w * 2, h * 2)
      }
      return sheet.toDataURL().split(',')[1]
    })
    await writeFile('docs/court/frames/armour.png', Buffer.from(png, 'base64'))
  },
  'studies/court/tier-entry.mjs',
  { width: 960, height: 540 },
  'wrap',
)
