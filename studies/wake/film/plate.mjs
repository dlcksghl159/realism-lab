// Draw a magnified diagnostic from two 72 by 72 delivery checks. All values
// are from our RGB print and our decoded stream, including the three error rows.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dirs = process.argv.slice(2, 5)
if (dirs.length !== 3) throw Error('Supply the three print directories in chronological order')
const input = (file) => readFile(new URL(file, import.meta.url), 'utf8')
const photos = []
for (const [j, frames] of [
  [0, [1635]],
  [1, [1453, 1635]],
  [2, [1453, 1635]],
]) {
  const dir = dirs[j],
    raw = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-nostdin',
        '-xerror',
        '-i',
        join(dir, 'en.mp4'),
        '-vf',
        'select=' +
          frames.map((n) => 'eq(n\\,' + n + ')').join('+') +
          ',scale=in_color_matrix=bt709:in_range=tv:out_range=pc',
        '-fps_mode',
        'passthrough',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        'pipe:1',
      ],
      { windowsHide: true, maxBuffer: 20 << 20 },
    )
  const table = await input(['pilot', 'second', 'decode'][j] + '.tsv')
  for (const [sample, n] of frames.entries()) {
    const [x, y] = n === 1635 ? [1425, 463] : [540, 499]
    const printed = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-nostdin',
        '-i',
        join(dir, n + '-en.png'),
        '-vf',
        'crop=72:72:' + (x - 36) + ':' + (y - 36),
        '-pix_fmt',
        'rgb24',
        '-f',
        'rawvideo',
        'pipe:1',
      ],
      { windowsHide: true },
    )
    assert.equal(printed.length, 72 * 72 * 3)
    const decoded = Buffer.alloc(printed.length),
      means = [0, 0, 0]
    for (let i = 0; i < 72; i++)
      raw.copy(
        decoded,
        i * 72 * 3,
        ((sample * 1080 + y + i - 36) * 1920 + x - 36) * 3,
        ((sample * 1080 + y + i - 36) * 1920 + x + 36) * 3,
      )
    for (let k = 0; k < decoded.length; k++) means[k % 3] += Math.abs(printed[k] - decoded[k])
    const worst = Math.max(...means) / (72 * 72)
    const expected = table
      .trim()
      .split('\n')
      .map((r) => r.split('\t'))
      .find(
        (r) =>
          r[0] === 'en' &&
          Number(r[1]) === n &&
          r[3] === (n === 1635 ? 'guide' : 'moving') &&
          r[4] === (n === 1635 ? 'B' : 'A'),
      )
    assert.ok(Math.abs(worst - Number(expected[11])) <= 0.000051)
    photos.push({ n, j, p: printed.toString('base64'), d: decoded.toString('base64'), worst })
  }
}
photos.sort((a, b) => b.n - a.n || a.j - b.j)
const font = async (name) =>
  'url(data:font/woff2;base64,' +
  (await readFile(new URL('../../../docs/fonts/' + name + '.woff2', import.meta.url))).toString(
    'base64',
  ) +
  ')'
const b = await chromium.launch({ channel: 'chromium' })
try {
  const p = await b.newPage()
  const picture = await p.evaluate(
    async ({ photos, face, serif }) => {
      for (const [name, source] of [
        ['instrument', face],
        ['fraunces', serif],
      ]) {
        const f = new FontFace(name, source, { weight: '100 900' })
        document.fonts.add(await f.load())
      }
      const cv = document.createElement('canvas')
      cv.width = 1784
      cv.height = 1160
      const g = cv.getContext('2d', { alpha: false })
      const cream = '#fdf2d8',
        gold = '#ffd591',
        aqua = '#8ee1cf',
        soft = '#c1cbc8'
      g.fillStyle = '#0b2028'
      g.fillRect(0, 0, cv.width, cv.height)
      function text(
        s,
        x,
        y,
        size = 29,
        weight = 510,
        color = cream,
        font = 'instrument',
        align = 'left',
      ) {
        g.font = weight + ' ' + size + 'px ' + font
        g.fillStyle = color
        g.textAlign = align
        g.fillText(s, x, y)
      }
      const line = (x, y, w, h = 1) => {
        g.fillStyle = '#456067'
        g.fillRect(x, y, w, h)
      }
      text('At rest', 193, 64, 44, 530, cream, 'fraunces')
      text('B    /    frame 1635', 359, 62, 28, 535, aqua)
      text('Moving', 1150, 64, 44, 530, cream, 'fraunces')
      text('A    /    frame 1453', 1328, 62, 28, 535, gold)
      line(193, 90, 896)
      line(1150, 90, 592)
      line(1119, 38, 1, 1087)
      for (const [r, s] of ['Drawn', 'Decoded', 'Error × 4'].entries())
        text(s, 31, 300 + 302 * r, 30, 530, soft)
      text('Mean', 31, 1084, 29, 560, cream)
      text('worst RGB', 31, 1121, 26, 460, soft)
      for (const [k, c] of photos.entries()) {
        const x = 193 + 304 * k + (k >= 3 ? 45 : 0)
        text(['Color', 'Two inks', 'Two inks + bits'][c.j], x, 134, 30, 545, cream)
        const a = atob(c.p),
          b = atob(c.d)
        const patch = document.createElement('canvas')
        patch.width = patch.height = 72
        const q = patch.getContext('2d')
        const pix = q.createImageData(72, 72)
        for (let row = 0; row < 3; row++) {
          for (let i = 0, v = 0; i < a.length; i += 3, v += 4) {
            for (let j = 0; j < 3; j++) {
              const A = a.charCodeAt(i + j),
                B = b.charCodeAt(i + j)
              pix.data[v + j] = row === 0 ? A : row === 1 ? B : 4 * Math.abs(A - B)
            }
            pix.data[v + 3] = 255
          }
          q.putImageData(pix, 0, 0)
          g.imageSmoothingEnabled = false
          g.drawImage(patch, x, 158 + 302 * row, 288, 288)
        }
        text(
          c.worst.toFixed(2),
          x + 144,
          1111,
          46,
          610,
          c.worst > 6 ? gold : aqua,
          'instrument',
          'center',
        )
      }
      return cv.toDataURL('image/png').split(',')[1]
    },
    { photos, face: await font('instrument'), serif: await font('fraunces') },
  )
  const bytes = Buffer.from(picture, 'base64')
  const out = new URL('plate.png', import.meta.url)
  if (process.argv.includes('--write')) await writeFile(out, bytes)
  else assert.ok(bytes.equals(await readFile(out)), 'Local print differs from plate.png')
  console.log(
    photos.map((x) => x.worst.toFixed(4)),
    bytes.length,
  )
} finally {
  await b.close()
}
