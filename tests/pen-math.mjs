import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { oval, tau } from '../web/pen/model.mjs'
import { angleAt, fit } from '../web/pen/plate.mjs'
import { detail } from '../web/pen/inset.mjs'

const close = (x, y, eps = 1e-8) => assert.ok(Math.abs(x - y) < eps, [x, y].join(' vs '))
const records = async (file) => {
  const [head, ...lines] = (
    await readFile(new URL('../studies/pen-turns/' + file + '.tsv', import.meta.url), 'utf8')
  )
    .trim()
    .split(/\r?\n/)
  const columns = head.split('\t')
  return lines.map((line) => Object.fromEntries(line.split('\t').map((v, i) => [columns[i], v])))
}
const views = { flat: oval(0), ortho: oval(60, true), near: oval(-60), far: oval(60), tilt: oval(-43) }
const ink = await records('ink')
let checked = 0
for (const r of ink) {
  if (!views[r.view] || !['panel', 'screen'].includes(r.rule) || +r.phase) continue
  const row = views[r.view].run(+(r.rule === 'screen'), true, !!+r.skip, +r.hz)
  close(row.peak, +r.proof_px, 1e-7)
  assert.equal(row.ink.length - 1, +r.guard_edges)
  checked++
}
assert(checked >= 48)
let cues = 0
for (const r of await records('clock')) {
  if (r.shape !== 'oval' || !['panel', 'screen'].includes(r.rule)) continue
  const index = +(r.rule === 'screen')
  close(views[r.view].cue[index] * 1000, +r.cue_ms, 1e-7)
  cues++
}
assert.equal(cues, 8)
const gap = ([x, y], [x1, y1], [x2, y2]) => {
  const u = x2 - x1,
    v = y2 - y1
  const t = Math.min(1, Math.max(0, ((x - x1) * u + (y - y1) * v) / (u * u + v * v)))
  return Math.hypot(x - x1 - t * u, y - y1 - t * v)
}
let visible = 0,
  drew = 0
for (const yaw of Array.from({ length: 121 }, (_, i) => i - 60)) {
  for (const parallel of [false, true]) {
    const o = oval(yaw, parallel)
    if (parallel) assert.equal(o.cue[0], o.cue[1])
    else close(o.cue[1] + oval(-yaw).cue[1], 0.5)
    for (const [w, h] of [
      [580, 365],
      [285, 212],
      [900, 280],
      [497, 509],
    ]) {
      const { tx, ty, zoom: z } = fit(o, w, h)
      for (let i = 0; i < 350; i++) {
        const phi = (tau * (i + 0.37)) / 350
        const {
          end: [x, y],
        } = angleAt(o, phi)
        assert(Math.min(x * z + tx, w - x * z - tx, y * z + ty, h - y * z - ty) > 12 * z)
        visible++
      }
    }
    for (let i = 0; i <= 512; i++) {
      const q = (tau * i) / 512,
        p = o.image(q)
      close(o.board(p), q)
      const [x, y] = o.point(p),
        [u, v] = o.project(0.6 * Math.cos(q), 0.17 * Math.sin(q))
      close(x, u)
      close(y, v)
    }
    const zoom = detail(o)
    for (const i of [0, 1]) {
      const [x, y] = o.point(o.phase(o.cue[i], i))
      close(x, 0)
      close(y, -81.6)
      const trial = o.run(i)
      assert.equal(trial.samples.length, 25)
      for (let j = 1; j < trial.ink.length; j++) {
        const a = trial.ink[j - 1],
          b = trial.ink[j],
          p = o.point(a),
          q = o.point(b)
        for (let k = 1; k < 20; k++) {
          assert(gap(o.point(a + (k * (b - a)) / 20), p, q) <= 0.5)
          drew++
        }
      }
    }
    for (const [i, { gap: error, xy }] of zoom.examples.entries()) {
      assert(error > 0 && (!i || error <= 0.5))
      assert(xy.every(([x, y]) => x > 5 && x < 475 && y > 5 && y < 189))
      const omit = o.run(0, !!i, true)
      const seq = omit.ink.slice(omit.tips[11], omit.tips[12] + 1).map(o.point)
      assert.equal(seq.length, xy.length)
      let largest = 0
      for (let j = 0; j <= 512; j++) {
        const p = o.point(o.image(((11 + (2 * j) / 512) * tau) / 24))
        largest = Math.max(largest, Math.min(...seq.slice(1).map((v, k) => gap(p, seq[k], v))))
      }
      close(largest, error, 0.00025)
    }
  }
}
assert.throws(() => oval(61))
assert.throws(() => oval().split(0.5, 0.2))
assert.throws(() => oval().run(0, true, false, -1))
console.log({ checked, cues, visible, drew })
