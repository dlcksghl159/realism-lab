/** Use the complete kit import presets, including the choice of mesh compression and tangents. */
import { source, models } from './build.mjs'
import { read } from './readers.mjs'
import { score } from './scores.mjs'
import { pretty } from './sweep.mjs'
import { digest } from '../../court/binary.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const [godot, write] = process.argv.slice(2)
assert(godot, 'Pass a Godot executable')
const manifest = JSON.parse(await readFile(new URL('models.json', import.meta.url)))
const inputs = {},
  cases = []
for (const { name, sha256, importSha256, key, channels } of manifest.models) {
  if (!channels) continue
  const id = name.slice(0, -4)
  assert.equal(digest(await readFile(new URL(name, models))), sha256)
  assert.equal(digest(await readFile(new URL(name + '.import', models))), importSha256)
  inputs[id] = { input: key, parts: (await source(key)).names, importSha256 }
  const edits = key.startsWith('wagon') ? ['Intact'] : ['Intact', 'Default', 'Both']
  for (const edit of edits) cases.push([id.replaceAll('-', '') + edit, id, 60, 0, edit])
}
await writeFile(new URL('assets.json', models), pretty(inputs))
await read('godot', resolve(godot), cases, 'workshop', models)
const results = await score('workshop', 'godot')
for (const row of Object.values(results.rows)) {
  if (row.edit.mode !== 'Default') assert(row.pass && row.bound < 0.02)
}
const dest = new URL('workshop.json', import.meta.url)
const summary = pretty(results)
if (write === '--write') await writeFile(dest, summary)
else assert((await readFile(dest, 'utf8')) === summary, 'Import result changed')
