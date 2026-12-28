/** Small field-guide illustrations from the demo and a delayed Godot return. */
import { chromium } from 'playwright'
import { gunzipSync } from 'node:zlib'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const url = new URL('sight.html', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const text = gunzipSync(
  await readFile(new URL('../studies/watch/moving/jolt-60.jsonl.gz', import.meta.url)),
).toString()
const [cases, ...rows] = text
  .trim()
  .split('\n')
  .map((r) => JSON.parse(r))
function reset(policy) {
  const i = cases.findIndex(
    ([x, script, late, mode, side]) =>
      x === -150 && script === 'reset' && late && mode === policy && side === 1,
  )
  const points = rows.filter((row) => row[0] === i).map((row) => row.slice(16, 18))
  assert.equal(points.length, 300)
  return points
}
const body = { old: reset('unguarded'), checked: reset('ticket') }
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1520, height: 1120 }, deviceScaleFactor: 2 })
  for (const [name, params] of Object.entries({
    eyes: 'target=1&cover=4&open=23&xray=1&points=0',
    sight: 'target=0&points=2',
    suspicion: 'tick=73',
    reset: '',
    chase: 'frame=154&delay=6',
  })) {
    await page.goto(url.href + '?' + params)
    await page.waitForSelector('body[data-ready=yes]')
    await page.addStyleTag({ content: '.viewport { width: 1080px; height: 560px; min-height: 0 }' })
    const pixels = await page.evaluate(
      async ({ name, body }) => {
        await document.fonts.ready
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const out = document.createElement('canvas')
        out.width = 1120
        out.height = 480
        const c = out.getContext('2d')
        c.fillStyle = name === 'suspicion' ? '#ecebe3' : '#142229'
        c.fillRect(0, 0, out.width, out.height)
        const get = (id) => document.getElementById(id)
        const label = (s, x, y, col) => {
          c.font = '650 33px sans-serif'
          c.fillStyle = col
          c.fillText(s, x, y)
        }
        if (name === 'eyes' || name === 'sight') {
          const src = get('studio')
          const h = src.height - 184
          const w = Math.min(src.width, (h * out.width) / out.height)
          const scale = Math.max(out.width / w, out.height / h)
          c.drawImage(
            src,
            (out.width - src.width * scale) / 2,
            (out.height - src.height * scale) / 2,
            src.width * scale,
            src.height * scale,
          )
        } else if (name === 'suspicion') {
          for (let i = 0; i < 2; i++) {
            const id = [1, 3][i],
              src = get('trace' + id)
            label(['Hold', 'Door event'][i], 58, 74 + i * 213, '#142229')
            c.drawImage(src, 58, 90 + i * 213, 1004, 145)
          }
        } else if (name === 'reset') {
          const x = ([u, v]) => 155 + v * 0.135
          const y = ([u, v]) => 345 + u * 0.135
          c.fillStyle = '#96adb3'
          c.fillRect(547, 102, 26, 486)
          c.strokeStyle = '#ffb969'
          c.lineWidth = 8
          c.beginPath()
          body.old.forEach((p) => c.lineTo(x(p), y(p)))
          c.stroke()
          for (const [p, col] of [
            [body.old.at(-1), '#ffb969'],
            [body.checked.at(-1), '#76ebd5'],
          ]) {
            c.beginPath()
            c.arc(x(p), y(p), 18, 0, Math.PI * 2)
            c.fillStyle = col
            c.fill()
          }
          label('Checked', 90, 413, '#76ebd5')
          label('Stale route', 864, 424, '#ffb969')
        } else {
          for (let i = 0; i < 2; i++) {
            c.drawImage(get('path' + (i + 2)), 96 + 556 * i, 25, 370, 380)
            label(['Restart path', 'Join ahead'][i], 175 + 562 * i, 448, '#f3ecdc')
          }
        }
        return out.toDataURL('image/webp', 0.92).split(',')[1]
      },
      { name, body },
    )
    await writeFile(
      new URL('../docs/media/watch/' + name + '.webp', import.meta.url),
      Buffer.from(pixels, 'base64'),
    )
  }
} finally {
  await browser.close()
}
