/** Compare the actual reader at identical times and measure the geometry separately. */
import { source, work } from './build.mjs'
import { execute } from './readers.mjs'
import { measure, loadMatrices, local } from './measure.mjs'
import { pretty } from './sweep.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve, relative, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export async function directory(tag, kind) {
  const root = fileURLToPath(work)
  const dir = resolve((await readFile(new URL(tag + '-' + kind + '.txt', work), 'utf8')).trim())
  assert(/^[A-Za-z0-9_-]+$/.test(relative(root, dir)))
  return dir
}
export const floats = (b) => new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4)
export async function score(tag, kind, python = 'python', load = source) {
  const dir = await directory(tag, kind)
  const raw = (fn) => readFile(join(dir, fn)),
    results = JSON.parse(await raw('import-results.json'))
  const requests = JSON.parse(await raw('requests.json'))
  const sources = {}
  for (const r of requests) {
    if (!sources[r.input]) sources[r.input] = await load(r.input)
    const m = sources[r.input],
      xyz = local(m)
    assert.deepEqual(r.parts, m.names)
    for (const [i, id] of m.names.entries()) {
      assert(/^[A-Za-z0-9_-]+$/.test(id) && /^[A-Za-z0-9_-]+$/.test(r.file))
      await writeFile(join(dir, r.file + '.' + id + '.reference'), new Uint8Array(xyz[i].buffer))
    }
  }
  execute(python, [fileURLToPath(new URL('storage.py', import.meta.url)), dir])
  const distances = JSON.parse(await raw('geometry.json'))
  const rows = {}
  for (const { file, input, source: asset, fps, precision } of requests) {
    const m = sources[input],
      stats = results[file]
    const xf = loadMatrices(floats(await raw(file + '.poses')), m.names.length)
    const { position, meeting, parts, wrap, seek } = measure(m, xf)
    const geom = distances[file]
    const error = Math.max(...Object.values(geom).map((x) => x.scaled))
    const upper = Math.max(...m.names.map((id) => parts[id] + geom[id].scaled))
    const keys = stats.samples?.map((x) => x[2])
    const count = keys?.reduce((a, b) => a + b, 0)
    const peak = Math.max(position.mm, meeting.mm)
    const pass = peak <= 0.017 && error <= 0.003 && wrap.mm <= 0.0001 && seek.mm <= 0.0001
    const ref = m.names[0]
    const value = {
      asset,
      fps,
      precision,
      position,
      meeting,
      wrap: wrap.mm,
      seek: seek.mm,
      storage: error,
      bound: upper,
      pass,
      keys: count,
      trackKeys: keys,
      edit: stats.edit,
      vertices: stats.vertices,
      triangles: stats.faces,
      submeshes: stats.surfaces,
      first: stats.parts[ref],
      parts,
    }
    console.log(
      file,
      count ?? '-',
      position.mm.toPrecision(4),
      meeting.mm.toPrecision(4),
      error.toPrecision(3),
      value.bound.toPrecision(4),
      position.part,
      pass ? 'ok' : 'outside',
    )
    rows[file] = value
  }
  return { build: results.build, rows }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [kind, tag, output] = process.argv.slice(2)
  const report = await score(tag, kind)
  if (output === '--write')
    await writeFile(new URL(tag + '-' + kind + '.json', import.meta.url), pretty(report))
}
