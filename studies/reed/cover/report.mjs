/** Summarize complete matched sets. Partial language runs must not silently replace the results. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { languages } from '../../../web/prompts/guide.mjs'

const dir = new URL('../../../.local/reed/cover/', import.meta.url)
const tags = Object.keys(languages)
const rows = [
  [
    'engine',
    'grid',
    'layout',
    'language',
    'cases',
    'warnings',
    'cropped',
    'near_or_touching',
    'touching_or_overlap',
    'minimum_gap_px',
    'detail',
    'element',
    'width_at_min',
    'text_percent_at_min',
  ],
]
const totals = []
const ids = new Map()
for (const engine of ['chromium', 'firefox', 'webkit']) {
  for (const grid of ['main', 'extra']) {
    const id = engine + '-' + grid
    const sets = []
    for (const style of ['before', 'first', 'after']) {
      const key = engine + '-' + style + (grid === 'main' ? '' : '-extra')
      const { summary, cases } = JSON.parse(await readFile(new URL(key + '.json', dir), 'utf8'))
      assert.equal(summary.set, key)
      assert.deepEqual(summary.tags, tags)
      assert.equal(summary.margin, 4)
      assert.equal(cases.length, grid === 'main' ? 594 : 3915)
      const identifiers = cases.map((r) => r.slice(0, 3).join('/'))
      assert.equal(new Set(identifiers).size, cases.length)
      if (!ids.has(grid)) ids.set(grid, identifiers)
      assert.deepEqual(identifiers, ids.get(grid))
      const stats = []
      for (const tag of tags) {
        const subset = cases.filter((r) => r[0] === tag)
        assert.equal(subset.length, cases.length / tags.length)
        const count = (fn) => subset.filter(fn).length
        const issues = subset.filter((r) => r[3].length || r[4].length)
        const crops = count((r) => r[3].length)
        const near = count((r) => r[4].length)
        const touches = count((r) => r[4].some((m) => m.gap <= 0))
        const lowest = subset.filter((r) => r[5]).sort((a, b) => a[5].gap - b[5].gap)[0]
        const { target, overlay, gap } = lowest[5]
        const fields = [issues.length, crops, near, touches]
        rows.push([
          engine,
          grid,
          style,
          tag,
          subset.length,
          ...fields,
          gap.toFixed(3),
          target,
          overlay,
          lowest[1],
          lowest[2],
        ])
        stats.push(fields)
      }
      const totalsForSet = ['bad', 'clipped', 'blocked', 'overlap'].map((name, i) => {
        const count = stats.reduce((sum, r) => sum + r[i], 0)
        assert.equal(summary[name], count)
        return count
      })
      sets.push(totalsForSet[0])
      if (style === 'after') assert.equal(summary.bad, 0, id)
    }
    totals.push([id, ...sets])
  }
}
assert.equal(new Set([...ids.get('main'), ...ids.get('extra')]).size, 4509)
const output =
  rows
    .map((row) =>
      row
        .map((field) => {
          assert(!/[,\r\n"]/.test(field))
          return field
        })
        .join(','),
    )
    .join('\n') + '\n'
const target = new URL('checks.csv', import.meta.url)
if (process.argv.includes('--check'))
  assert.equal(output, (await readFile(target, 'utf8')).replaceAll('\r\n', '\n'))
else await writeFile(target, output)
console.table(
  totals.map(([grid, initial, intermediate, final]) => ({ grid, initial, intermediate, final })),
)
