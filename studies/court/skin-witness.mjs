/** Preserve the actual importer output once per pose. Reuse it for every material. */
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import { kit, rate } from './skin-source.mjs'
import { inspect } from './skin-three.mjs'
import { digest } from './binary.mjs'
import { parse, json } from './skin-poses.mjs'
import assert from 'node:assert/strict'

async function collect(page, key, runs, tag) {
  const info = await page.evaluate((name) => studio.read(name), key)
  const content = await readFile(new URL(key + '.glb', kit))
  const { doc, array } = parse(content)
  const layout = await page.evaluate(() => studio.layout())
  let i = 0
  for (const n of doc.nodes.filter((row) => row.skin !== undefined)) {
    const skel = doc.skins[n.skin]
    const bones = skel.joints.map((k) => doc.nodes[k].name)
    for (const primitive of doc.meshes[n.mesh].primitives) {
      const item = layout[i++]
      assert.equal(item.name, doc.materials[primitive.material].name)
      assert.deepEqual(item.bones, bones)
      const expected = [
        primitive.indices,
        ...['POSITION', 'NORMAL', 'TANGENT', 'TEXCOORD_0', 'COLOR_0', 'JOINTS_0', 'WEIGHTS_0'].map(
          (name) => primitive.attributes[name],
        ),
      ].map((id) => digest(array(id)))
      assert.deepEqual(item.hash, expected)
    }
  }
  assert.equal(i, layout.length)
  const parts = []
  const record = []
  for (const { index, times } of runs) {
    for (let j = 0; j < times.length; j += 512) {
      const seconds = times.slice(j, j + 512).map((t) => t / rate)
      const part = await page.evaluate(([t, k]) => studio.palette(t, k), [seconds, index])
      const bytes = Buffer.from(part, 'base64')
      assert.equal(bytes.length, seconds.length * info.joints * 12 * 8)
      parts.push(bytes)
    }
    record.push({ index, times })
  }
  const data = Buffer.concat(parts)
  const name = key + '-' + tag + '-bones'
  const meta = { file: digest(content), info, draws: i, hash: digest(data), runs: record }
  await writeFile(new URL(name + '.json', kit), JSON.stringify(meta) + '\n')
  await writeFile(new URL(name + '.bin', kit), data)
  console.log(key, i, record.length, data.length, meta.hash)
}

export async function witness(p, solo, fresh) {
  const book = await json(solo ? 'solo' : 'playback')
  const runs = solo ? book.runs.slice(0, 9) : [{ index: 0, times: book.times }]
  const name = solo ? 'heron' : 'exchange'
  if (fresh)
    for (const run of runs) {
      const end = run.times.reduce((a, t) => Math.max(a, t))
      const points = new Set(run.times)
      for (let j = 0; j < end; j++)
        for (const f of [0.021, 0.139, 0.299, 0.433, 0.559, 0.683, 0.811, 0.971]) points.add(j + f)
      run.times = [...points].sort((a, b) => a - b)
    }
  await collect(p, name, runs, fresh ? 'more' : 'sample')
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await inspect((p) => witness(p, process.argv.includes('--solo'), process.argv.includes('--fresh')))
