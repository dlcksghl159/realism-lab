// Direct checks on the delivered triangles, independent of the layout tests.
import assert from 'node:assert/strict'
import { specimen } from './specimen.mjs'

const dot = ([x, y, z], b) => x * b[0] + y * b[1] + z * b[2]
const difference = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]

function bounds(points) {
  let x = Infinity, y = x, z = x, u = -x, v = u, w = u
  for (const p of points) {
    x = Math.min(x, p[0])
    y = Math.min(y, p[1])
    z = Math.min(z, p[2])
    u = Math.max(u, p[0])
    v = Math.max(v, p[1])
    w = Math.max(w, p[2])
  }
  return [x, y, z, u, v, w]
}

const overlap = (a, b) => a[0] <= b[3] && a[1] <= b[4] && a[2] <= b[5] &&
  a[3] >= b[0] && a[4] >= b[1] && a[5] >= b[2]

function triangle(a, b, c) {
  const u = difference(b, a), v = difference(c, a)
  const n = cross(u, v)
  return { a, b, c, u, v, n, box: bounds([a, b, c]) }
}

function piece(points, faces) {
  return {
    points, faces,
    box: bounds(points),
    tris: faces.map(([a, b, c]) => triangle(points[a], points[b], points[c])),
  }
}

// A segment touches the plane at a fraction t along the segment.
// Resolve the hit in triangle coordinates. Return -1 for a boundary
// ambiguity so a point-in-solid query can retry with a different ray.
function hit(p, q, tri, eps) {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]
  const { a, n, u, v } = tri
  const den = n[0] * dx + n[1] * dy + n[2] * dz
  if (Math.abs(den) < 1e-18) return 0
  const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2]
  const t = -(x * n[0] + y * n[1] + z * n[2]) / den
  if (t < -eps || t > 1 + eps) return 0
  const i = dy * z - dz * y, j = dz * x - dx * z, k = dx * y - dy * x
  const s = (v[0] * i + v[1] * j + v[2] * k) / den
  const r = -(u[0] * i + u[1] * j + u[2] * k) / den
  const edge = Math.min(s, r, 1 - s - r)
  if (edge < -eps) return 0
  return edge > eps && t > eps && t < 1 - eps ? 1 : -1
}

function pierce(a, b, e) {
  return hit(a.a, a.b, b, e) === 1 || hit(a.b, a.c, b, e) === 1 || hit(a.c, a.a, b, e) === 1
}

export function crossing(left, right, epsilon = 1e-7) {
  if (!overlap(left.box, right.box)) return false
  for (const a of left.tris) {
    if (!overlap(a.box, right.box)) continue
    for (const b of right.tris) {
      if (overlap(a.box, b.box) && (pierce(a, b, epsilon) || pierce(b, a, epsilon))) return true
    }
  }
  return false
}

function inside(point, solid) {
  if (!overlap(point.concat(point), solid.box)) return false
  for (const far of [[2.23, 3.19, 2.272], [-3.12, 1.79, 2.453], [1.31, -2.52, 1.71]]) {
    let hits = 0, ambiguous = false
    for (const tri of solid.tris) {
      const t = hit(point, far, tri, 1e-9)
      if (t < 0) {
        ambiguous = true
        break
      }
      hits += t
    }
    if (!ambiguous) return hits % 2 === 1
  }
  assert.fail('all point-in-solid rays met a boundary')
}

function validate(name, part, mesh, start) {
  const leaf = name === 'leaves'
  const edges = new Map()
  const ref = part.points[0]
  let volume = 0
  for (let i = 0; i < part.faces.length; i++) {
    const ids = part.faces[i], { n, a } = part.tris[i]
    let alignment = 0
    for (let j = 0; j < 3; j++) {
      const p = ids[j], q = ids[(j + 1) % 3]
      const key = Math.min(p, q) * part.points.length + Math.max(p, q)
      const dir = p < q ? 1 : -1
      const incidence = edges.get(key)
      if (incidence !== undefined) assert.equal(incidence, -dir, name + ' edge orientation')
      edges.set(key, incidence === undefined ? dir : 0)
      const pos = 3 * (start + p)
      const corner = dot(n, mesh.normal.slice(pos, pos + 3))
      assert(corner > 0, name + ' opposed vertex normal')
      alignment += corner
    }
    assert(dot(n, n) > 1e-18 && alignment > 0, name + ' degenerate or inverted face')
    if (leaf) {
      const [a, b, c] = ids.map(k => 2 * (start + k)), uv = mesh.uv
      const area = (uv[b] - uv[a]) * (uv[c + 1] - uv[a + 1]) - (uv[c] - uv[a]) * (uv[b + 1] - uv[a + 1])
      assert(area > 0, 'leaf UV orientation')
    }
    volume += dot(n, difference(a, ref))
  }
  const boundary = [...edges.values()].filter(Boolean).length
  assert.equal(part.points.length - edges.size + part.faces.length, leaf ? 1 : 2)
  if (leaf) assert(boundary > 0)
  else assert(!boundary && volume > 0, name + ' must be closed and outward')
  if (name !== 'wood') {
    assert.equal(mesh.uv[2 * start + 1], 0)
    assert.equal(mesh.uv[2 * (start + part.points.length) - 1], 1)
  }
}

