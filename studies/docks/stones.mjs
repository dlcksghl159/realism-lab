// Attribute-aware reduction of the six CC0 meshes used at the waterline.
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { MeshoptSimplifier as simplify } from 'meshoptimizer'
import { createHash } from 'node:crypto'
const file = (name) => new URL(name, import.meta.url)
const lock = JSON.parse(await readFile(file('../assets.lock.json'), 'utf8')).grove.rock_moss_set_01
const source = file('../../.local/assets/rock_moss_set_01/')
const cache = file('../../.local/docks/stone/')
await mkdir(cache, { recursive: true })
const load = async (name) => {
  const data = await readFile(new URL(name, source))
  if (createHash('sha256').update(data).digest('hex') !== lock.files.find((f) => f.path === name).sha256)
    throw new Error('Source changed')
  return data
}
const doc = JSON.parse(await load('model.gltf')),
  bytes = await load('rock_moss_set_01.bin')
const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
function column(n) {
  const a = doc.accessors[n],
    v = doc.bufferViews[a.bufferView]
  if (a.byteOffset || v.byteStride || v.buffer !== 0) throw new Error('Unexpected layout')
  const T = a.componentType === 5123 ? Uint16Array : Float32Array
  return new T(buffer, v.byteOffset, v.byteLength / T.BYTES_PER_ELEMENT)
}
await simplify.ready
for (let i = 0; i < doc.meshes.length; i++) {
  const item = doc.meshes[i].primitives[0]
  const pos = column(item.attributes.POSITION)
  const uv = column(item.attributes.TEXCOORD_0)
  const face = Uint32Array.from(column(item.indices))
  const [out, error] = simplify.simplifyWithAttributes(
    face,
    pos,
    3,
    uv,
    2,
    [0.24, 0.24],
    null,
    3 * 512,
    0.12,
    [],
  )
  if (out.length < 3 || error > 0.12) throw new Error('Mesh reduction failed')
  console.log(i, face.length / 3, out.length / 3, error.toFixed(5))
  await writeFile(new URL(i + '.u32', cache), Buffer.from(out.buffer, out.byteOffset, out.byteLength))
}
