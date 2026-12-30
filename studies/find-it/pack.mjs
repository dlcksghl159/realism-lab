import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { methods, fixed, prepare } from './lists.mjs'

const read = async (name) =>
  (await readFile(new URL(name, import.meta.url), 'utf8')).replaceAll('\r\n', '\n')
const file = async (name, rows) => {
  const body = rows.map((r) => r.join('\t') + '\n').join('')
  if (process.argv.includes('--write'))
    await writeFile(new URL(name, import.meta.url), body, { flag: 'wx' })
  assert.equal(await read(name), body, 'Changed ' + name)
}
const hash = (s) => createHash('sha256').update(s).digest('hex')
const [head, ...lines] = (await read('questions.tsv')).trimEnd().split('\n')
const fields = head.split('\t')
const questions = lines.map((s) => {
  const vals = s.split('\t')
  assert.equal(vals.length, fields.length)
  return Object.fromEntries(fields.map((k, i) => [k, vals[i]]))
})
assert.equal(questions.length, 36)
const collectors = [
  '24cdd5435b89c7971cd7a4b17bdf449043887f598d92335eb00464bb5145d36f',
  'da4103f57aca1fbfd9d20a40d6cb1a6a3c67b3165d859fe743365b00ae3d4567',
  '9d7410335a88f7b20368bdbabcbd2b54402e573a4b6090fb9d6471134cfc8b8c',
]
for (const [i, digest] of collectors.entries()) {
  const excerpt = questions.slice(i * 12, i * 12 + 12).map(({ id, ...row }) => row)
  assert.equal(hash(JSON.stringify(excerpt, null, 2) + '\n'), digest)
}
const choices = [['question', 'method', 'order', 'candidate', 'key']]
const long = [['question', 'method', 'returned']]
const tasks = [['candidate', 'question', 'title', 'text']]
let count = 0
for (const tag of fixed) {
  const find = await prepare(tag)
  for (const q of questions.filter((e) => e.tag === tag)) {
    const result = new Map()
    for (const method of methods) {
      const hits = find(method, q.query)
      assert(hits.length <= 3)
      const a = hits.map(({ id, title, test }) => {
        assert(title.trim() && test.trim() && !/[\t\n\r]/.test(title + test))
        return [id, title + '\t' + test]
      })
      result.set(method, a)
      long.push([q.id, method, find(method, q.request).length])
    }
    const order = (text) => hash(['paper-lantern-1', q.id, text].join('\n'))
    const pool = Array.from(new Set([...result.values()].flat().map((a) => a[1]))).sort((a, b) =>
      order(a).localeCompare(order(b), 'en'),
    )
    const keys = new Map(
      pool.map((text) => {
        const label = 'P' + String(++count).padStart(3, '0')
        tasks.push([label, q.id, ...text.split('\t')])
        return [text, label]
      }),
    )
    for (const [method, hits] of result) {
      if (hits.length === 0) choices.push([q.id, method, 0, '-', '-'])
      else
        for (const [i, [id, text]] of hits.entries())
          choices.push([q.id, method, i + 1, keys.get(text), id])
    }
  }
}
assert.equal(long.length, 1 + methods.length * questions.length)
await file('lists.tsv', choices)
await file('sentences.tsv', long)
await file('items.tsv', tasks)
console.log(
  count,
  'items.',
  questions.length,
  'requests in nine editions. All three original collector files verified.',
)
