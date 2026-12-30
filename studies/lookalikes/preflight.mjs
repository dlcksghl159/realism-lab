/** Exercise the judges before grading any answers. Full runs compare all three clean repeats. */
import assert from 'node:assert/strict'
import { launch, play } from './open.mjs'
import { families, dispatch } from './order.mjs'
import { here, manifest, outcomes, controls, gameFor, table, sha } from './common.mjs'

const args = process.argv.slice(2)
const write = args.includes('--write')
const requested = args.filter((a) => !a.startsWith('--'))
assert.equal(args.length, Number(write) + requested.length)
assert(requested.every((a) => families.includes(a) && a.length === 1))
assert(!requested.length || !write)
assert.equal(dispatch.length, 54)
const paths = [
  'plan.md',
  'build.md',
  'reading.md',
  'note.md',
  'dispatch.tsv',
  'order.mjs',
  'open.mjs',
  'common.mjs',
  'warm.mjs',
  'preflight.mjs',
  'setup.mjs',
  'evaluate.mjs',
  'collect.py',
  'challenges.mjs',
  'challenges.tsv',
  ...[...families].map((f) => 'first/' + f + '.mjs'),
  ...[...families].flatMap((f) =>
    ['index.html', 'game.js', 'request.md', 'notes.md', 'judge.mjs', 'variants.mjs', 'review.mjs'].map(
      (file) => f + '/' + file,
    ),
  ),
]
if (!requested.length && !write) manifest(paths, false)
const builds = [['family', 'build', 'sha256_lf']]
const rows = [['family', 'group', 'check', 'clean_1', 'clean_2', 'clean_3', ...controls.slice(1)]]
const browser = await launch()
console.log('Chromium', browser.version())
try {
  for (const f of requested.length ? requested : families) {
    const { html, scripts } = await gameFor(f)
    const { judge } = await import(here(f + '/judge.mjs'))
    const runs = []
    for (const key of ['clean', 'clean', ...controls]) {
      const js = scripts[key]
      const tests = outcomes(await play(judge, { html, js, browser }))
      const labels = tests.map((t) => t.slice(0, 2))
      if (runs.length)
        assert.deepEqual(
          labels,
          runs[0].map((t) => t.slice(0, 2)),
        )
      runs.push(tests)
      const fails = tests.filter((t) => !t[2])
      const wrong = fails.map((t) => t.slice(0, 2))
      if (key === 'clean' || key === 'alternative') assert.deepEqual(wrong, [], f + ' ' + key)
      else {
        assert(fails.length, f + ' ' + key + ' accepted')
        if (key.startsWith('fault')) {
          for (const g of ['symptom', 'transfer'])
            assert(
              fails.some((t) => t[0] === g),
              f + ' ' + key + ' no ' + g + ' failure',
            )
          assert(!fails.some((t) => t[0] === 'preserve'), f + ' ' + key + ' breaks preservation')
        }
      }
      if (runs.length >= 3) builds.push([f, key, sha(js)])
    }
    const column = (t) => t.filter((r) => r[2]).length
    console.log(f, runs[0].length, 'checks, passed', runs.map(column).join(' '))
    for (const [i, [group, label]] of runs[0].entries()) {
      rows.push([f, group, label, ...runs.map((r) => r[i][2])])
    }
  }
} finally {
  await browser.close()
}
if (!requested.length) {
  if (write) manifest(paths, true)
  table('builds.tsv', builds, write)
  table('preflight.tsv', rows, write)
}
