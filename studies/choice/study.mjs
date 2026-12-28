/** Recompute before writing. Running the command unflagged checks the published output. */
import { readFile, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { layouts, W, H } from './layouts.mjs'
import { evaluate, rules } from './probes.mjs'
const transfer = process.argv.includes('--transfer')
const batch = transfer ? (await import('./transfer.mjs')).transfer() : layouts()
const records = {}
for (const [name, list] of Object.entries(batch)) {
  const stats = (records[name] = evaluate(list))
  const { right, wrong, miss, blank, trigger, blocked } = stats.counts.direct
  console.log(
    name,
    'intent',
    right + wrong + miss,
    'blank',
    blank,
    'blocked',
    blocked,
    'skips',
    stats.skipped,
  )
  for (const rule of rules) {
    const c = stats.counts[rule]
    assert.equal(c.leaks, 0)
    if (!rule.startsWith('first-')) assert.equal(c.overridden, 0)
    if (!/^(first|guard)-/.test(rule)) assert.equal(c.unstable, 0, name + ' ' + rule)
  }
}
const file = new URL(transfer ? 'transfer.json' : 'pilot.json', import.meta.url)
const data = { width: W, height: H, records }
if (process.argv.includes('--write')) await writeFile(file, JSON.stringify(data) + '\n')
else assert.deepEqual(JSON.parse(await readFile(file)), data)
console.log('rule correct wrong miss trigger changed unstable')
for (const rule of rules) {
  const rows = Object.values(records).map((s) => s.counts[rule])
  console.log(
    rule,
    ...['right', 'wrong', 'miss', 'trigger', 'overridden', 'unstable'].map((k) =>
      rows.reduce((s, r) => s + r[k], 0),
    ),
  )
}
