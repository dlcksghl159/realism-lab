/** Inspect rigid mesh pairs in centimetres. Use position data copied from a fitted glTF. */
import { BufferGeometry, Float32BufferAttribute, Matrix4, Box3 } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { loaded, work } from './reader.mjs'
import { legs } from './tripod.mjs'
import { names } from './strip.mjs'

function shape(node) {
  const data = [],
    indices = [],
    I = new Matrix4()
  node.traverse((child) => {
    if (
      child !== node &&
      (child.parent !== node || !child.isMesh || /^(Foot|Shin)[LR][123]$/.test(child.name))
    )
      return
    if (child !== node) {
      child.updateMatrix()
      if (!child.matrix.equals(I)) throw Error('Unexpected bind hierarchy')
    }
    if (!child.isMesh) return
    const g = child.geometry,
      p = g.attributes.position
    const base = data.length / 3
    for (let i = 0; i < p.count; i++) data.push(100 * p.getX(i), 100 * p.getY(i), 100 * p.getZ(i))
    for (let j = 0; j < g.index.count; j++) indices.push(base + g.index.getX(j))
  })
  if (!indices.length) throw Error(node.name)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(data, 3))
  geometry.setIndex(indices)
  geometry.computeBoundingBox()
  geometry.boundsTree = new MeshBVH(geometry)
  return { geometry, box: new Box3(), matrix: new Matrix4(), undo: new Matrix4() }
}

const pairings = []
const struts = legs.map((l) => names(l.name))
const connect = (family, a, b) => pairings.push({ family, a, b, name: a + '/' + b })
for (const s of ['L', 'R']) {
  const w = 'Wing' + s
  connect('pin', w, 'Lift')
  connect('case', w, 'Body')
  for (const p of ['Minute', 'Hour', 'Spring', 'Idler', 'Escape']) connect('train', w, p)
  for (const p of struts.flat()) {
    connect('lid', w, p)
    connect('feeler', 'Feel' + s, p)
  }
}
connect('opposite', 'WingL', 'WingR')
for (const [i, [u, l, t]] of struts.entries()) {
  connect('same', u, t)
  connect('lower', l, 'Body')
  connect('lower', t, 'Body')
  for (const [j, list] of struts.entries()) {
    if (j <= i) continue
    for (const m of list) for (const k of [u, l, t]) connect('other', k, m)
  }
}
export { pairings }

export async function fixtureModel(level, action = 'Ease') {
  const model = await loaded(new URL(action + level + '.glb', work), action)
  return shapes(model, model.nodes[action + level].children)
}

export function shapes(model, objects) {
  const pivots = {},
    parts = {}
  for (const obj of objects) {
    pivots[obj.name] = obj.position.clone().multiplyScalar(100).toArray()
    parts[obj.name] = shape(obj)
  }
  const rows = Object.entries(parts)
  const pairs = pairings.map(({ a, b, family }) => [parts[a], parts[b], family === 'pin'])
  const intoLocal = new Matrix4()
  function check(nodes, scale = 1, local = false, select = null) {
    for (const [k, item] of rows) {
      const M = item.matrix.copy(local ? nodes[k].matrix : nodes[k].matrixWorld)
      M.elements[12] *= scale
      M.elements[13] *= scale
      M.elements[14] *= scale
      item.box.copy(item.geometry.boundingBox).applyMatrix4(M)
      item.undo.copy(M).invert()
    }
    const failures = []
    for (let i = 0; i < pairs.length; i++) {
      if (select && !select(pairings[i])) continue
      const [a, b, must] = pairs[i]
      const hit =
        a.box.intersectsBox(b.box) &&
        a.geometry.boundsTree.intersectsGeometry(
          b.geometry,
          intoLocal.multiplyMatrices(a.undo, b.matrix),
        )
      if (hit !== must) failures.push(i)
    }
    return failures
  }
  return {
    model,
    check,
    pivots,
    triangles: rows.reduce((sum, [, v]) => sum + v.geometry.index.count / 3, 0),
  }
}
