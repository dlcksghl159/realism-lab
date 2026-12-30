/** Compare pictures in fresh embedded documents. Keep numeric observations only. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gameFor } from '../lookalikes/common.mjs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { sets, options, replay } from './probes.mjs'

const out = process.argv.slice(2)
const write = out[0] === '--write'
const only = out.filter((s) => Object.hasOwn(sets, s))
assert.equal(Number(write) + only.length, out.length)
assert(!write || !only.length)
const file = new URL(engine + '.tsv', import.meta.url)
const table = [
  [
    'game',
    'slot',
    'phase',
    'site',
    'n',
    'width',
    'height',
    'kind',
    'load',
    'left',
    'right',
    'pixels',
    'blocks',
    'peak',
  ],
]
const keys = { C: 'clean', A: 'alternative', X: 'fault1', Y: 'fault2' }
const order = [...Object.keys(keys), ...Object.keys(keys).reverse()]
const errors = []

async function setup(docs) {
  const pending = []
  const frames = docs.map((html) => {
    const frame = document.createElement('iframe')
    frame.width = 1280
    frame.height = 900
    frame.style = 'position:fixed;top:0;left:0;border:0'
    pending.push(new Promise((resolve) => (frame.onload = resolve)))
    frame.srcdoc = html
    document.body.append(frame)
    return frame
  })
  await Promise.all(pending)
  await Promise.all(frames.map((f) => f.contentDocument.fonts.ready))
  window.pages = frames.map((f) => f.contentWindow)
}
function measure({ direct, neighbor }) {
  const results = []
  const { pages } = window
  // Each comparison is between complete returned pictures at one eye and timing.
  // The second set reverses the build load order.
  function read(win, options) {
    const canvas = window.showPose(win, options)
    const { width, height } = canvas
    const values = canvas
      .getContext('2d', { willReadFrequently: true })
      .getImageData(0, 0, width, height).data
    let varied = false,
      transparent = 0
    for (let i = 3; i < values.length; i += 4) {
      if (values[i] !== 255) transparent++
      if (values[i - 3] !== values[0]) varied = true
    }
    if (!varied || transparent) throw Error('Review blank or transparent image ' + transparent)
    return { width, height, values }
  }
  function counts(a, b) {
    const { width: w, height: h, values: x } = a
    if (w !== b.width || h !== b.height) throw Error('Canvas changed dimensions')
    const y = b.values
    let pixels = 0,
      blocks = 0,
      peak = 0
    for (let y0 = 0; y0 < h; y0 += 4) {
      const y1 = Math.min(h, y0 + 4)
      for (let x0 = 0; x0 < w; x0 += 4) {
        const x1 = Math.min(w, x0 + 4)
        let r = 0,
          g = 0,
          b = 0
        for (let j = y0; j < y1; j++) {
          for (let i = (j * w + x0) * 4, to = (j * w + x1) * 4; i < to; i += 4) {
            const dr = x[i] - y[i],
              dg = x[i + 1] - y[i + 1],
              db = x[i + 2] - y[i + 2]
            if (dr || dg || db) pixels++
            r += dr
            g += dg
            b += db
          }
        }
        const area = (x1 - x0) * (y1 - y0)
        const value = Math.max(Math.abs(r), Math.abs(g), Math.abs(b))
        if (value >= 12 * area) blocks++
        peak = Math.max(peak, value / area)
      }
    }
    return [pixels, blocks, Math.round(1000 * peak) / 1000]
  }
  const codes = 'CAXY'
  let previous
  for (const probe of [direct, neighbor]) {
    const images = pages.map((p) => read(p, probe))
    const id = (load) => (load ? [7, 6, 5, 4] : [0, 1, 2, 3])
    const row = (kind, load, i, j, a, b) => {
      results.push([
        probe.game,
        probe.slot + 1,
        probe.next,
        probe.site || '-',
        probe.n,
        a.width,
        a.height,
        kind,
        load,
        codes[i],
        codes[j],
        ...counts(a, b),
      ])
    }
    for (let i = 0; i < 4; i++) {
      row('repeat', 0, i, i, images[i], images[7 - i])
      for (let load = 0; load < 2; load++) {
        const seq = id(load)
        for (let j = i + 1; j < 4; j++) row('pair', load + 1, i, j, images[seq[i]], images[seq[j]])
      }
    }
    if (previous)
      for (let load = 0; load < 2; load++)
        row('neighbor', load + 1, 0, 0, previous[load], images[id(load)[0]])
    previous = [images[0], images[7]]
  }
  return results
}

const browser = await openBrowser({ channel: 'chromium' })
console.log(engine, browser.version())
try {
  for (const game of only.length ? only : Object.keys(sets)) {
    const { html, scripts } = await gameFor(game)
    const tag = '<script src="game.js"></script>'
    assert.equal(html.split(tag).length, 2)
    const docs = order.map((code) => {
      const script = scripts[keys[code]]
      assert(!/<\/script/i.test(script))
      return html.replace(tag, () => '<script>' + script + '\n</script>')
    })
    const p = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 1,
      locale: 'en-US',
      serviceWorkers: 'block',
    })
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (route) => route.abort())
    await p.evaluate(setup, docs)
    await p.addScriptTag({ content: 'window.showPose=' + replay.toString() })
    for (let slot = 0; slot < 8; slot++) {
      const rows = await p.evaluate(measure, {
        direct: options(game, slot),
        neighbor: options(game, slot, 1),
      })
      assert.equal(rows.length, 34)
      table.push(...rows)
      assert.deepEqual(errors, [])
    }
    await p.close()
    const group = table.filter((row) => row[0] === game)
    console.log(
      game,
      group.length,
      'comparisons, repeat differences',
      group.filter((row) => row[7] === 'repeat' && row[11]).length,
    )
  }
} finally {
  await browser.close()
}
if (!only.length) {
  const data = table.map((r) => r.join('\t')).join('\n') + '\n'
  if (write) writeFileSync(file, data, { flag: 'wx' })
  else {
    const original = readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trimEnd().split('\n').slice(1)
    assert.equal(original.length, table.length - 1)
    let changed = 0,
      decisions = 0
    for (let i = 0; i < original.length; i++) {
      const a = original[i].split('\t'),
        b = table[i + 1].map(String)
      assert.deepEqual(a.slice(0, 11), b.slice(0, 11))
      if (original[i] !== b.join('\t')) changed++
      const rules = (x) => [+x[11] > 0, +x[12] >= 16, +x[12] >= 64].join()
      if (rules(a) !== rules(b)) decisions++
    }
    console.log(changed, 'changed rows and', decisions, 'changed decisions since recording')
    assert.equal(decisions, 0)
  }
}
