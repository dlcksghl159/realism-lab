/** Use the same decoder and axis law as the game. Units in the model are cm. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { MeshoptDecoder as decoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Object3D } from 'three'
import { unpack } from '../../web/moon/vault.js'
import { universe } from '../../web/moon/movement.js'
import { radialBounds } from '../../skills/realism-lab/scripts/shells.mjs'

const work = new URL('../../.local/moon/', import.meta.url)
mkdirSync(work, { recursive: true })
const path = process.argv.includes('--build')
  ? new URL('bake/globe.bin', work)
  : new URL('../../docs/moon/workshop/globe.bin', import.meta.url)
const raw = readFileSync(path)
await decoder.ready
const data = unpack(Uint8Array.from(raw).buffer)
const sha256 = createHash('sha256').update(raw).digest('hex')
const {
  parts,
  pivots,
  sockets: { moon },
} = data
const gears = [48, 33, 20].map((teeth, i) => {
  const id = 'Drive' + i
  return { teeth, pivot: pivots[id], xyz: Array.from(parts[id].getAttribute('position').array) }
})
const frames = Object.fromEntries(Object.keys(parts).map((name) => [name, new Object3D()]))
let poses = 0,
  delta = 0
for (let k = 0; k <= 660 * 120; k++) {
  const phi = (k * Math.PI * 2) / (48 * 120)
  universe(frames, {}, phi / 0.078)
  for (let i = 0; i < 3; i++) {
    const angle = ((phi * 48) / gears[i].teeth) * (i === 1 ? -1 : 1)
    const { x, y, z } = frames['Drive' + i].rotation
    delta = Math.max(delta, Math.abs(x), Math.abs(y), Math.abs(z - angle))
  }
  poses++
}
assert(delta < 1e-10)
const shells = ['Orb', 'Axis2', 'Axis1', 'Axis0', 'Plinth'].map((id) => {
  if (id !== 'Plinth') assert.deepEqual(moon, pivots[id])
  const anchor = moon.map((x, i) => x - pivots[id][i])
  const g = parts[id],
    types = g.getAttribute('skin')
  const result = radialBounds(
    g.getAttribute('position').array,
    g.index.array,
    anchor,
    0.0001,
    (_, a, b, c) => {
      const pin = types.getX(a) === 28
      assert.equal(types.getX(b) === 28, pin)
      assert.equal(types.getX(c) === 28, pin)
      return pin
    },
  )
  return { id, ...result }
})
console.table(shells)
const counts = Object.fromEntries(Object.entries(parts).map(([n, g]) => [n, g.index.count / 3]))
writeFileSync(
  new URL('wheel.json', work),
  JSON.stringify({ sha256, moon, counts, poses, delta, gears, shells }),
)
