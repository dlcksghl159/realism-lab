// Plot coverage samples as integer-aligned squares. No smoothing between samples.
import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'

const file = (name) => new URL(name, import.meta.url)
const report = JSON.parse(await readFile(file('type.json'), 'utf8'))
const bytes = gunzipSync(await readFile(file('type.bin.gz')))
const picks = []
let at = 0
for (const sample of report.samples) {
  const [, , w, h] = sample.crops[0]
  const area = w * h
  if (sample.name === '360-800-1' || sample.name === '1600-900-2') {
    const planes = [...Array(2)].map((_, i) => [...bytes.subarray(at + area * i, at + area * (i + 1))])
    planes.push(
      Array.from({ length: area }, (_, i) => Math.round(bytes.readUInt16LE(at + 5 * area + i * 2) / 16)),
    )
    picks.push({ ...sample, planes })
  }
  at += area * 7
}
const fonts = await Promise.all(
  ['barlow', 'instrument'].map(async (name) =>
    (await readFile(file('../../docs/fonts/' + name + '.woff2'))).toString('base64'),
  ),
)
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage()
  const png = await page.evaluate(
    async ({ picks, fonts }) => {
      for (const i in fonts)
        document.fonts.add(
          await new FontFace('Face' + i, 'url(data:font/woff2;base64,' + fonts[i] + ')').load(),
        )
      const canvas = document.createElement('canvas')
      canvas.width = 1224
      canvas.height = 600
      const g = canvas.getContext('2d')
      g.fillStyle = '#101719'
      g.fillRect(0, 0, 1224, 600)
      function text(msg, x, y, size, color, head = false) {
        g.fillStyle = color
        g.font = size + 'px Face' + (head ? '0' : '1')
        g.fillText(msg, x, y)
      }
      function plot(k, x, y, w, h, values, n, offset = 0) {
        const image = g.createImageData(w * n, h * n)
        const pitch = picks[k].crops[0][2]
        for (let j = 0; j < h * n; j++)
          for (let i = 0; i < w * n; i++) {
            const row = offset + Math.floor(j / n),
              col = Math.floor(i / n),
              q = values[row * pitch + col]
            const gray = row >= picks[k].cuts[2] ? 255 - q : q
            const p = (j * w * n + i) * 4
            image.data[p] = image.data[p + 1] = image.data[p + 2] = gray
            image.data[p + 3] = 255
          }
        g.putImageData(image, x, y)
      }
      text('FARWATER    /    TYPE UNDER SCALE', 34, 44, 28, '#ffbc45', true)
      text('Godot 4.8    /    Chromium    /    WebGL 2', 838, 43, 18, '#e8ede9')
      text(
        '360 × 800    /    1× device scale    /    each output pixel shown at 2×',
        34,
        139,
        20,
        '#f6f8f2',
      )
      text(
        '1600 × 900    /    2× device scale    /    key label at actual pixel size',
        34,
        406,
        20,
        '#f6f8f2',
      )
      const captions = ['ENGINE DEFAULT', 'FIXED 2', 'AREA REFERENCE']
      for (let i = 0; i < 3; i++) {
        const x = 34 + i * 392
        text(captions[i], x, 100, 34, '#faf8ef', true)
        plot(0, x, 157, 171, 92, picks[0].planes[i], 2)
        plot(1, x, 424, 342, 93, picks[1].planes[i], 1, 205)
      }
      text(
        'Fixed 2 wins on all three phone labels. The default has lower error on the desktop badge.',
        34,
        567,
        21,
        '#e1e9e9',
      )
      return canvas.toDataURL('image/png').split(',')[1]
    },
    { picks, fonts },
  )
  await writeFile(file('type.png'), Buffer.from(png, 'base64'))
} finally {
  await browser.close()
}
