/** Repeat the extra observations after the pilot. No writes without --write. */
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const url = (name) => new URL('../' + name, import.meta.url)
const items = readFileSync(url('dispatch.tsv'), 'utf8').trim().split(/\r?\n/).slice(1)
const observations = []
const report = [['case', 'check', 'source', 'pass']]
for (const group of ['A', 'B', 'C']) {
  const { challenge } = await import('./' + group + '.mjs')
  for (let task = 1; task <= 3; task++) {
    const id = group + task
    const sources = [
      ['starter', 'cases/' + id + '/game.mjs'],
      ['reference', 'cases/' + id + '/reference.mjs'],
      ...items
        .map((row) => row.split('\t'))
        .filter((r) => r[3] === id)
        .map(([, key]) => [key, 'answers/' + key + '.mjs']),
    ]
    assert.equal(sources.length, 6)
    let keys
    for (const [source, path] of sources) {
      const game = await import(url(path))
      const outcome = challenge(id, game)
      assert.deepEqual(challenge(id, game), outcome)
      keys ??= Object.keys(outcome)
      assert.deepEqual(Object.keys(outcome), keys)
      assert.equal(keys.length, 2)
      for (const k of keys) {
        const passed = outcome[k]
        assert.equal(typeof passed, 'boolean')
        report.push([id, k, source, Number(passed)])
        if (source === 'starter') assert(!passed)
        else if (!passed) observations.push(id + ' · ' + source + ' · ' + k)
      }
    }
  }
}
assert.equal(report.length - 1, 108)
const result = report.map((row) => row.join('\t')).join('\n') + '\n'
if (process.argv.includes('--write')) writeFileSync(url('extra/replay.tsv'), result, { flag: 'wx' })
assert.equal(readFileSync(url('extra/replay.tsv'), 'utf8').replace(/\r\n/g, '\n'), result)
console.log(
  '18 additional checks on 9 starters, 9 references and 36 solutions. Misses beyond starters',
  observations.length,
)
for (const line of observations) console.log(line)
