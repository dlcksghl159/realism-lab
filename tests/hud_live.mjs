/** Spot checks on the unmodified camera follow path, including mid-jump. */
import { gunzipSync } from 'node:zlib'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { launch, plan, setup } from './harbor_driver.mjs'
const path = new URL('../studies/docks/bearing-revisit.jsonl.gz', import.meta.url)
const log = gunzipSync(await readFile(path))
  .toString()
  .trim()
  .split('\n')
  .map((x) => JSON.parse(x))
const b = await launch()
const output = []
try {
  for (const [idx, width, height] of [
    [2, 1280, 720],
    [0, 390, 844],
    [1, 844, 390],
  ]) {
    const t = await setup(b, { viewport: { width, height } })
    try {
      await t.open()
      let tick = 1
      const samples = [1, 80, 127, 220, 328].map((r) => [r + 1, 'check'])
      const commands = [...plan, ...samples].sort((a, b) => a[0] - b[0])
      for (const [n, key] of commands) {
        const s = await t.step(n - tick)
        tick = n
        if (key === 'check') {
          const shot = log.find(
            ([i, m, j, p]) => i === idx && m === 0 && j === n - 1 && Math.abs(p - 0.299) < 0.001,
          )
          assert.equal(s.device, 'keyboard')
          if (n === 221) {
            assert(!shot && s.ready && s.marker[2] === 0)
            continue
          }
          const [, , , , w, h, [row]] = shot
          assert(Math.abs(s.yaw) < 1e-5)
          assert.equal(s.avoid.length, row[12].length)
          const [bw, bh] = s.display
          const blocks = s.avoid.map(([a, b, c, d]) => [a * bw, b * bh, (a + c) * bw, (b + d) * bh])
          const [mx, my, mw, mh] = s.marker
          assert(mw > 0 && mh > 0 && mx >= 0 && my >= 0 && mx + mw <= 1 && my + mh <= 1)
          for (const [x, y, x1, y1] of blocks)
            assert((mx + mw) * bw <= x || mx * bw >= x1 || (my + mh) * bh <= y || my * bh >= y1)
          const delta = blocks.map((rect, i) =>
            Math.max(...rect.map((v, j) => Math.abs(v - row[12][i][j]))),
          )
          const aim = Math.hypot(row[8] - s.anchor[0], row[9] - s.anchor[1])
          const screen = Math.hypot(w - bw, h - bh)
          // The actor reservation moves with the camera's vertical follow filter.
          // Notices, if present, can come after it. Preserve all deltas below.
          const largest = Math.max(...delta)
          assert(aim < 7 && largest < 11 && screen < 1)
          output.push({ width, height, step: n - 1, aim, screen, blocks: delta, largest })
        } else if (key.startsWith('-')) await t.page.keyboard.up(key.slice(1))
        else await t.page.keyboard.down(key)
      }
    } finally {
      await t.close()
    }
  }
} finally {
  await b.close()
}
assert.equal(output.length, 12)
console.log(
  '12 live HUD poses, peak anchor / block / layout differences',
  ...['aim', 'largest', 'screen'].map((k) => Math.max(...output.map((x) => x[k]))),
)
if (process.argv.includes('--capture')) {
  const file = new URL('../.local/docks/orbit/guide-browser.json', import.meta.url)
  await writeFile(
    file,
    JSON.stringify(output, (key, v) => (typeof v === 'number' ? Number(v.toFixed(5)) : v), 2) + '\n',
  )
}
