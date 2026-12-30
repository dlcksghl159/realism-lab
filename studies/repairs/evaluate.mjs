/** Recompute public behavior. Run the inventory before grading any answer. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const at = (path) => new URL(path, import.meta.url)
const args = process.argv.slice(2)
const solutions = args.includes('--solutions')
const save = args.includes('--write')
assert(args.every((arg) => ['--solutions', '--write'].includes(arg)))
const groups = ['symptom', 'transfer', 'preserve']
const grid = [['case', 'group', 'check', 'starter', 'reference']]
const records = [['item', 'case', 'group', 'check', 'pass']]
const cases = new Map()
const hash = (path) =>
  createHash('sha256')
    .update(readFileSync(at(path), 'utf8').replace(/\r\n/g, '\n'))
    .digest('hex')
const manifest = [['path', 'sha256_lf']]

function tabulate(name, table) {
  const lines = table.map((r) => r.join('\t')).join('\n') + '\n'
  if (save && (name === 'scores.tsv') === solutions) writeFileSync(at(name), lines, { flag: 'wx' })
  else assert.equal(readFileSync(at(name), 'utf8').replace(/\r\n/g, '\n'), lines)
}

function validate(out, template) {
  assert.deepEqual(Object.keys(out).sort(), [...groups].sort())
  for (const key of groups) {
    const names = Object.keys(out[key])
    assert(names.length >= 3 && names.every((k) => /^[a-zA-Z0-9_-]+$/.test(k)))
    assert(Object.values(out[key]).every((v) => typeof v === 'boolean'))
    if (template) assert.deepEqual(names, Object.keys(template[key]))
  }
  return out
}

function fails(out) {
  return Object.values(out).some((v) => !v)
}

for (const letter of 'ABC') {
  for (let i = 1; i <= 3; i++) {
    const id = letter + i
    const dir = 'cases/' + id + '/'
    for (const file of [
      'request.md',
      'example.mjs',
      'game.mjs',
      'reference.mjs',
      'judge.mjs',
      'notes.md',
    ]) {
      const path = dir + file
      manifest.push([path, hash(path)])
    }
    execFileSync(process.execPath, [fileURLToPath(at(dir + 'example.mjs'))])
    const { evaluate } = await import(at(dir + 'judge.mjs'))
    const good = await import(at(dir + 'reference.mjs'))
    const old = await import(at(dir + 'game.mjs'))
    const ref = validate(evaluate(good))
    const control = validate(evaluate(old), ref)
    assert(fails(control.symptom) && !fails(control.preserve))
    assert.deepEqual(evaluate(old), control)
    assert.deepEqual(evaluate(good), ref)
    const blank = validate(evaluate({}), ref)
    cases.set(id, { evaluate, ref, blank })
    for (const section of groups) {
      for (const [name, passes] of Object.entries(ref[section])) {
        assert(passes && !blank[section][name], [id, section, name].join(' '))
        grid.push([id, section, name, Number(control[section][name]), 1])
      }
    }
    console.log(
      id,
      groups
        .map((g) =>
          [g, Object.values(control[g]).filter(Boolean).length, '/', Object.keys(ref[g]).length].join(
            ' ',
          ),
        )
        .join(', '),
    )
  }
}

console.log('Preflight', grid.length - 1, 'checks')
tabulate('preflight.tsv', grid)
tabulate('files.tsv', manifest)
if (solutions) {
  // The recorded answers are original, reviewed modules. Inspect code before running your own.
  const order = readFileSync(at('dispatch.tsv'), 'utf8').trim().split(/\r?\n/).slice(1)
  assert.equal(order.length, 36)
  for (const line of order) {
    const [, item, , id] = line.split('\t')
    assert(/^R\d\d$/.test(item))
    const { evaluate, ref, blank } = cases.get(id)
    const module = at('answers/' + item + '.mjs')
    readFileSync(module)
    let submission
    try {
      submission = await import(module)
    } catch (error) {
      console.warn(item, 'import failed', error.name)
    }
    const result = submission ? validate(evaluate(submission), ref) : blank
    for (const section of groups)
      for (const [name, passes] of Object.entries(result[section]))
        records.push([item, id, section, name, Number(passes)])
  }
  assert.equal(records.length - 1, (grid.length - 1) * 4)
  tabulate('scores.tsv', records)
}
