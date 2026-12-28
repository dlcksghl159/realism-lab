/** Shared check times and source vertices, in metres and fractional ticks. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { kit, probes, model, capture, motion, rate, names } from './skin-source.mjs'
import { digest } from './binary.mjs'
import assert from 'node:assert/strict'
export const json = async (k) => JSON.parse(await readFile(new URL(k + '.json', kit)))
export function parse(bytes) {
  const n = bytes.readUInt32LE(12)
  const doc = JSON.parse(bytes.subarray(20, 20 + n))
  function array(k) {
    const a = doc.accessors[k],
      v = doc.bufferViews[a.bufferView]
    const Type = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[
      a.componentType
    ]
    return new Type(
      bytes.buffer,
      bytes.byteOffset + 28 + n + (v.byteOffset || 0),
      v.byteLength / Type.BYTES_PER_ELEMENT,
    )
  }
  return { doc, array }
}
export async function exchange() {
  const content = await readFile(new URL('exchange.glb', kit))
  const { doc, array } = parse(content)
  const file = await json('exchange')
  assert.equal(file.sha256, digest(content))
  const m = await model()
  const marks = probes(m)
  const probesInFile = await json('probes')
  const { ticks, snaps } = capture(file.end, 'inset')
  const n = file.end
  const samples = new Set(Array.from({ length: n * 8 + 1 }, (_, i) => i / 8))
  const near = new Set()
  for (const a of new Set(doc.animations[0].samplers.map((v) => v.input))) {
    const grid = Array.from(array(a), (x) => Math.round(x * rate * 32) / 32)
    for (const t of grid) samples.add(t)
    for (let i = 1; i < grid.length; i++) {
      const left = grid[i - 1],
        span = grid[i] - left
      for (const f of [0.173, 0.491, 0.817]) samples.add(left + f * span)
      if (span < 0.25) near.add(left)
    }
  }
  // Scrub back across contact and seek to an already visited sample.
  const back = [n, 183, 0, 154.5, 794, 527, 183, 211, 210.875].filter((v) => v <= n)
  const times = [...samples].sort((a, b) => a - b).concat(back)
  const actors = names.map((name, side) => {
    const root = doc.nodes.find((v) => v.name === name + '_coat')
    const mesh = doc.meshes[root.mesh],
      skin = doc.skins[root.skin]
    const probes = marks.map(({ name: indexName, index }, j) => {
      const info = probesInFile[j]
      assert(index === info.index && indexName === info.name)
      const primitive = mesh.primitives[info.piece]
      const get = (key, width) =>
        Array.from(
          array(primitive.attributes[key]).subarray(info.vertex * width, (info.vertex + 1) * width),
        )
      const position = get('POSITION', 3)
      const joints = get('JOINTS_0', 4).map((i) => doc.nodes[skin.joints[i]].name)
      const weights = get('WEIGHTS_0', 4).map((w) => w / 255)
      const material = doc.materials[primitive.material].name
      return { ...info, position, joints, weights, material }
    })
    return { name, side, probes }
  })
  const values = new Float32Array(times.length * actors.length * marks.length * 3)
  for (const { side } of actors) {
    const player = motion(m, ticks, side)
    for (const [i, t] of times.entries())
      values.set(player.skin(t, marks).flat(), (i * actors.length + side) * marks.length * 3)
  }
  const bytes = Buffer.from(values.buffer)
  const data = {
    actors,
    times,
    end: n,
    rate,
    snaps,
    back,
    sha256: digest(content),
    reference: digest(bytes),
  }
  await writeFile(new URL('reference.bin', kit), bytes)
  await writeFile(new URL('playback.json', kit), JSON.stringify(data) + '\n')
  console.log(n, times.length, near.size, data.reference)
  return data
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await exchange()
