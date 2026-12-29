import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { holes, dropLayer } from '../skills/realism-lab/scripts/layers.mjs'
import { kingfisher } from '../web/reed/actor.mjs'

// Independent union of connected components. Include a virtual outside node.
function graph(ids, w, diagonal) {
  const n = ids.length,
    h = n / w,
    root = Array.from({ length: n + 1 }, (_, i) => i)
  function find(i) {
    while (root[i] !== i) i = root[i]
    return i
  }
  for (let i = 0; i < n; i++) {
    if (ids[i]) continue
    const u = i % w,
      v = Math.floor(i / w)
    if (u === 0 || v === 0 || u === w - 1 || v === h - 1) root[find(i)] = find(n)
    for (let j = 0; j < i; j++) {
      const du = Math.abs(u - (j % w)),
        dv = Math.abs(v - Math.floor(j / w))
      if (!ids[j] && (diagonal ? Math.max(du, dv) : du + dv) === 1) root[find(i)] = find(j)
    }
  }
  const groups = new Map()
  const ext = Uint8Array.from(ids, (k, i) => {
    if (k) return 0
    const r = find(i)
    if (r === find(n)) return 1
    groups.set(r, (groups.get(r) || 0) + 1)
    return 2
  })
  return {
    ext,
    holes: [...groups.values()].reduce((a, b) => a + b, 0),
    count: groups.size,
    largest: Math.max(0, ...groups.values()),
  }
}
let checked = 0
for (const [w, h] of [
  [1, 1],
  [1, 5],
  [5, 1],
  [3, 3],
  [4, 3],
  [3, 4],
  [4, 4],
])
  for (let bits = 0; bits < 2 ** (w * h); bits++) {
    const grid = Array.from({ length: w * h }, (_, i) => (bits >> i) & 1)
    for (const diagonal of [false, true]) {
      assert.deepEqual(holes(grid, w, diagonal), graph(grid, w, diagonal))
      checked++
    }
  }
const sample = (rows) => Array.from(rows.join(''), Number)
const shell = sample(['00000', '01110', '01010', '03110', '00000'])
const removed = shell.map((v) => (v === 3 ? 0 : v))
assert.equal(dropLayer(shell, removed, 5, 3).inner, 0)
assert.equal(dropLayer(shell, removed, 5, 3).opened, 0)
assert.equal(dropLayer(shell, removed, 5, 3, true).opened, 1)
const lid = sample(['00000', '01110', '01010', '01310', '00000'])
const gap = lid.map((v) => (v === 3 ? 0 : v))
const open = dropLayer(lid, gap, 5, 3)
assert.equal(open.opened, 1)
assert.equal(open.visible, 1)
assert.equal(open.outer, 1)
assert(!open.clipped)
assert.equal(open.elsewhere, 0)
const filled = sample(['0000000', '0122200', '0232300', '0332200', '0000000'])
const after = sample(['0000000', '0122200', '0202100', '0212200', '0000000'])
const seen = dropLayer(filled, after, 7, 3)
assert.equal(seen.inner, 1)
assert.equal(seen.visible, 4)
assert.deepEqual(
  seen.revealed,
  new Map([
    [1, 2],
    [2, 1],
  ]),
)
after[0] = 1
const changed = dropLayer(filled, after, 7, 3)
assert.equal(changed.elsewhere, 1)
assert(changed.clipped)
for (const bad of [
  () => dropLayer(shell, shell, 5, 3),
  () => dropLayer(shell, [], 5, 3),
  () => dropLayer(shell, removed, 5, 0),
  () => holes([], 1),
  () => holes([1, 0], 0),
  () => holes([1, 0], 0.5),
  () => holes([1, 0, 1], 2),
  () => holes([1, NaN], 2),
  () => holes([-2, 0], 2),
])
  assert.throws(bad)

const old = kingfisher(undefined, 1, true),
  current = kingfisher()
for (const t of [0.1, 7.66, 9.48, 9.741, 9.89, 10.2]) {
  old.step(t)
  current.step(t)
  for (const side of ['left', 'right']) {
    const ref = old.pose[side].geometry,
      g = current.pose[side].geometry
    for (const [key, a] of Object.entries(g.attributes)) {
      const b = ref.attributes[key]
      assert.deepEqual(b.array.subarray(615 * b.itemSize), a.array)
    }
    assert.deepEqual(
      ref.index.array.slice(40 * 14 * 6).map((k) => k - 615),
      g.index.array,
    )
  }
}
const file = (name) => {
  const [heads, ...lines] = readFileSync(
    new URL('../studies/reed/' + name + '.csv', import.meta.url),
    'utf8',
  )
    .trim()
    .split(/\r?\n/)
  const fields = heads.split(',')
  return lines.map((row) => Object.fromEntries(row.split(',').map((n, i) => [fields[i], Number(n)])))
}
for (const [name, outer, inner] of [
  ['shape', 9367, 75],
  ['middle', 8385, 74],
  ['large', 37445, 300],
  ['thin', 33703, 319],
]) {
  const data = file(name)
  const rows = (v) => data.filter((r) => r.spread && r.value === v)
  const total = (v, k) => rows(v).reduce((a, r) => a + r[k], 0)
  assert.equal(rows(0).length, 174)
  assert.equal(total(0, 'outer'), outer)
  assert.equal(total(0, 'inner'), inner)
  assert.equal(total(-1, 'lost'), outer + inner)
  for (const r of data) assert.equal(r.supported + r.outer + r.inner, r.sheet)
}
for (const name of ['taper', 'intermediate', 'reduced']) {
  const rows = file(name)
  const sum = (v, k) => rows.reduce((a, r) => a + (r.spread && r.value === v ? r[k] : 0), 0)
  assert(sum(40, 'body') * 2 <= sum(0, 'body'))
  assert(sum(40, 'cover') >= 0.95 * sum(0, 'cover'))
  for (const r of rows) assert.equal(r.lost + r.gained, 0)
}
console.log(
  checked,
  'grid and neighborhood combinations, non-wing changes, archived sweeps, production mesh equivalence in six poses',
)
