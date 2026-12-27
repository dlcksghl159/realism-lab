/** Independent renderer-side check of every exact height. Geometry and transforms only. */
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'

const here = fileURLToPath(new URL('.', import.meta.url))
const local = resolve(here, '../../.local/ground')
const transfer = process.argv.includes('--transfer')
const sources = JSON.parse(
  await readFile(resolve(here, transfer ? 'transfer.json' : 'sources.json'), 'utf8'),
)
const result = resolve(local, transfer ? 'transfer' : 'run')
const q = (await readFile(resolve(result, 'queries.csv'), 'utf8')).trim().split(/\r?\n/).slice(1)
const byId = new Map()
for (const line of q) {
  const [k, t, a, h] = line.split(',')
  if (!byId.has(k)) byId.set(k, [])
  byId.get(k).push([+t, +a, +h])
}
const rows = ['asset,queries,max_absolute_m,max_relative,three_revision']
if (typeof globalThis.ProgressEvent === 'undefined') {
  globalThis.ProgressEvent = class ProgressEvent extends Event {
    constructor(name, init) {
      super(name)
      Object.assign(this, init)
    }
  }
}
let worst = 0,
  total = 0
for (const [id, cases] of byId) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw Error('Unexpected asset')
  const [description, buf] = await Promise.all(
    sources[id].files.map(async (r) => {
      if (!/^[A-Za-z0-9_.-]+$/.test(r.path)) throw Error('Unexpected geometry path')
      const data = await readFile(resolve(local, 'models', id, r.path))
      if (createHash('sha256').update(data).digest('hex') !== r.sha256)
        throw Error('Unexpected input hash')
      return data
    }),
  )
  const doc = JSON.parse(description)
  if (doc.animations || doc.skins || doc.buffers.length !== 1) throw Error('Rigid models only')
  for (const key of [
    'images',
    'materials',
    'textures',
    'samplers',
    'extensions',
    'extensionsUsed',
    'extensionsRequired',
  ])
    delete doc[key]
  for (const m of doc.meshes) for (const p of m.primitives) delete p.material
  const uri = 'data:application/octet-stream;base64,' + buf.toString('base64')
  doc.buffers[0].uri = uri
  const manager = new T.LoadingManager()
  manager.setURLModifier((u) => {
    if (u !== uri) throw Error('Unexpected external file')
    return u
  })
  const asset = await new GLTFLoader(manager).parseAsync(JSON.stringify(doc), '')
  asset.scene.updateMatrixWorld(true)
  const v = new T.Vector3(),
    bounds = new T.Box3()
  const a = []
  asset.scene.traverse((o) => {
    if (!o.isMesh) return
    const g = o.geometry
    const indices = g.index
      ? new Set(g.index.array)
      : Array.from({ length: g.attributes.position.count }, (_, i) => i)
    for (const i of indices) {
      o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld)
      bounds.expandByPoint(v)
      a.push(v.x, v.y, v.z)
    }
    o.geometry.dispose()
    o.material.dispose()
  })
  const size = bounds.getSize(new T.Vector3()).length()
  if (!Number.isFinite(size) || size <= 0) throw Error('Unexpected size')
  let error = 0
  for (const [t, d, h] of cases) {
    const r = T.MathUtils.degToRad(t)
    const angle = T.MathUtils.degToRad(d)
    const n = new T.Vector3().setFromSphericalCoords(1, r, Math.PI / 2 - angle)
    let observed = Infinity
    for (let i = 0; i < a.length; i += 3) observed = Math.min(observed, n.dot(v.fromArray(a, i)))
    error = Math.max(error, Math.abs(h - observed))
  }
  total += cases.length
  worst = Math.max(worst, error / size)
  rows.push([id, cases.length, error, error / size, T.REVISION].join(','))
  if (!Number.isFinite(error) || error > size * 1e-6)
    throw Error('Investigate transform discrepancy ' + id + ' ' + error / size)
}
await writeFile(resolve(result, 'cross.csv'), rows.join('\n') + '\n')
console.log('Queries', total, 'objects', byId.size, 'max error / diagonal', worst)
