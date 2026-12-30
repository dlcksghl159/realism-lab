/** Re-run reviewer examples on the first judges and on the judges used for dispatch.
 * The first judges can throw or race the browser. Keep the original row on replay.
 */
import assert from 'node:assert/strict'
import { families } from './order.mjs'
import { play, launch } from './open.mjs'
import { controls, gameFor, here, read, sha, table, outcomes } from './common.mjs'

const args = process.argv.slice(2)
const write = args.includes('--write')
const selected = args.filter((s) => /^[A-F]$/.test(s))
assert.equal(selected.length + Number(write), args.length)
assert(!selected.length || !write)
const rows = [
  [
    'family',
    'build',
    'sha256_lf',
    'expected',
    'first',
    'revision',
    'first_failures',
    'revision_failures',
  ],
]
const browser = await launch()
console.log('Chromium', browser.version())
let errors = 0
try {
  for (const family of selected.length ? selected : families) {
    const { html, scripts } = await gameFor(family)
    const { challenges } = await import(here(family + '/review.mjs'))
    const first = await import(here('first/' + family + '.mjs'))
    const revision = await import(here(family + '/judge.mjs'))
    const items = controls.map((name) => ({
      name,
      pass: ['clean', 'alternative'].includes(name),
      js: scripts[name],
    }))
    items.push(...challenges(scripts.clean))
    assert.equal(new Set(items.map((r) => r.name)).size, items.length)
    let old = 0,
      updated = 0
    for (const { name, pass, js } of items) {
      assert(/^[a-zA-Z][a-zA-Z0-9]+$/.test(name))
      assert.equal(typeof pass, 'boolean')
      assert.equal(typeof js, 'string')
      const expect = pass ? 'accept' : 'reject'
      const test = async (lib) => {
        let sample
        try {
          sample = await play(lib.judge, { browser, html, js })
        } catch (e) {
          console.log(
            family,
            name,
            lib === first ? 'first' : 'revision',
            e.name,
            e.message.slice(0, 94),
          )
          return ['error', '-']
        }
        const failed = outcomes(sample)
          .filter((t) => !t[2])
          .map((t) => t[1])
        return failed.length ? ['reject', failed.join(',')] : ['accept', '-']
      }
      const [a, x] = await test(first)
      const [b, y] = await test(revision)
      old += +(a === expect)
      updated += +(b === expect)
      if (b !== expect) {
        errors++
        console.log('Unexpected', family, name, b, y)
      }
      rows.push([family, name, sha(js), expect, a, b, x, y])
    }
    console.log(family, 'expected results', old, '→', updated, 'of', items.length)
  }
} finally {
  await browser.close()
}
if (!selected.length) {
  if (write) table('challenges.tsv', rows, true)
  else {
    const prior = read('challenges.tsv')
      .trimEnd()
      .split('\n')
      .map((r) => r.split('\t'))
    assert.equal(rows.length, prior.length)
    const diff = [0, 0]
    for (let i = 1; i < rows.length; i++) {
      assert.deepEqual(rows[i].slice(0, 4), prior[i].slice(0, 4))
      if (rows[i][4] !== prior[i][4]) diff[0]++
      if (rows[i][5] !== prior[i][5]) diff[1]++
    }
    console.log('Changes from recorded decisions, initial and revised', ...diff)
  }
}
assert.equal(errors, 0, 'Recheck unexpected revised judgments')
