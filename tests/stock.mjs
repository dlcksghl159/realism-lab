import { checkStock } from '../skills/realism-lab/scripts/stock.mjs'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

function fits(stock, requests, i = 0) {
  if (i === requests.length) return true
  for (const k of requests[i]) {
    if (stock[k] === 0) continue
    stock[k]--
    const ok = fits(stock, requests, i + 1)
    stock[k]++
    if (ok) return true
  }
  return false
}

let tested = 0,
  valid = 0,
  cuts = 0,
  shared = 0,
  first = null
const sample = []
const choices = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]]
function* groups(remaining, start = 0, head = []) {
  yield head
  if (remaining === 0) return
  for (let i = start; i < choices.length; i++) yield* groups(remaining - 1, i, head.concat([choices[i]]))
}
function check(stock, requests) {
  const trial = checkStock(stock, requests)
  const { possible, limits, spare, short } = trial
  assert.equal(possible, fits(stock, requests))
  assert.equal(short === null, possible)
  assert.equal(spare === null, !possible)
  for (const row of short ? [short, ...limits] : limits) {
    assert.equal(row.need, requests.filter((r) => r.every((i) => row.bins.includes(i))).length)
    assert.equal(
      row.supply,
      row.bins.reduce((s, i) => s + stock[i], 0),
    )
    assert.equal(row.slack, row.supply - row.need)
  }
  if (short) assert(short.slack < 0)
  let mixed = false
  for (let i = 0; i < stock.length; i++) {
    assert(limits[i].bins.includes(i))
    for (let take = 0; take <= stock[i]; take++) {
      const spent = stock.slice()
      spent[i] -= take
      assert.equal(fits(spent, requests), possible && take <= spare[i])
      cuts++
    }
    if (possible && stock[i] > 0 && spare[i] === 0 && limits[i].bins.length > 1) {
      mixed = true
      const loss = { stock, requests, bin: i, limit: limits[i] }
      if (!first || requests.length < first.requests.length) first = loss
    }
  }
  if (tested % 43 === 0) sample.push([stock, requests])
  if (mixed) shared++
  if (possible) valid++
  tested++
}
for (const requests of groups(5))
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) check([a, b, c], requests)
assert.equal(tested, 50688)
console.log({ tested, valid, cuts, shared })
console.log('Shortest group witness', JSON.stringify(first))
const one = checkStock([1, 1], [[0, 1]])
assert.deepEqual(one.spare, [1, 1])
assert(!checkStock([0, 0], [[0, 1]]).possible)
assert.deepEqual(
  checkStock(
    [1, 1, 1],
    [
      [0, 1],
      [0, 2],
      [1, 2],
    ],
  ).spare,
  [0, 0, 0],
)
const full = Array.from({ length: 12 }, (_, i) => i)
sample.push([Array(12).fill(1), Array(12).fill(full)], [[0], []], [[0, 2], [[0]]])
assert.deepEqual(checkStock(...sample.at(-3)).spare, Array(12).fill(0))
assert.equal(checkStock([Number.MAX_SAFE_INTEGER], []).spare[0], Number.MAX_SAFE_INTEGER)
for (const [stock, requests] of [
  [[], []],
  [[1], [[]]],
  [[1], [[1]]],
  [[1], [[0, 0]]],
  [[1.5], []],
  [[0], [[false]]],
  [[-1], []],
  [[Number.MAX_SAFE_INTEGER, 1], []],
  [[1], [[-1]]],
  [[3], [0]],
  [Array(13).fill(1), []],
  [[NaN], []],
  [[Infinity], []],
  [Array(2), []],
  [[1], [Array(1)]],
])
  assert.throws(() => checkStock(stock, requests), TypeError)

if (process.argv[2]) {
  const root = mkdtempSync(join(tmpdir(), 'tea-'))
  try {
    copyFileSync(
      new URL('../skills/realism-lab/scripts/stock.gd', import.meta.url),
      join(root, 'stock.gd'),
    )
    copyFileSync(new URL('stock.gd', import.meta.url), join(root, 'test.gd'))
    writeFileSync(join(root, 'project.godot'), 'config_version=5\n')
    writeFileSync(join(root, 'cases.jsonl'), sample.map((r) => JSON.stringify(r)).join('\n') + '\n')
    const run = spawnSync(
      process.argv[2],
      ['--headless', '--path', resolve(root), '--script', 'res://test.gd'],
      { encoding: 'utf8', timeout: 60000 },
    )
    if (run.stderr) console.error(run.stderr)
    assert.equal(run.status, 0)
    assert(run.stdout.includes('STOCK ' + sample.length), run.stdout)
    assert(!run.stderr.includes('ERROR'))
    const actual = readFileSync(join(root, 'report.jsonl'), 'utf8')
      .trim()
      .split('\n')
      .map((s) => JSON.parse(s))
    assert.equal(actual.length, sample.length)
    for (let i = 0; i < sample.length; i++) assert.deepEqual(actual[i], checkStock(...sample[i]))
    console.log(actual.length, 'complete Godot reports equal')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}
