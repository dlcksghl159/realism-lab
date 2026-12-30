// Measurement plates from locally rendered samples. Keep the pixel grid visible.
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const local = async (name) =>
  'data:image/png;base64,' + (await readFile('.local/wake/' + name + '.png', 'base64'))
const face = async (k) =>
  'url(data:font/woff2;base64,' + (await readFile('docs/fonts/' + k + '.woff2', 'base64')) + ')'
const text = async (p) => readFile(new URL(p + '.tsv', import.meta.url), 'utf8')
const parse = (s) => {
  const [head, ...rows] = s
    .trim()
    .split(/\r?\n/)
    .map((r) => r.split('\t'))
  return rows.map((r) => Object.fromEntries(head.map((key, i) => [key, r[i]])))
}
const view = 'broad',
  selection = ['small', 'film5', 'full']
const panels = parse(await text('cut-edges')).filter((x) => x.view === view)
const diagnostics = parse(await text('notch')).find(
  (x) => x.series === 'edges' && x.scene === 'silk' && x.method === 'full',
)
const shape = parse(await text('receiver')).find((x) => x.scene === 'silk' && x.view === 'light')
const items = [
  ...selection.map((x) => 'cut-edges/' + view + '-' + x),
  'cut-edges/silk-full',
  'new-edges/silk-full-id',
  'cut-edges/silk-full-id',
  'notch/silk',
]
const b = await chromium.launch({ channel: 'chromium' })
try {
  const p = await b.newPage()
  const out = await p.evaluate(
    async ({ faces, images, data, diagnostics, shape }) => {
      for (const [i, name] of ['instrument', 'fraunces'].entries())
        document.fonts.add(await new FontFace(name, faces[i], { weight: '100 900' }).load())
      const [raw, lite, full, photo, old, cut, map] = await Promise.all(
        images.map(async (src) => {
          const q = new Image()
          q.src = src
          await q.decode()
          return q
        }),
      )
      function board(width, height) {
        const c = document.createElement('canvas')
        c.width = width
        c.height = height
        const g = c.getContext('2d', { alpha: false })
        g.imageSmoothingEnabled = false
        return [c, g]
      }
      const ink = '#0a232c',
        gold = '#ffdb96',
        foam = '#d1dfdb',
        cream = '#fff3d9',
        cool = '#95e7d2'
      let [canvas, g] = board(1784, 978)
      function box(x, y, w, h, c) {
        g.fillStyle = c
        g.fillRect(x, y, w, h)
      }
      function label(s, x, y, sz = 29, color = foam, weight = 520, f = 'instrument', align = 'left') {
        g.font = weight + ' ' + sz + 'px ' + f
        g.textAlign = align
        g.fillStyle = color
        g.fillText(s, x, y)
      }
      box(0, 0, 1784, 978, ink)
      for (const [i, src] of [raw, lite, full].entries()) {
        const x = 36 + 580 * i
        const a = data[i]
        label(
          ['Minimal', 'Five samples', 'Full'][i],
          x,
          64,
          44,
          i === 1 ? cool : cream,
          565,
          'fraunces',
        )
        label(
          ['Raw finish', 'Lite mode', 'Reference'][i],
          x + 552,
          64,
          26,
          foam,
          510,
          'instrument',
          'right',
        )
        g.drawImage(src, x, 93)
        g.drawImage(src, 166, 7, 138, 76, x, 469, 552, 304)
        for (const [j, [title, top, base]] of [
          ['Lamp', a.lampRGB, a.lamp],
          ['Silhouette', a.edgeRGB, a.silhouette],
          ['Waterline', a.lineRGB, a.waterline],
        ].entries()) {
          const y = 824 + j * 53
          if (j) box(x, y - 37, 552, 1, '#34535b')
          label(title, x, y, 30)
          label(
            i === 2 ? '—' : (top / (3 * base)).toFixed(2),
            x + 552,
            y,
            32,
            i === 1 ? cool : gold,
            590,
            'instrument',
            'right',
          )
        }
      }
      const detail = canvas.toDataURL('image/png')
      ;[canvas, g] = board(1784, 673)
      box(0, 0, 1784, 673, ink)
      const [a, ids] = board(552, 362)
      function extract(q) {
        ids.drawImage(q, 0, 0)
        return ids.getImageData(0, 0, 552, 362)
      }
      const x = extract(old),
        y = extract(cut)
      let count = 0
      for (let i = 0; i < x.data.length; i += 4) {
        const hit = x.data[i] > y.data[i]
        if (hit) count++
        x.data.set(hit ? [225, 76, 19] : y.data[i] ? [22, 94, 103] : [255, 243, 217], i)
      }
      if (count !== +diagnostics.lost) throw Error('Silhouette mismatch')
      ids.putImageData(x, 0, 0)
      g.drawImage(photo, 242, 19, 138, 109, 36, 93, 552, 436)
      g.drawImage(a, 242, 19, 138, 109, 616, 93, 552, 436)
      box(1196, 93, 552, 436, cream)
      const W = map.width * 2,
        H = map.height * 2
      g.drawImage(map, 1196 + (552 - W) / 2, 93 + (436 - H) / 2, W, H)
      for (const [i, name] of ['In the game', 'From the camera', 'From the light'].entries()) {
        const x = 36 + i * 580
        label(name, x, 63, 43, cream, 550, 'fraunces')
        label(
          [
            diagnostics.colorPixels + ' color pixels changed',
            count + ' samples removed',
            shape.lost + ' samples removed',
          ][i],
          x,
          588,
          35,
          i ? gold : cool,
          620,
        )
        label(
          ['Full renderer • 552 × 362', 'ID pass • 552 × 362', 'Test surface • 1024 × 1024'][i],
          x,
          634,
          28,
        )
      }
      return { detail, tail: canvas.toDataURL('image/png') }
    },
    {
      faces: await Promise.all(['instrument', 'fraunces'].map(face)),
      images: await Promise.all(items.map(local)),
      data: selection.map((k) => panels.find((a) => a.change === k)),
      diagnostics,
      shape,
    },
  )
  for (const [name, url] of Object.entries(out)) {
    const f = new URL(name + '.png', import.meta.url)
    const bytes = Buffer.from(url.split(',')[1], 'base64')
    if (process.argv.includes('--write')) await writeFile(f, bytes)
    else assert.ok(bytes.equals(await readFile(f)), name)
    console.log(name, bytes.length)
  }
} finally {
  await b.close()
}
