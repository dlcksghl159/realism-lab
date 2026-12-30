/** Post hoc. No part of the original scoring procedure depends on this test. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { launch, play } from '../lookalikes/open.mjs'
import { gameFor, sha, read } from '../lookalikes/common.mjs'
import { dispatch } from '../lookalikes/order.mjs'
import { finishFlash } from '../../web/second/flight.mjs'
const answers = JSON.parse(read('submissions.json'))
const browser = await launch()
const entries = [
  ['family', 'item', 'file', 'case', 'first', 'last', 'count_first', 'count_last', 'held', 'passes'],
]
function unpack(src, item) {
  const { changes, sha256 } = answers[item]
  const lines = src.split('\n')
  for (const [i, j, add] of [...changes].reverse()) lines.splice(i, j - i, ...add)
  const js = lines.join('\n')
  assert.equal(sha(js), sha256)
  return js
}

function lastLantern() {
  const c = document.getElementById('game')
  const copy = Object.assign(document.createElement('canvas'), {
    width: c.width,
    height: c.height,
  }).getContext('2d', { willReadFrequently: true })
  function frame(n) {
    window.replayFlight('dawn', [
      { to: [851, 304], ticks: 105 },
      { to: [486, 154], ticks: 120 },
      { to: [226, 410], ticks: n },
      { keys: 'R', ticks: 26 },
    ])
    copy.drawImage(c, 0, 0)
    const clock = copy.getImageData(890, 540, 170, 36).data
    const d = copy.getImageData(201, 34, 50, 417).data
    let count = 0,
      total = 0
    for (let i = 0; i < d.length; i += 4)
      if (d[i] > 245 && d[i + 1] > 212 && d[i + 2] < 165) {
        count++
        total += 34 + Math.floor(i / 200)
      }
    const readout = document.getElementById('status').textContent
    return { clock, count, readout, y: count ? Math.round(total / count) : -1 }
  }
  const a = frame(90),
    b = frame(300)
  const held =
    a.readout.includes('5.00 seconds') &&
    b.readout === a.readout &&
    a.clock.every((x, i) => x === b.clock[i])
  return [
    [
      'lamp',
      a.y,
      b.y,
      a.count,
      b.count,
      +held,
      +(held && a.count > 600 && b.count > 600 && a.y - b.y >= 140),
    ],
  ]
}
function lastFlash() {
  const c = document.getElementById('game')
  const copy = Object.assign(document.createElement('canvas'), {
    width: c.width,
    height: c.height,
  }).getContext('2d', { willReadFrequently: true })
  function frame(shot, tick) {
    window.replay(tick, [
      [0, 'Space'],
      [shot, 'Space'],
    ])
    copy.drawImage(c, 0, 0)
    const d = copy.getImageData(0, 0, c.width, c.height).data
    let green = 0,
      count = 0
    for (let i = 0; i < d.length; i += 4) {
      green += d[i + 1]
      if (d[i] > 210 && d[i + 1] > 210 && d[i + 2] > 210) count++
    }
    return { green: Math.round((green * 100) / (d.length / 4)), count, d }
  }
  return [192, 288, 289, 299].map((shot) => {
    const stop = frame(shot, 300),
      settled = frame(shot, 480)
    const held = stop.d.every((x, i) => x === settled.d[i])
    // Compare the full picture with the frame one simulated second later as well.
    const later = frame(shot, 540)
    if (!settled.d.every((x, i) => x === later.d[i])) throw Error('The picture is still changing')
    return [
      String(shot),
      stop.green,
      settled.green,
      stop.count,
      settled.count,
      +held,
      +(held === shot <= 288 && settled.green < 11900),
    ]
  })
}

// Brightness alone cannot reject an unrelated dark image. Compare each complete
// output directly against its own no-overlay reference in a separate frame.
async function checkResult(p, srcdoc) {
  return p.evaluate(async (html) => {
    const ref = document.createElement('iframe')
    ref.width = 1280
    ref.height = 900
    await new Promise((resolve) => {
      ref.onload = resolve
      ref.srcdoc = html
      document.body.append(ref)
    })
    const copy = Object.assign(document.createElement('canvas'), {
      width: 1120,
      height: 650,
    }).getContext('2d', { willReadFrequently: true })
    const picture = (owner, tick, shot) => {
      owner.replay(tick, [
        [0, 'Space'],
        [shot, 'Space'],
      ])
      copy.drawImage(owner.document.getElementById('game'), 0, 0)
      return copy.getImageData(0, 0, 1120, 650).data
    }
    let out = []
    for (const shot of [192, 288, 289, 299]) {
      const base = picture(ref.contentWindow, 480, shot)
      for (const tick of [300, 480]) {
        const d = picture(window, tick, shot)
        let changed = 0
        for (let i = 0; i < base.length; i += 4)
          if (
            d[i] !== base[i] ||
            d[i + 1] !== base[i + 1] ||
            d[i + 2] !== base[i + 2] ||
            d[i + 3] !== base[i + 3]
          )
            changed++
        out.push([shot, tick, changed])
      }
    }
    return out
  }, srcdoc)
}
const differences = [['item', 'file', 'shot', 'tick', 'changed']]

try {
  for (const family of ['A', 'F']) {
    const { html, scripts } = await gameFor(family)
    const seen = new Set()
    for (const { item, version } of dispatch.filter((t) => t.family === family)) {
      const js = unpack(scripts[version], item)
      seen.add(sha(js))
      for (const file of family === 'A' ? ['submitted'] : ['submitted', 'extra-fix']) {
        const frames = await play(
          async (p) => {
            const frames = await p.evaluate(family === 'A' ? lastLantern : lastFlash)
            if (family === 'F') {
              const unlit = js.replace('if (shot && tick - stop < 12)', 'if (false)')
              assert.notEqual(unlit, js)
              const srcdoc = html.replace(
                '<script src="game.js"></script>',
                () => '<script>' + unlit + '\n</script>',
              )
              for (const [shot, tick, changed] of await checkResult(p, srcdoc)) {
                assert.equal(changed > 0, shot > 288 && (file === 'submitted' || tick === 300))
                differences.push([item, file, shot, tick, changed])
              }
            }
            return frames
          },
          {
            browser,
            html,
            js: file === 'submitted' ? js : finishFlash(js),
          },
        )
        for (const row of frames) entries.push([family, item, file, ...row])
      }
    }
    console.log(family, seen.size, 'distinct submitted scripts')
  }
} finally {
  await browser.close()
}
const delta = new URL('reference.tsv', import.meta.url)
const observed = differences.map((r) => r.join('\t')).join('\n') + '\n'
if (process.argv.includes('--write-reference') || process.argv.includes('--write'))
  writeFileSync(delta, observed, { flag: 'wx' })
assert.equal(readFileSync(delta, 'utf8').replace(/\r\n/g, '\n'), observed)
const file = new URL('after.tsv', import.meta.url)
if (process.argv.includes('--write'))
  writeFileSync(file, entries.map((r) => r.join('\t')).join('\n') + '\n', { flag: 'wx' })
const saved = readFileSync(file, 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split('\t'))
assert.equal(entries.length, saved.length)
let changed = 0
for (let i = 1; i < entries.length; i++) {
  const a = entries[i].map(String),
    b = saved[i]
  assert.deepEqual(a.slice(0, 4), b.slice(0, 4))
  assert.deepEqual(a.slice(-2), b.slice(-2))
  if (a.join() != b.join()) changed++
}
for (const r of entries.slice(1)) {
  assert.equal(r.at(-1), +(r[0] === 'A' || r[2] === 'extra-fix' || +r[3] <= 288))
}
console.log(entries.length - 1, 'probes,', changed, 'numeric changes, identical decisions')