// Build connected components by joining the three indices of each face.
// The generator stores the vertices of each component consecutively.
function parts(name, mesh) {
  const { position, normal, color, uv, index } = mesh
  const count = position.length / 3
  assert(Number.isInteger(count) && count > 0 && count < 65536)
  for (const a of [position, normal, color, uv, index]) {
    assert(Array.isArray(a) && a.every(Number.isFinite), name + ' flat finite arrays')
  }
  assert.equal(position.length, normal.length)
  assert.equal(position.length, color.length)
  assert.equal(uv.length, 2 * count)
  assert(color.every(t => t >= 0 && t <= 1) && uv.every(t => t >= 0 && t <= 1))
  assert(index.length % 3 === 0 && index.every(k => Number.isInteger(k) && k >= 0 && k < count))
  const points = []
  const parent = Array.from({ length: count }, (_, i) => i)
  function root(i) {
    while (parent[i] !== i) i = parent[i]
    return i
  }
  for (let i = 0; i < index.length; i += 3) {
    const base = root(index[i])
    parent[root(index[i + 1])] = base
    parent[root(index[i + 2])] = base
  }
  const start = [], owner = []
  for (let i = 0; i < count; i++) {
    points.push(position.slice(3 * i, 3 * i + 3))
    const n = normal.slice(3 * i, 3 * i + 3)
    assert(Math.abs(dot(n, n) - 1) < 1e-10)
    if (i === 0 || root(i - 1) !== root(i)) start.push(i)
    owner.push(start.length - 1)
  }
  const faces = start.map(() => [])
  for (let i = 0; i < index.length; i += 3) {
    const k = owner[index[i]]
    const tri = index.slice(i, i + 3)
    assert(tri.every(j => owner[j] === k))
    faces[k].push(tri.map(j => j - start[k]))
  }
  return start.map((s, i) => {
    const item = piece(points.slice(s, start[i + 1]), faces[i])
    validate(name, item, mesh, s)
    return item
  })
}

export function model(seed, detail) {
  const raw = specimen(seed, detail)
  const total = Object.values(raw).reduce((acc, m) => acc + m.index.length / 3, 0)
  assert(detail ? total >= 10000 && total <= 30000 : total < 4000)
  const wood = parts('wood', raw.wood)
  const fruit = parts('fruit', raw.fruit)
  const leaves = parts('leaves', raw.leaves)
  const box = bounds([...wood, ...leaves, ...fruit].flatMap(part => part.points))
  assert(box[1] === 0 && box[4] > .96 && box[4] < 1.01)
  assert(wood[0].points.some(p => p.every(v => v === 0)))
  assert.equal(leaves.length, 206)
  return { wood, fruit, leaves, total }
}

export function turn(leaf, degrees) {
  if (!degrees) return leaf
  const [x, , z] = leaf.points[0]
  const a = degrees * Math.PI / 180, c = Math.cos(a), s = Math.sin(a)
  const points = leaf.points.map(([u, v, w]) => [
    x + c * (u - x) + s * (w - z), v, z + c * (w - z) - s * (u - x),
  ])
  return piece(points, leaf.faces)
}

export function contacts(model, degrees, epsilon = 1e-7) {
  const pairs = []
  for (const [i, initial] of model.leaves.entries()) {
    const leaf = turn(initial, degrees)
    for (const [j, fruit] of model.fruit.entries()) {
      if (!overlap(leaf.box, fruit.box)) continue
      const p = leaf.points[0], q = leaf.points.at(-1)
      const tip = inside(q, fruit)
      const chord = fruit.tris.some(f => hit(p, q, f, epsilon) === 1)
      const cut = crossing(leaf, fruit, epsilon)
      pairs.push({ i, j, tip, chord, cut })
    }
  }
  return pairs
}

export function supports(model) {
  const { wood, fruit, leaves } = model
  const scaffold = 1 + 7 + 25
  assert([scaffold + fruit.length, scaffold + 2 * fruit.length].includes(wood.length))
  const connected = new Set([wood[0]])
  for (const from of connected) {
    for (const part of wood) {
      if (!connected.has(part) && crossing(from, part)) connected.add(part)
    }
  }
  const detached = wood.map((p, i) => connected.has(p) ? -1 : i).filter(i => i >= 0)
  const missing = []
  for (const [i, leaf] of leaves.entries()) {
    if (!wood.some(section => inside(leaf.points[0], section))) missing.push(i)
    assert(!fruit.some(f => inside(leaf.points[0], f)), 'leaf originates inside the rind')
  }
  let fruitOff = 0
  for (const [i, f] of fruit.entries()) {
    if (!crossing(f, wood[scaffold + i])) fruitOff++
    assert(!fruit.slice(0, i).some(g => crossing(f, g)), 'crossing fruit skins')
  }
  return { missing, fruitOff, detached }
}
