/** Native edits on motion imported from the full-rate source. */
import { source, writeModel, work } from './build.mjs'
import { pretty } from './sweep.mjs'
import { read } from './readers.mjs'
import { score } from './scores.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

async function load(key) {
  if (key !== 'lift') return source(key)
  const input = await source('goods-a')
  input.names = ['Crates']
  input.spec.rests = [[0, 0, 0]]
  input.motion = {
    moving: true,
    kind: key,
    sample(t) {
      const f = t * 6,
        clamp = (v) => Math.max(0, Math.min(1, v))
      const x = clamp(f - 1) - clamp(f - 3),
        y = clamp(f) - clamp(f - 4)
      return [{ translation: [x * 0.025, y * 0.025, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }]
    },
  }
  return input
}
const [godot, write] = process.argv.slice(2)
assert(godot, 'Pass the Godot executable')
const folder = new URL('contacts/', work)
const inputs = {},
  tests = []
const modes = ['Intact', 'Default', 'Strict', 'Position', 'Pinned', 'Loose', 'Wheels', 'Both']
for (const [name, id] of Object.entries({
  large: 'engine',
  small: 'engine-s',
  cart: 'wagon',
  lift: 'lift',
})) {
  const data = await load(id)
  const result = await writeModel(folder, name, [data], {
    representation: 'rows',
    label: name === 'lift' ? 'Lift' : name === 'cart' ? 'Flatbed' : 'No27',
  })
  inputs[name] = { ...result, input: id, parts: data.names }
  for (const edit of modes) tests.push([name + edit, name, 60, 0, edit])
}
await writeFile(new URL('assets.json', folder), pretty(inputs))
await read('godot', resolve(godot), tests, 'contact', folder)
const report = await score('contact', 'godot', 'python', load)
for (const [name] of Object.entries(inputs)) {
  for (const mode of modes) {
    const row = report.rows[name + mode]
    assert.equal(row.edit.mode, mode)
    assert.equal(row.edit.before, inputs[name].keys)
    if (mode === 'Intact') assert.equal(row.keys, row.edit.before)
    if (mode === 'Wheels' || mode === 'Both')
      assert.equal(row.edit.wheels, name === 'lift' ? 0 : name === 'cart' ? 2 : 4)
  }
}
const path = new URL('contacts.json', import.meta.url)
const data = pretty({ inputs, ...report })
if (write === '--write') await writeFile(path, data)
else
  assert((await readFile(path, 'utf8')) === data, 'Reader or results changed. Compare the local import.')
