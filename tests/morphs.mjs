import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { morphs, rebase } from '../skills/realism-lab/scripts/morphs.mjs'
import { evaluate, raw, compressed, knots } from '../studies/tea/blend-shapes.mjs'

const { deepEqual: eq, ok, throws } = assert
const decode = (m, k) =>
  Array.from(m.base, (v, i) => m.targets.reduce((a, row, j) => a + m.weights[k][j] * row[i], v))
function check(rows, m, eps = 1e-5) {
  eq(m.weights.length, rows.length)
  for (const [k, row] of rows.entries()) {
    const p = decode(m, k)
    ok(m.weights[k].every((w) => w >= 0 && w <= 1))
    ok(p.every((x, i) => Math.abs(x - row[i]) <= eps))
  }
}
for (const invalid of [
  [],
  [[]],
  [[1]],
  [[1, 2, NaN]],
  [
    [1, 0, 1],
    [1, 2, 3, 4, 5, 6],
  ],
  [[1, 1, 1e100]],
])
  throws(() => morphs(invalid), RangeError)
for (const n of [0, -1, 0.5, NaN]) throws(() => morphs([[1, 2, 3]], n), RangeError)
const constant = [
  [3, 2, 1],
  [3, 2, 1],
]
const k = morphs(constant)
eq(k.targets.length, 0)
eq([...k.base], constant[0])
check(constant, k)
throws(() => rebase(k, 3), RangeError)
check(constant, rebase(k, 1))
const tracks = Array.from({ length: 120 }, (_, i) => {
  const x = Math.cos(i * 0.139),
    y = Math.sin(i * 0.1)
  return [x + 0.3, y + 0.5, 5 * x + y, 2 * x - 8 * y, x + y + 0.179, 1]
})
const fit = morphs(tracks, 4)
eq(fit.targets.length, 2)
check(tracks, fit)
for (let i = 0; i < 120; i++) check(tracks, rebase(fit, i))
check(tracks, fit)
eq(morphs(tracks, 1).targets.length, 1)
eq(raw.targets.length, 8)
eq(raw.weights.length, 245)
ok(knots.every((v, i) => !i || v > knots[i - 1]))
for (const [i] of raw.weights.entries()) {
  const before = decode(raw, i),
    after = decode(compressed, i)
  ok(before.every((x, j) => Math.abs(x - after[j]) < 0.00005))
}
const data = evaluate()
eq(data, JSON.parse(await readFile(new URL('../studies/tea/morphs.json', import.meta.url))))
ok(
  data.packed.rms < data.selected.rms &&
    data.selected.rms < data.adaptive.rms &&
    data.adaptive.rms < data.uniform.rms,
)
const port = JSON.parse(await readFile(new URL('../studies/tea/engines.json', import.meta.url)))
const model = JSON.parse(await readFile(new URL('../studies/tea/service.json', import.meta.url)))
eq(port.sha256, model.sha256)
eq(port.normals.after.inward, 0)
eq(port.normals.after.tested, 17856)
ok(port.normals.before.inward > 0 && port.normals.positionChange < 0.001)
ok(port.godot.jetMax < 0.6 && port.blender.jetMax < 0.6)
console.log(
  'Packed stream',
  data.validation,
  'fresh times',
  data.packed.rms,
  'mm RMS excluding the overlap rings. Native import report matches the kit ID.',
)
