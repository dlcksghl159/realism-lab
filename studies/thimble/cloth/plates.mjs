// Assemble two study illustrations from the full crops and the measured thumbnails.
// Node 22 + the repo's dev dependencies, Chromium and ImageMagick 7.
import { readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const [raw, sheet, out] = process.argv.slice(2)
if (!out) throw Error('Supply render directory, panels JSON and output directory')
const data = JSON.parse(await readFile(sheet))
const uri = async (p, kind) => 'data:' + kind + ';base64,' + (await readFile(p)).toString('base64')
const type = (f) =>
  uri(
    'node_modules/@fontsource-variable/' + f + '/files/' + f + '-latin-wght-normal.woff2',
    'font/woff2',
  )
const fonts = await Promise.all([type('fraunces'), type('instrument-sans')])
const photos = await Promise.all(
  ['s13', 'w13'].map((k) => uri(join(raw, 'rest00-30-' + k + '.png'), 'image/png')),
)
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1120 } })
  const report = await page.evaluate(
    async ({ pixels, photos, fonts }) => {
      const canvas = document.body.appendChild(document.createElement('canvas'))
      canvas.width = 1600
      canvas.height = 1120
      document.body.style = 'margin:0'
      const c = canvas.getContext('2d', { alpha: false })
      const dark = '#2c3a40',
        night = '#172b2d',
        ivory = '#fff3db',
        peach = '#ffb17d',
        jade = '#a5e4c3',
        cream = '#f0e5ce'
      await Promise.all(
        fonts.map(async (src, i) => {
          const f = new FontFace(i ? 'Instrument' : 'Fraunces', 'url(' + src + ')', {
            weight: '100 900',
          })
          document.fonts.add(await f.load())
        }),
      )
      const frames = await Promise.all(
        photos.map(async (src) => {
          const pic = new Image()
          pic.src = src
          await pic.decode()
          return pic
        }),
      )
      const fill = (x, y, w, h, ink) => {
        c.fillStyle = ink
        c.fillRect(x, y, w, h)
      }
      const text = (
        s,
        x,
        y,
        sz,
        ink = ivory,
        w = 520,
        font = 'Instrument',
        align = 'left',
        space = 0,
      ) => {
        c.fillStyle = ink
        c.textAlign = align
        c.font = w + ' ' + sz + 'px ' + font
        c.letterSpacing = space + 'px'
        c.fillText(s, x, y)
      }
      function line(x, y, u, v, color, size = 2, dashes = []) {
        c.beginPath()
        c.setLineDash(dashes)
        c.moveTo(x, y)
        c.lineTo(u, v)
        c.strokeStyle = color
        c.lineWidth = size
        c.stroke()
      }
      function ring(x, y, r, ink, stroke = 0) {
        c.beginPath()
        c.setLineDash([])
        c.arc(x, y, r, 0, Math.PI * 2)
        if (stroke) {
          c.strokeStyle = ink
          c.lineWidth = stroke
          c.stroke()
        } else {
          c.fillStyle = ink
          c.fill()
        }
      }
      function bobbin(x, y) {
        ring(x, y, 19, peach)
        ring(x, y, 14, night, 1.4)
        for (let i of [-1, 1]) for (let j of [-1, 1]) ring(x + 5 * i, y + 5 * j, 2.3, night)
      }
      function title(heading, number, right) {
        fill(0, 0, 1600, 1120, night)
        bobbin(58, 52)
        text('REALISM LAB', 96, 59, 22, peach, 700, 'Instrument', 'left', 3)
        text('THIMBLE    /    ' + number, 1556, 59, 22, peach, 650, 'Instrument', 'right', 3)
        text(heading, 36, 154, 79, ivory, 520, 'Fraunces', 'left', -2.8)
        text(right, 1556, 148, 27, jade, 560, 'Instrument', 'right')
      }
      function crop(i) {
        const xx = 28 + 776 * i
        fill(xx, 193, 768, 402, dark)
        c.drawImage(frames[i], 0, 178, 768, 402, xx, 193, 768, 402)
        text(i ? 'With 119,745 fibers' : 'Surface shading alone', xx + 10, 643, 30, ivory, 560)
        if (i) text('Both views span 40 mm', xx + 758, 641, 24, peach, 560, 'Instrument', 'right')
      }
      function sprite(px, x, y, zoom, index, overlay) {
        fill(x, y, px * zoom, px * zoom, dark)
        const row = pixels[px + '/1']
        for (const [key, datum] of Object.entries(row)) {
          const i = Number(key)
          const ink = (overlay && overlay(datum)) || 'rgb(' + datum[index].join(',') + ')'
          fill(x + (i % px) * zoom, y + Math.floor(i / px) * zoom, zoom, zoom, ink)
        }
      }
      title('What fits in 48 pixels?', '01', 'Look at the eye, then the edge of the cheek.')
      crop(0)
      crop(1)
      line(36, 676, 1564, 676, '#667b75', 2, [9, 6])
      for (let i = 0; i < 4; i++) {
        const x = 28 + 388 * i
        const width = i < 3 ? 381 : 380
        fill(x, 704, width, 300, dark)
        sprite(48, x + 46, 712, 6, i)
        text(
          ['No fibers', 'Tint everywhere', 'Tint on cloth', 'With fibers'][i],
          x + 4,
          1057,
          30,
          i >= 2 ? jade : ivory,
          620,
        )
        text(
          ['Start here', 'One color fit', 'Same fit, with a mask', 'Target'][i],
          x + 4,
          1093,
          23,
          cream,
          450,
        )
      }
      const picture = () => canvas.toDataURL('image/png').split(',')[1]
      const primary = picture()

      title('The missing buttons', '02', '12 running poses     /     48 × 48 px')
      const core = '#9fd5cc',
        band = '#547176',
        eye = '#ffc66a',
        button = '#fd7452'
      const shade = ([, , , , isCore, bead, brass]) =>
        brass ? button : bead >= 32 ? eye : isCore ? core : band
      sprite(48, 28, 199, 16, 0, shade)
      for (let k = 0; k <= 48; k++) {
        line(28 + k * 16, 199, 28 + k * 16, 967, '#172b2d44', 1)
        line(28, 199 + k * 16, 796, 199 + k * 16, '#172b2d44', 1)
      }
      for (let i = 0; i < 4; i++) {
        let x = 36 + [0, 145, 340, 521][i]
        fill(x, 1002, 22, 22, [core, band, eye, button][i])
        text(['Core', 'Edge band', 'Glass eye', 'Coat buttons'][i], x + 34, 1022, 23, ivory, 560)
      }
      text('Step 01     /     Each square is one pixel.', 36, 1081, 24, peach, 470)
      text('Pixels outside the core', 860, 249, 42, ivory, 540, 'Fraunces')
      text('57 of 57', 852, 370, 102, peach, 500, 'Fraunces', 'left', -3)
      text('Every pixel touching a coat button', 862, 440, 31, cream)
      text('fell outside our first color check.', 862, 484, 31, cream)
      line(862, 532, 1550, 532, '#667b75', 2, [9, 6])
      text('Where the tint increased error', 862, 606, 40, ivory, 520, 'Fraunces')
      for (let i = 0; i < 3; i++)
        text(
          ['Pixels', 'All materials', 'Just cloth'][i],
          [862, 1320, 1550][i],
          674,
          24,
          jade,
          560,
          'Instrument',
          i ? 'right' : 'left',
        )
      const row = (j, label, total, b, a) => {
        const y = 742 + j * 77
        line(862, y - 45, 1550, y - 45, '#4a6260', 1.5)
        text(label, 862, y, 29, ivory, 600)
        text(b + ' / ' + total, 1320, y, 29, peach, 620, 'Instrument', 'right')
        text(a + ' / ' + total, 1550, y, 29, jade, 620, 'Instrument', 'right')
      }
      row(0, 'Glass eye', 47, 37, 3)
      row(1, 'Buttons', 57, 40, 7)
      row(2, 'Brass cap', 321, 301, 15)
      row(3, 'Boots', 457, 454, 8)
      text('Eye, cap and boots cover at least half a pixel.', 862, 1045, 24, cream, 440)
      text('For buttons, even one ray counts.', 862, 1081, 24, cream, 440)
      return [primary, picture()]
    },
    { pixels: data, fonts, photos },
  )
  for (const [i, stem] of ['felt', 'buttons'].entries()) {
    const png = resolve(out, stem + '.png')
    await writeFile(png, Buffer.from(report[i], 'base64'))
    execFileSync('magick', [
      png,
      '-strip',
      '-define',
      'webp:lossless=true',
      resolve(out, stem + '.webp'),
    ])
  }
} finally {
  await browser.close()
}
