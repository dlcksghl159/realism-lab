/** Rebuild every GLB and the small import presets from the published originals. */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { source, writeModel, models } from './build.mjs'
import { digest } from '../../court/binary.mjs'
import { profile } from './readers.mjs'
import { pretty } from './sweep.mjs'
import { wagons, names } from '../../../web/line/yard.mjs'
import assert from 'node:assert/strict'

const records = []
const total = { triangles: 0, bytes: 0 }
async function packagePart(name, key, label, representation = 'rows') {
  const input = await source(key)
  const result = await writeModel(models, name, [input], { representation, label })
  assert.equal(result.validator.information, 0)
  let settings = profile(60, 0)
  // Keep material data in the imported resource. The kit uses the exported mesh at each tier.
  settings +=
    'gltf/embedded_image_handling=3\nmeshes/generate_lods=false\nmeshes/ensure_tangents=false\n'
  // The long stand alone exceeded the position tolerance with mesh compression.
  if (name === 'stand') settings += 'meshes/force_disable_compression=true\n'
  await writeFile(new URL(name + '.glb.import', models), settings)
  records.push({ ...result, key, label, importSha256: digest(settings) })
  total.triangles += result.triangles
  total.bytes += result.bytes
  console.log(name, result.triangles, result.primitives, result.bytes)
}
await mkdir(models, { recursive: true })
for (const suffix of ['', '-s']) {
  const mark = suffix ? '-small' : ''
  await packagePart('engine' + mark, 'engine' + suffix, 'No27')
  await packagePart('wagon' + mark, 'wagon' + suffix, 'Flatbed')
  for (const k of wagons)
    await packagePart(names[k].toLowerCase() + mark, 'goods-' + k + suffix, names[k])
}
await packagePart('link', 'link', 'Drawbar')
await packagePart('stand', 'plinth', 'Stand')
// A second version for editing per-material factors or for importers that force mip filtering.
await packagePart('engine-materials', 'engine', 'No27', 'factors')
const data = pretty({ total, models: records })
const dest = new URL('models.json', import.meta.url)
if (process.argv.includes('--write')) await writeFile(dest, data)
else assert.equal(await readFile(dest, 'utf8'), data)
console.log(records.length, 'files', total)
