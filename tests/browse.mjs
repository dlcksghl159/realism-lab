/** Match literal context across headings and read adjacent tests while offline. */
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { at, browse, sections, select } from '../skills/realism-lab/scripts/browse.mjs'

const base = new URL('../skills/realism-lab/', import.meta.url)
const block = sections(
  'demo',
  '\uFEFFintro\r\n# Path\r\n## First\r\n확인  UＶ\r\n~~~~js\r\n# no\r\n~~~\r\n## no\r\n~~~~\r\n````\r\n## no\r\n```\r\n# no\r\n````\r\n### Leaf\r\nA  bright\r\nspot\r\n## Last\r\n##lost',
)
assert.deepEqual(
  block.map((r) => [r.first, r.last]),
  [
    [1, 1],
    [2, 2],
    [3, 14],
    [15, 17],
    [18, 19],
  ],
)
assert.deepEqual(block[3].headings, ['Path', 'First', 'Leaf'])
assert.deepEqual(block[4].headings, ['Path', 'Last'])
assert.deepEqual(select(block, ['확인'.normalize('NFD'), 'uV']), [block[2]])
assert.deepEqual(select(block, ['bright spot']), [block[3]])
assert.deepEqual(select(block, ['first', 'last']), [])
assert.deepEqual(select(block, ['[', '.*$']), [])
assert.deepEqual(sections('demo', ''), [])
assert.equal(sections('demo', 'abc')[0].text, 'abc')
assert.deepEqual(at(block, 14, 1), block.slice(1, 4))
assert.deepEqual(at(block, 1, 1), block.slice(0, 2))
assert.deepEqual(at(block, 19), block.slice(-1))
for (const x of [-1, 0, 20, 0.5, Infinity, NaN]) assert.throws(() => at(block, x))
assert.throws(() => at(block, 1, 4))
assert.throws(() => sections('../test', '## No'))
assert.throws(() => select(block, [' ']))
const list = await browse({}, [])
assert(list.length >= 61)
const ids = list.map((t) => t.guide)
assert.deepEqual(ids, [...new Set(ids)].sort())
let count = 0,
  lines = 0
for (const { guide } of list) {
  const original = (await readFile(new URL('references/' + guide + '.md', base), 'utf8')).replace(
    /\r\n/g,
    '\n',
  )
  assert.match(original, /^# [^\n]/)
  const rows = sections(guide, original)
  assert.equal(rows.map((r) => r.text).join('\n'), original.replace(/\n$/, ''))
  for (const r of rows) {
    assert.deepEqual(at(rows, r.first), [r])
    assert.deepEqual(at(rows, r.last), [r])
    lines += r.last - r.first + 1
  }
  count += rows.length
  assert.deepEqual(
    await browse({ guide }, []),
    rows.map(({ text, ...rest }) => rest),
  )
}
assert((await browse({ guide: 'camera' }, ['doorway'])).length > 0)
assert.deepEqual(await browse({}, ['xx-no-existing-findings-xxxxx']), [])
const run = (...args) =>
  spawnSync(process.execPath, [fileURLToPath(new URL('scripts/browse.mjs', base)), ...args], {
    encoding: 'utf8',
    cwd: fileURLToPath(new URL('references/', base)),
  })
const r = run('--read', 'camera:1', '--near', '1', '--json')
assert.equal(r.status, 0, r.stderr)
assert.deepEqual(JSON.parse(r.stdout), await browse({ read: 'camera:1', near: '1' }, []))
assert.equal(JSON.parse(r.stdout).length, 2)
for (const args of [
  ['-g', '../SKILL'],
  ['-g', ''],
  ['-r', '../../file:34'],
  ['-r', 'camera:1', 'foo'],
  ['-r', 'camera:999999'],
  ['--near', '1'],
  ['-r', 'camera:1', '--near', '4'],
  ['-huh'],
]) {
  const out = run(...args)
  assert.equal(out.status, 1, args.join(' '))
  assert(!out.stderr.includes(fileURLToPath(base)))
}
assert.match(run('-h').stdout, /--read/)
assert.match(run('--', '--xx-no-match-xx').stdout, /No literal match/)
console.log(
  ids.length,
  'guides in file order,',
  count,
  'sections,',
  lines,
  'source lines including fences',
)
