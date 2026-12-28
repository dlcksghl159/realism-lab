/** Capture two matched crops. Integer magnification repeats each source pixel. */
import { studio } from './studio.mjs'
import { writeFile } from 'node:fs/promises'
await studio(async (p) => {
  const png = await p.evaluate(() => {
    const cols = ['light', 'preserve4', 'ref'],
      names = ['Single sample', '4× MSAA + filter', '4 × 4 reference']
    const sheet = document.createElement('canvas'),
      ctx = sheet.getContext('2d', { alpha: false })
    const width = 160,
      height = 150,
      k = 2,
      border = 14
    const panel = width * k,
      line = height * k
    sheet.width = 3 * (panel + border) + border
    sheet.height = line * 2 + 3 * border + 40
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#081215'
    ctx.fillRect(0, 0, sheet.width, sheet.height)
    const panels = [
      [{ w: 568, h: 320, t: 142, margins: [0.055, 0.140625, 0.055, 0.242578] }, 252, 45],
      [{ w: 704, h: 396, t: 437, margins: [0.055, 0.123, 0.055, 0.22] }, 164, 39],
    ]
    for (const [row, [view, x, y]] of panels.entries()) {
      studio.setup(view)
      for (const [i, mode] of cols.entries()) {
        const left = border + i * (panel + border)
        ctx.fillStyle = i === 1 ? '#ffda8d' : '#f0ede6'
        ctx.font = '600 20px Arial, sans-serif'
        if (!row) ctx.fillText(names[i], left, 35)
        ctx.drawImage(
          studio.show(mode),
          x,
          y,
          width,
          height,
          left,
          40 + border + row * (line + border),
          panel,
          line,
        )
      }
    }
    return sheet.toDataURL('image/png').split(',')[1]
  })
  await writeFile(
    new URL('../../docs/court/frames/sampling.png', import.meta.url),
    Buffer.from(png, 'base64'),
  )
}, 'studies/court/edge-entry.mjs')
