/** Independent check of the published parked tractor. At a triangle seam the deepest
 * overlap can be on a tread edge. Clip the projected triangle and check that seam too. */
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Ray, Vector3, Box3 } from 'three'
import { parts } from './solids.mjs'

const report = JSON.parse(await readFile(new URL('grounding.json', import.meta.url)))
const orient = (a, b, p) => (b.x - a.x) * (p.z - a.z) - (p.x - a.x) * (b.z - a.z)
function clip(poly, a, b, sign) {
  if (!poly.length) return []
  const out = []
  let tail = poly.at(-1)
  let y = orient(a, b, tail) * sign
  for (const v of poly) {
    const x = orient(a, b, v) * sign
    if (x >= 0 !== y >= 0) out.push(tail.clone().lerp(v, y / (y - x)))
    if (x >= 0) out.push(v)
    tail = v
    y = x
  }
  return out
}

function gap(poly, { a, b, c }) {
  const d = orient(a, b, c),
    sign = Math.sign(d)
  if (d === 0) return Infinity
  poly = clip(clip(clip(poly, a, b, sign), b, c, sign), c, a, sign)
  let m = Infinity
  for (const p of poly) {
    const h = a.y + ((b.y - a.y) * orient(c, a, p) + (c.y - a.y) * orient(a, b, p)) / d
    m = Math.min(m, p.y - h)
  }
  return m
}
// At the three vertices the ridge falls away. A sample at a seam sees it.
const v = (...p) => new Vector3(...p)
assert.equal(
  gap([v(-2, 1, 0), v(2, 1, 0), v(1, 1, -1)], { a: v(0, 2, 1), b: v(0, 2, -1), c: v(1, 0, 1) }),
  -1,
)

function measure(earth, wheels, reference, drop = 0) {
  const counts = [],
    edges = [],
    triangles = [],
    mins = []
  const down = new Ray(v(0, 30, 0), v(0, -1, 0))
  let i = 0
  for (const x of [309, 287])
    for (const side of [-1, 1]) {
      const width = x === 309 ? 9 : 5
      const z = 178.4 + side * 9
      const region = new Box3(v(x - width, -12, z - 5), v(x + width, 0, z + 5))
      const p = wheels.geo.attributes.position
      let nearest = Infinity,
        n = 0,
        k = 0,
        overlap = Infinity
      for (let j = 0; j < p.count; j++) {
        const a = new Vector3().fromBufferAttribute(p, j)
        if (!region.containsPoint(a)) continue
        down.origin.set(a.x, 30, a.z)
        const hit = earth.bvh.raycastFirst(down)
        assert.ok(hit)
        nearest = Math.min(nearest, a.y - drop - hit.point.y)
        n++
      }
      assert.ok(n > 90)
      const gate = new Box3()
      wheels.bvh.shapecast({
        intersectsBounds: (b) => region.intersectsBox(b),
        intersectsTriangle(t) {
          if (!t.intersectsBox(region)) return false
          const poly = [t.a, t.b, t.c].map((p) => p.clone())
          for (const p of poly) p.y -= drop
          gate.setFromPoints(poly)
          gate.min.y = -20
          gate.max.y = 20
          earth.bvh.shapecast({
            intersectsBounds: (b) => gate.intersectsBox(b),
            intersectsTriangle(u) {
              overlap = Math.min(overlap, gap(poly, u))
              return false
            },
          })
          k++
          return false
        },
      })
      if (drop === 0) {
        assert.ok(Math.abs(nearest - reference[i]) < 0.00004, [nearest, reference[i]])
        assert.ok(overlap <= nearest + 0.00004)
      } else assert.ok(overlap < -0.43)
      counts.push(n)
      triangles.push(k)
      mins.push(+nearest.toFixed(6))
      edges.push(+overlap.toFixed(6))
      i++
    }
  return { counts, triangles, mins, edges }
}
for (const tier of ['close', 'small']) {
  const suffix = tier === 'close' ? '' : '-s'
  const [earth, wheels] = await Promise.all(
    ['earth', 'market'].map(async (name) => (await parts(name + suffix)).bodies[0]),
  )
  const target = report[tier].pivot.minima
  const row = measure(earth, wheels, target)
  console.log(tier, row)
  measure(earth, wheels, target, 0.5)
  assert.ok(Math.max(...row.edges.map(Math.abs)) < 0.03)
}
