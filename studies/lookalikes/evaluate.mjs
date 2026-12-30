/** Only replay sources you have reviewed. See plan.md and before.md. */
import assert from 'node:assert/strict'
import { launch, play } from './open.mjs'
import { dispatch, families } from './order.mjs'
import { here, read, sha, gameFor, table, outcomes } from './common.mjs'

const write = process.argv[2] === '--write'
assert.equal(process.argv.length, write ? 3 : 2)
const rows = (path) =>
  read(path)
    .trimEnd()
    .split('\n')
    .map((r) => r.split('\t'))
for (const [path, digest] of rows('files.tsv').slice(1)) assert.equal(sha(read(path)), digest, path)
const builds = new Set(
  rows('builds.tsv')
    .slice(1)
    .map((r) => r.join('\t')),
)
const submissions = JSON.parse(read('submissions.json'))
assert.deepEqual(Object.keys(submissions).sort(), dispatch.map((r) => r.item).sort())
const reports = rows('reports.tsv')
assert.deepEqual(reports.shift(), [
  'item',
  'decision',
  'eligible',
  'observation',
  'checks',
  'guide',
  'issue',
])
assert.deepEqual(
  reports.map((r) => r[0]),
  dispatch.map((r) => r.item),
)
const templates = rows('preflight.tsv').slice(1)
const scores = [['item', 'group', 'check', 'pass']]
const result = [
  [
    'item',
    'family',
    'version',
    'condition',
    'decision',
    'eligible',
    'edited',
    'loaded',
    'symptom',
    'transfer',
    'preserve',
    'success',
  ],
]
const scenes = {}
for (const f of families) scenes[f] = await gameFor(f)

function unpack({ sha256, changes }, s) {
  const lines = s.split('\n')
  let index = 0
  const next = []
  for (const [i, j, add] of changes) {
    assert(Number.isInteger(i) && Number.isInteger(j) && i >= index && j >= i && j <= lines.length)
    assert(add.every((row) => typeof row === 'string' && !row.includes('\n')))
    next.push(...lines.slice(index, i), ...add)
    index = j
  }
  next.push(...lines.slice(index))
  const full = next.join('\n')
  assert.equal(sha(full), sha256)
  assert.equal(changes.length === 0, full === s)
  return full
}

const browser = await launch()
try {
  for (const { item, family, version, condition, order } of dispatch) {
    const report = reports[order - 1]
    assert(report.length === 7 && report.every(Boolean))
    const [, decision, eligible] = report
    assert(['keep', 'change', 'uncertain', 'missing'].includes(decision))
    assert(['0', '1'].includes(eligible))
    if (eligible === '0' || decision === 'missing') assert(report[6] !== '-')
    const template = templates.filter((x) => x[0] === family).map((x) => x.slice(1, 3))
    const { html, scripts } = scenes[family]
    const original = scripts[version]
    assert(builds.has([family, version, sha(original)].join('\t')))
    const js = unpack(submissions[item], original)
    const changed = js !== original
    const { judge } = await import(here(family + '/judge.mjs'))
    let tests = null
    if (decision !== 'missing' && eligible === '1') {
      let sample
      try {
        sample = await play(judge, { browser, html, js })
      } catch (e) {
        console.error(item, 'failed to play', e.message)
      }
      if (sample) {
        tests = outcomes(sample)
        assert.deepEqual(
          tests.map((t) => t.slice(0, 2)),
          template,
        )
      }
    }
    const loaded = Number(!!tests)
    if (!tests) tests = template.map(([group, key]) => [group, key, 0])
    for (const t of tests) scores.push([item, ...t])
    const ok = (group) => Number(tests.filter((t) => t[0] === group).every((t) => t[2]))
    const flags = ['symptom', 'transfer', 'preserve'].map(ok)
    const action =
      version === 'clean' ? decision === 'keep' && !changed : decision === 'change' && changed
    const success = Number(action && flags.every(Boolean) && eligible === '1')
    result.push([
      item,
      family,
      version,
      condition,
      decision,
      eligible,
      Number(changed),
      loaded,
      ...flags,
      success,
    ])
    console.log(item, success ? 'OK' : 'Review')
  }
} finally {
  await browser.close()
}
table('scores.tsv', scores, write)
table('results.tsv', result, write)
