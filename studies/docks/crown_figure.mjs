// Draw the geometry and change residuals for one paired yaw step.
import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'
const file = (name) => new URL(name, import.meta.url)
const masks = gunzipSync(await readFile(file('canopy-2.bin.gz')))
const names = ['Full branches', 'One plane', 'Three planes']
const w = 88,
  h = 192
function projection(tree, angle) {
  const i = tree * 19 + [0, 1, 2, 4, 8, 12, 16, 20, 30, 45].indexOf(angle)
  return names.map((_, k) => {
    const start = (3 * i + k) * w * h * 16
    return Array.from({ length: w * h }, (_, p) => {
      let total = 0
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const q = start + (Math.floor(p / w) * 4 + y) * 4 * w + 4 * (p % w) + x
          total += (masks[q >> 3] >> (7 - (q & 7))) & 1
        }
      return total
    })
  })
}
const frames = [projection(1, 12), projection(1, 16)]
const fonts = await Promise.all(
  ['barlow', 'instrument'].map(async (f) =>
    (await readFile(file('../../docs/fonts/' + f + '.woff2'))).toString('base64'),
  ),
)
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage()
  const raw = await page.evaluate(
    async ({ w, h, frames, names, fonts }) => {
      for (const i in fonts)
        document.fonts.add(
          await new FontFace('Face' + i, 'url(data:font/woff2;base64,' + fonts[i] + ')').load(),
        )
      const canvas = document.createElement('canvas')
      canvas.width = 1192
      canvas.height = 640
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#0c181f'
      ctx.fillRect(0, 0, 1192, 640)
      const gold = '#ffc35b',
        mint = '#77e6ce',
        white = '#f6f5e9',
        gray = '#b3c9cf'
      function text(s, x, y, color = gray, pt = 20, head = false) {
        ctx.fillStyle = color
        ctx.font = pt + 'px Face' + (head ? '0' : '1')
        ctx.fillText(s, x, y)
      }
      text('FARWATER    /    CONIFER 02', 30, 44, gold, 28, true)
      text('Camera yaw   12° → 16°      /      Tree height   176 px', 690, 43)
      text('COVERAGE', 30, 112, white, 30, true)
      text('A still at 16°', 30, 141)
      text('CHANGE', 30, 369, white, 30, true)
      text('One 4° step', 30, 398)
      text('Positive', 30, 460, mint)
      text('Negative', 30, 492, gold)
      text('Signed change', 30, 430, white)
      const sum = (v) => v.reduce((s, n) => s + Math.abs(n), 0)
      const [a, b] = frames
      const subtract = (x, y) => x.map((v, i) => v - y[i])
      const motion = b.map((v, k) => subtract(v, a[k]))
      const area = sum(b[0]),
        mean = 0.5 * (area + sum(a[0]))
      function plot(values, x, y, change) {
        for (let i = 0; i < values.length; i++) {
          const v = values[i]
          const t = Math.min(1, Math.abs(v) / 16)
          ctx.fillStyle = change ? (v > 0 ? mint : gold) : white
          ctx.globalAlpha = change ? Math.sqrt(t) : t
          ctx.fillRect(x + (i % w), y + Math.floor(i / w), 1, 1)
        }
        ctx.globalAlpha = 1
      }
      for (let k = 0; k < 3; k++) {
        const left = 220 + 324 * k
        text(names[k], left, 105, white, 26, true)
        for (let row = 0; row < 2; row++) {
          const y = 116 + 253 * row
          ctx.fillStyle = '#15272f'
          ctx.fillRect(left, y, 287, 204)
          const source = row ? motion : b
          const values = row && k ? subtract(motion[k], motion[0]) : source[k]
          plot(values, left + 97, y + 6, !!row)
          if (k) {
            const loss = sum(subtract(source[k], source[0])) / (row ? mean : area)
            const label = (loss * 100).toFixed(2) + '% ' + (row ? 'change error' : 'shape error')
            text(label, left, y + 231, (k == 2 && !row) || (k == 1 && row) ? mint : gray, 20)
          } else text(row ? 'Reference change' : 'Reference shape', left, y + 231)
        }
      }
      return canvas.toDataURL().split(',')[1]
    },
    { w, h, frames, names, fonts },
  )
  await writeFile(file('canopy.png'), Buffer.from(raw, 'base64'))
} finally {
  await browser.close()
}
