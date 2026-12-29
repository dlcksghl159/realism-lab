/** Independent cameras, an analytic ray check and random clipped polygons. */
import { PerspectiveCamera, OrthographicCamera, Vector3, Vector4, Matrix4, Plane, Ray } from 'three'
import assert from 'node:assert/strict'
import { mirrorPose, inView, oblique, visibleRect, crop } from '../skills/realism-lab/scripts/mirror.mjs'

let seed = 136309
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const vec = () => new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5)
const ident = new Matrix4().elements
const water = [0, 1, 0, 1]
assert.deepEqual(
  visibleRect(ident, [
    [-2, -3, 0],
    [2, -3, 0],
    [2, 3, 0],
    [-2, 3, 0],
  ]),
  [-1, -1, 1, 1],
)
assert.equal(
  visibleRect(ident, [
    [2, 2, 0.2],
    [3, 1, 0.2],
    [3, 4, 0.2],
  ]),
  null,
)
assert.throws(() => mirrorPose(ident, [0, 0, 0, 2]))
assert.throws(() => oblique([1, 2], ident, water))
assert.throws(() => inView(ident, [0, Infinity, 0, 1]))
assert.throws(() =>
  visibleRect(ident, [
    [1, 2, 0],
    [0, 0, 0],
  ]),
)
assert.throws(() => crop(ident, [0, 0, 0, 0]))
assert.equal(oblique(ident, ident, water), null)
assert.equal(oblique(ident, ident, [0, 1, 0, -8]), null)
const sample = new PerspectiveCamera(56, 1.71, 2, 100)
const wrap = visibleRect(sample.projectionMatrix.elements, [
  [-6, -2, 4],
  [6, -2, 4],
  [6, -2, -21],
  [-6, -2, -21],
])
assert.ok(wrap && wrap[1] === -1 && wrap[3] < 0)

let rayCount = 0,
  nearCount = 0,
  boundsCount = 0,
  maxUV = 0,
  maxZ = 0,
  cuts = 0
const near = (a, b, eps = 2e-7) => assert.ok(Math.abs(a - b) < eps, [a, b])
const perspective = (x) => new PerspectiveCamera(33 + rand() * 60, x, 0.079, 362)
const ortho = (x) => new OrthographicCamera(-x * 22, x * 22, 22, -22, 0.079, 362)
for (let trial = 0; trial < 1600; trial++) {
  const axis = vec().normalize(),
    origin = vec().multiplyScalar(52)
  const plane = new Plane().setFromNormalAndCoplanarPoint(axis, origin)
  const p = [...axis.toArray(), plane.constant].map((x) => x * 3.14)
  const aspect = 0.76 + rand() * 1.65
  const type = trial % 2 === 0
  const c = (type ? perspective : ortho)(aspect)
  const u = new Vector3().crossVectors(axis, vec()).normalize()
  const v = new Vector3().crossVectors(axis, u).normalize()
  c.position
    .copy(origin)
    .addScaledVector(axis, rand() * 34 + 0.281)
    .addScaledVector(u, 34 * (rand() - 0.5))
  c.lookAt(origin.clone().addScaledVector(u, 13 * (rand() - 0.5)))
  c.rotateZ(2 * rand() - 1)
  c.setViewOffset(1200, 780, Math.floor(rand() * 180), Math.floor(rand() * 120), 986, 612)
  c.updateMatrixWorld()
  const original = c.matrixWorld.elements
  const pose = mirrorPose(original, p)
  const world = new Matrix4().fromArray(pose)
  near(world.determinant(), 1)
  mirrorPose(pose, p).forEach((a, j) => near(a, original[j]))
  const view = world.clone().invert()
  const inCamera = inView(pose, p)
  const projection = c.projectionMatrix.clone()
  // The horizontal image offset changes sign under the local right flip.
  projection.elements[type ? 8 : 12] *= -1
  const vp = new Matrix4().multiplyMatrices(projection, view)
  const inv = projection.clone().invert()
  const clipped = oblique(projection.elements, inv.elements, inCamera)
  assert.ok(clipped)
  const actual = new Matrix4().fromArray(clipped).multiply(view)
  const d = 3 + rand() * 37,
    e = 5 + rand() * 32
  const point = (a, b) =>
    origin
      .clone()
      .addScaledVector(u, a * d)
      .addScaledVector(v, b * e)
  const rim = [point(-1, -1), point(1, -1), point(1, 1), point(-1, 1)].map((p) => p.toArray())
  const rect = visibleRect(vp.elements, rim, 0.003)
  const narrowed = rect && new Matrix4().fromArray(crop(actual.elements, rect))
  if (rect && (rect[2] - rect[0] < 1.99 || rect[3] - rect[1] < 1.99)) cuts++
  for (let j = 0; j < 40; j++) {
    const q = point(2 * rand() - 1, 2 * rand() - 1)
    const s = q.clone().applyMatrix4(vp)
    const z = new Vector4(...q.toArray(), 1).applyMatrix4(actual)
    maxZ = Math.max(maxZ, Math.abs(z.z + z.w))
    near(z.z, -z.w)
    const pointView = q.clone().applyMatrix4(view)
    near(new Vector4(...inCamera).dot(new Vector4(...pointView.toArray(), 1)), 0)
    for (const sign of [-1, 1]) {
      const q2 = q.clone().addScaledVector(axis, 0.115 * sign)
      const a = new Vector4(...q2.toArray(), 1).applyMatrix4(actual)
      assert.ok((a.z + a.w) * sign > 0)
      nearCount++
    }
    if (Math.max(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)) >= 1) continue
    assert.ok(rect)
    const k = q.clone().applyMatrix4(narrowed)
    assert.ok(Math.abs(k.x) < 1.000001 && Math.abs(k.y) < 1.000001)
    near(k.x, (2 * (s.x - rect[0])) / (rect[2] - rect[0]) - 1)
    near(k.y, (2 * (s.y - rect[1])) / (rect[3] - rect[1]) - 1)
    boundsCount++
    const a = q.clone().project(c)
    near(a.x, -s.x)
    near(a.y, s.y)
    // A ray from the real eye through this surface point reflects
    // toward a world marker. That marker must have the same mirror UV.
    const dir = type ? q.clone().sub(c.position).normalize() : c.getWorldDirection(new Vector3())
    if (dir.dot(axis) > -0.001) continue
    const ray = new Ray(q, dir.reflect(axis))
    const at = ray.at(rand() * 16 + 0.347, new Vector3()).applyMatrix4(actual)
    maxUV = Math.max(maxUV, Math.abs(at.x - s.x), Math.abs(at.y - s.y))
    near(at.x, s.x)
    near(at.y, s.y)
    rayCount++
  }
}
console.log({ nearCount, boundsCount, rayCount, cuts, maxZ, maxUV })
assert.ok(rayCount > 12000 && cuts > 570)
