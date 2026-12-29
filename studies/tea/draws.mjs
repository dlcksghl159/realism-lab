/** What can be learned from practice? Count blind spots in a proposed shortcut. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { shuffle } from '../../web/tea/orders.mjs'
import catalog from '../../web/tea/catalog.json' with { type: 'json' }
import report from './tables.json' with { type: 'json' }
import { auditPreference } from '../../skills/realism-lab/scripts/variety.mjs'
import { checkStock } from '../../skills/realism-lab/scripts/stock.mjs'

// A unit costs two pips. Charge one to each option on a flexible ticket,
// even if one of them is already sold out. Spend from the fullest remainder.
function estimate(stock, queue, method = 'split') {
  const score = stock.map((v) => v * 2)
  for (const row of queue.slice(1)) {
    if (method === 'singles' && row.length > 1) continue
    for (const i of row) score[i] -= method === 'split' ? 2 / row.length : 2
  }
  const available = queue[0].filter((i) => stock[i])
  const high = Math.max(...available.map((i) => score[i]))
  return available.filter((i) => score[i] === high)
}
const after = (bins, k) => bins.map((n, i) => n - Number(i === k))

// Search all winning sequences separately, including distinct orders with the same ending.
function solve(stock, rows) {
  if (!rows.length) return [[]]
  return rows[0].flatMap((i) =>
    stock[i] ? solve(after(stock, i), rows.slice(1)).map((w) => [i, ...w]) : [],
  )
}
function prediction(options, choices, winning) {
  assert.ok(winning.size)
  return auditPreference(
    options.map((id) => ({
      id,
      score: Number(choices.includes(id)),
      wins: winning.has(id),
    })),
  ).verdict
}
function trace(stock, rows) {
  let prefix = []
  for (let i = 0; i < rows.length; i++) {
    const q = rows.slice(i),
      moves = estimate(stock, q)
    const chosen = moves[0]
    if (!moves.length) throw Error('Expected a prior detected mistake')
    if (!solve(after(stock, chosen), q.slice(1)).length) {
      return { at: i + 1, stock, queue: q, prefix, chosen, tie: moves.length > 1 }
    }
    stock = after(stock, chosen)
    prefix.push(chosen)
  }
  return null
}

const size = Object.keys(catalog).length
const mix = { seed: [0, 0, 0], uniformQueue: [0, 0, 0], practice: [0, 0, 0] }
const simple = () => ({ pass: 0, tie: 0, fail: 0 })
const totals = { singles: simple(), mentions: simple(), split: simple() }
const outcomes = { wins: 0, failures: 0, tied: 0, strict: 0, firstMistake: [0, 0, 0, 0, 0, 0] }
const distribution = []
const examples = {}
let solo = 0,
  paired = 0
for (const [key, seeds] of Object.entries(catalog)) {
  let signature
  for (const seed of seeds) {
    const { stock, queue } = shuffle(seed)
    const ways = solve(stock, queue)
    const actions = new Set(ways.map((w) => w[0]))
    assert.equal(actions.size, 1)
    const wrong = queue[0].find((i) => !actions.has(i))
    const short = checkStock(after(stock, wrong), queue.slice(1)).short
    assert.ok(short?.bins.length === 1 || short?.bins.length === 2)
    const results = {}
    for (const method of Object.keys(totals)) {
      const res = prediction(queue[0], estimate(stock, queue, method), actions)
      totals[method][res]++
      results[method] = res
      if (res === 'fail' && !examples[method]) examples[method] = { seed, queue, first: ways[0][0] }
    }
    const current = { solutions: ways.length, locked: short.bins.length, ...results }
    if (!signature) signature = current
    else assert.deepEqual(signature, current)
    const mistake = trace(stock, queue)
    if (!mistake) outcomes.wins++
    else {
      outcomes.failures++
      outcomes.firstMistake[mistake.at - 1]++
      const kind = mistake.tie ? 'tied' : 'strict'
      outcomes[kind]++
      if (!examples[kind]) examples[kind] = { seed, queue, ways, mistake }
    }
  }

  const { solutions, locked } = signature
  const weight = report.seedsPerFamily[key] / report.last
  mix.seed[solutions - 1] += weight
  mix.uniformQueue[solutions - 1] += seeds.length / report.queues
  mix.practice[solutions - 1] += 1 / size
  if (locked === 1) solo++
  else paired++
  distribution.push({
    key,
    example: seeds[0],
    queues: seeds.length,
    seeds: report.seedsPerFamily[key],
    ...signature,
  })
}
for (const d of Object.values(mix)) {
  assert.ok(Math.abs(1 - d.reduce((a, b) => a + b)) < 1e-10)
  d.forEach((x, i) => (d[i] = +x.toFixed(6)))
}
assert.equal(totals.split.pass, report.queues)
assert.equal(outcomes.wins + outcomes.failures, report.queues)

// Independent support check via all ordered strings. No random generation.
function sweep(stock) {
  const values = [[0], [1], [2], [0, 1], [0, 2], [1, 2]]
  const n = stock.reduce((s, x) => s + x),
    full = 6 ** n
  let forced = 0,
    eligible = 0,
    firstLoss = null
  const answers = simple()
  for (let i = 0; i < full; i++) {
    const q = i
      .toString(6)
      .padStart(n, '0')
      .split('')
      .map((x) => values[Number(x)])
    if (q[0].length !== 2) continue
    const wins = solve(stock, q)
    const choices = new Set(wins.map((w) => w[0]))
    if (choices.size !== 1) continue
    forced++
    const guess = estimate(stock, q)
    const r = prediction(q[0], guess, choices)
    answers[r]++
    if (r === 'fail' && !firstLoss) firstLoss = { queue: q, guess, wins }
    if (q.filter((row) => row.length === 2).length >= 4 && wins.length <= 4) eligible++
  }
  return { stock, full, forced, answers, eligible, firstLoss }
}
const evening = sweep([2, 2, 2]),
  extra = sweep([3, 2, 2])
assert.equal(evening.eligible, report.queues)
const summary = { mix, totals, outcomes, solo, paired, examples, evening, extra }
const out = { ...summary, distribution }
const path = new URL('draws.json', import.meta.url)
if (process.argv.includes('--save')) await writeFile(path, JSON.stringify(out, null, 2) + '\n')
else assert.deepEqual(out, JSON.parse(await readFile(path)))
console.log(JSON.stringify(summary, null, 0))
