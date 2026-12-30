// Layout only. Cycles renders supply all character geometry, light and poses.
// The soft floor shadows here are annotations for this frontispiece.
import { readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'

const directory = process.argv[2]
const shots = await Promise.all(
  ['gaze', 'run', 'away'].map(async (k) => {
    const raw = await readFile(join(directory, 'card-' + k + '.png'))
    return 'data:image/png;base64,' + raw.toString('base64')
  }),
)
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage()
  const data = await page.evaluate(async (src) => {
    const pics = await Promise.all(
      src.map(async (v) => {
        const img = new Image()
        img.src = v
        await img.decode()
        return img
      }),
    )
    const board = document.createElement('canvas')
    board.width = 1920
    board.height = 804
    const c = board.getContext('2d')
    const bg = c.createLinearGradient(0, 0, 0, 804)
    for (const [t, color] of [
      [0, '#162f34'],
      [0.57, '#354947'],
      [0.79, '#74715c'],
      [0.91, '#a0825e'],
      [1, '#785c42'],
    ])
      bg.addColorStop(t, color)
    c.fillStyle = bg
    c.fillRect(0, 0, 1920, 804)
    function pool(x, y, width, height, color) {
      c.save()
      c.translate(x, y)
      c.scale(width, height)
      const f = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      f.addColorStop(0, color)
      f.addColorStop(
        0.36,
        color.slice(0, 7) +
          Math.round(parseInt(color.slice(7), 16) * 0.47)
            .toString(16)
            .padStart(2, '0'),
      )
      f.addColorStop(1, color.slice(0, 7) + '00')
      c.fillStyle = f
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    pool(1390, -50, 1320, 1230, '#d8bd8639')
    pool(200, 350, 580, 630, '#2b7e8055')
    let seed = 247
    function rnd() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      return seed / 2 ** 32
    }
    const pixels = c.getImageData(0, 0, 1920, 804)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const v = (rnd() + rnd() - 1) * 4
      for (let j = 0; j < 3; j++) pixels.data[i + j] += v
    }
    c.putImageData(pixels, 0, 0)
    // Ruler at the two edges. A tick is one millimetre in the center view.
    for (const x of [48, 1872]) {
      const sign = x === 48 ? 1 : -1
      for (let i = 0; i <= 100; i++) {
        c.fillStyle = i % 10 ? '#ffe7bd55' : '#ffe7bd94'
        c.fillRect(x, 717 - Math.round((i * 800) / 122), sign * (i % 10 ? (i % 5 ? 6 : 12) : 29), 2)
      }
    }
    for (let x = 68; x <= 1852; x += 12) {
      c.fillStyle = '#ffe7bd72'
      c.fillRect(x, 717, 5, 2)
    }
    const xx = [304, 919, 1550]
    for (let k = 0; k < 3; k++) {
      const x = xx[k]
      pool(x + 18, 716, 340, 35, '#2e1a1194')
      if (k === 0) {
        pool(x - 31, 720, 117, 12, '#140e0af0')
        pool(x + 34, 705, 103, 14, '#140e0add')
      } else if (k === 1) {
        pool(x - 53, 715, 140, 18, '#201616bd')
        pool(x + 107, 715, 158, 19, '#201616b9')
      } else {
        pool(x - 27, 717, 119, 12, '#160f0af3')
      }
      c.drawImage(pics[k], x - 400, [2, 12, 0][k], 800, 800)
    }
    return board.toDataURL('image/png').split(',')[1]
  }, shots)
  const file = join(directory, 'turn.png')
  await writeFile(file, Buffer.from(data, 'base64'))
  execFileSync('magick', [
    file,
    '-strip',
    '-quality',
    '95',
    '-define',
    'webp:method=6',
    join(directory, 'turn.webp'),
  ])
} finally {
  await browser.close()
}
