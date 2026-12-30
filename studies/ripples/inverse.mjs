// Run the same JavaScript solver and experiment in a server runtime or browser.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { inverseReport } from './conditions.mjs'

const browser = process.argv.includes('--browser')
const file = new URL('inverse.tsv', import.meta.url)
async function compare() {
  if (!browser) return inverseReport()
  const { openBrowser, engine } = await import('../../tests/engines.mjs')
  const { build } = await import('esbuild')
  const bundle = await build({
    entryPoints: ['studies/ripples/conditions.mjs'],
    format: 'iife',
    globalName: 'Experiment',
    bundle: true,
    write: false,
  })
  const b = await openBrowser()
  try {
    const p = await b.newPage()
    await p.addScriptTag({ content: bundle.outputFiles[0].text })
    console.log(engine, b.version())
    return await p.evaluate(() => window.Experiment.inverseReport())
  } finally {
    await b.close()
  }
}
const { out, total } = await compare()
if (process.argv.includes('--write')) {
  assert(!browser, 'Keep the published table in the reference runtime')
  writeFileSync(file, out)
}
const ref = readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
if (process.argv.includes('--exact')) assert.equal(ref, out)
const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((s) => s.split('\t'))
const [header, ...expected] = rows(ref),
  [fields, ...actual] = rows(out)
assert.deepEqual(header, fields)
assert.equal(actual.length, 79)
assert.equal(actual.length, expected.length)
assert.equal(total, 525376)
let differences = 0,
  local = 0,
  shifted = 0,
  maxCost = 0
for (const [index, row] of actual.entries()) {
  const known = expected[index]
  assert.deepEqual(row.slice(0, 6), known.slice(0, 6))
  if (row.join() !== known.join()) {
    differences++
    if (process.argv.includes('--diff')) console.log(known.join(' '), '->', row.slice(6).join(' '))
  }
  const D = Number(row[3])
  const [n, fail, bad, lost, peak, mean, worst] = row.slice(5).map(Number)
  assert(n > 0 && fail >= 0 && bad >= 0 && peak >= 0 && lost >= 0 && mean >= 1 && worst >= mean)
  // Transcendental functions can round differently across engines.
  // Recheck the decision and guard against drift on local coordinates.
  if (!D) {
    if (row[4] === 'shorter') {
      assert.equal(fail + bad + lost, 0)
      assert(peak <= 0.101)
      maxCost = Math.max(maxCost, worst)
    }
    for (let c = 6; c <= 8; c++) assert(Math.abs(row[c] - known[c]) <= 2, row.join())
    assert(Math.abs(mean - known[10]) < 0.03)
    assert(Math.abs(peak - known[9]) < 0.01)
    local += fail
  } else if (row[4] === 'shorter') shifted += fail
}
console.log(actual.length, 'conditions,', total, 'queries', { differences, local, shifted, maxCost })
