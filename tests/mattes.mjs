import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { captureLabels } from '../skills/realism-lab/scripts/mattes.mjs'
const browser = await openBrowser()
try {
  for (const scale of [1, 2]) {
    const p = await browser.newPage({ viewport: { width: 384, height: 244 }, deviceScaleFactor: scale })
    await p.setContent(`<!doctype html><style>body{font:20px sans-serif;color:#012a38;background:#fff4cf} .ghost{opacity:.5} .sr{clip-path:inset(99%);position:absolute}</style>
  <main><p>Start</p><p class="ghost">Skipped</p><p class="sr">Private</p><p style="visibility:hidden">Gone</p>
  <span style="color:#891012">Leave</span></main>`)
    const shot = await captureLabels(p, { scope: 'main', name: 'lab-' + scale })
    assert.deepEqual(
      shot.frame.labels.map((l) => l.ink),
      ['#012a38', '#891012'],
    )
    assert.equal(shot.issues.length, 1)
    assert.deepEqual(shot.issues[0][1], ['group opacity'])
    assert.equal(Object.keys(shot.files).length, 3)
    assert.equal(shot.original.readUInt32BE(16), 384 * scale)
    assert(
      shot.frame.labels[1].rect[0] > 0 && shot.frame.labels[1].rect[1] > shot.frame.labels[0].rect[1],
    )
    assert.notDeepEqual(shot.files[shot.frame.white], shot.files[shot.frame.black])
    await assert.rejects(() => captureLabels(p, { name: '../path' }), TypeError)
    await assert.rejects(() => captureLabels(p, { scope: 'p' }), /scope/)
    await assert.rejects(() => captureLabels(p, { scope: '.ghost' }), /No measurable/)
    // Deliberately change the page between fills.
    let n = 0
    const moving = {
      evaluate: p.evaluate.bind(p),
      async screenshot(opts) {
        if (++n === 4) await p.evaluate(() => (document.body.style.background = '#bedead'))
        return p.screenshot(opts)
      },
    }
    await assert.rejects(() => captureLabels(moving), { code: 'FRAME_MOVED' })
    // A real Range spreads one node over three lines. In either order only
    // the clipped line should be lost. Every line needs its own identifier.
    for (const [top, skipped] of [
      [-10, 1],
      [186, 3],
    ]) {
      await p.setContent(`<!doctype html><style>
        html,body{margin:0;overflow:hidden;background:#f8f8eb}
        main{position:absolute;left:12px;top:${top}px;white-space:pre;font:20px/24px Arial;color:#121732}
        </style><main id="notice">Nearest\nMove now\nReturn</main>`)
      const lines = await captureLabels(p, { scope: 'main', name: 'wrap-' + scale })
      assert.equal(lines.issues.length, 1)
      assert.deepEqual(lines.issues[0][1], ['clipped'])
      assert.equal(lines.frame.labels.length, 2)
      assert.equal(+lines.issues[0][0].split(' ')[1], skipped)
      const ids = lines.frame.labels.map((l) => l.name).concat(lines.issues[0][0])
      assert.equal(new Set(ids).size, 3)
      assert(lines.frame.labels.every((l) => l.rect[1] >= 0 && l.rect[1] + l.rect[3] <= 244 * scale))
    }
    await p.close()
  }
  console.log(engine, 'captured separate fills at two scales and detected a moving background.')
} finally {
  await browser.close()
}
