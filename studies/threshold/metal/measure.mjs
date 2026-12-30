// Read-only. Run with the repository's installed three dependency.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Matrix4, REVISION, Vector3 } from 'three'
import { cart } from '../../../web/glass/cart.mjs'
import { SIGN_Y } from '../../../web/glass/lens.mjs'
import { house, sign } from '../../../web/glass/house.mjs'
import { GOLD, PATINA, WALL } from '../../../web/glass/mill.mjs'
import { FIRST_LATE, LAST_EARLY, TO_WIDE, nearest } from '../../../web/glass/motion.mjs'

assert.equal(REVISION, '180')
const { abs, fround: f, min, max, PI } = Math
const side = x => x < 0 ? 'L' : 'R'
const near = (x, y) => assert.ok(abs(x - y) < 2e-12, [x, y].join(' vs '))
const points = mesh => {
  const p = mesh.geometry.attributes.position
  assert.ok(p.array instanceof Float32Array)
  return Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i))
}

// Keep every triangle whose bounds meet the sweep region, including vegetation.
// Validate the three rectangular faces in reach on each side of each jamb.
const away = (x, y, z, l, h) => min(x, y, z) > h || max(x, y, z) < l
const unique = values => [...new Set(values)].sort((x, y) => x - y)
function doorway(low) {
  const group = house(undefined, low), faces = new Map()
  group.updateMatrixWorld(true)
  for (const mesh of group.children) {
    assert.ok(mesh.matrixWorld.equals(new Matrix4()))
    const { attributes: { position: p, kind }, index: { array: ids } } = mesh.geometry
    for (let i = 0; i < ids.length; i += 3) {
      const a = ids[i], b = ids[i + 1], c = ids[i + 2]
      if (away(p.getX(a), p.getX(b), p.getX(c), -.634, .634) ||
          away(p.getY(a), p.getY(b), p.getY(c), .60, 1.35) ||
          away(p.getZ(a), p.getZ(b), p.getZ(c), -3.65, 3.65)) continue
      const tag = kind.getX(a), sign = Math.sign(p.getX(a)), key = [tag, sign].join('/')
      if (!faces.has(key)) faces.set(key, [])
      faces.get(key).push([a, b, c].map(j => {
        assert.equal(kind.getX(j), tag)
        return [p.getX(j) * sign, p.getY(j), p.getZ(j)]
      }))
    }
  }
  assert.equal(faces.size, 6)
  function pair(tag, inner, half) {
    const measured = []
    for (const sign of [-1, 1]) {
      const tris = faces.get([tag, sign].join('/'))
      assert.equal(tris.length, 6)
      const [x, y, z] = [0, 1, 2].map(k => unique(tris.flat().map(v => v[k])))
      assert.ok(x.length === 2 && y.length === 2 && y[0] <= .60 && y[1] >= 1.35)
      assert.deepEqual([x[0], ...z], [inner, -half, half].map(f))
      measured.push([x[0], z[1]])
      for (const [k, d] of [[0, x[0]], [2, z[0]], [2, z[1]]]) {
        const rect = tris.filter(t => t.every(v => v[k] === d))
        assert.equal(rect.length, 2)
        assert.equal(new Set(rect.flat().map(String)).size, 4)
        const shared = rect[0].filter(v => rect[1].some(w => v.every((x, i) => x === w[i])))
        assert.ok(shared.length === 2 && shared[0][1] !== shared[1][1] &&
                  shared[0][2 - k] !== shared[1][2 - k])
      }
    }
    assert.deepEqual(measured[0], measured[1])
    return measured[0]
  }
  pair(PATINA, .633, .0175)
  return [pair(GOLD, .620, .001), pair(WALL, .624, .0225)]
}
const gates = doorway(false)
assert.deepEqual(doorway(true), gates)
for (const turn of [true, false]) assert.ok(points(sign(undefined, turn)).every(v => v.y + SIGN_Y > 1.35))
const truck = cart(), [base, rack, ...tires] = truck.root.children
const local = points(rack), ids = rack.geometry.index.array, kind = rack.geometry.attributes.kind
const a = max(...local.map(v => abs(v.x))), b = max(...local.map(v => abs(v.z)))
assert.deepEqual([local.length, ids.length, a, b], [18768, 49164, f(.6), f(.2)])
assert.ok(Math.hypot(a, b) < f(.633))
assert.ok(points(base).every(v => abs(v.x) < .406))
for (const wheel of tires) {
  assert.ok(points(wheel).every(v => abs(wheel.position.x + v.x) < .406 && Math.hypot(v.y, v.z) < .18))
}
assert.ok(local.every(v => v.y - .174 >= .60 && v.y - .174 + .18 <= 1.35))
const corners = []
for (const u of [-a, a]) for (const v of [-b, b]) {
  const i = ids.find(j => local[j].x === u && local[j].z === v)
  assert.ok(i !== undefined)
  assert.equal(kind.getX(i), PATINA)
  corners.push(local[i])
}

// The arithmetic probe in check.py uses this indexed edge of the left cap.
const next = k => ids[k % 3 === 2 ? k - 2 : k + 1]
assert.ok(ids.some((j, k) => {
  const start = local[j], end = local[next(k)]
  return start.x === -a && end.x === -f(.538) && start.z === b && end.z === b && start.y === end.y
}))

// Use actual world transforms. Check the assumptions used in the offline bound.
function pose(t, press) {
  truck.animate(t, press)
  truck.root.updateMatrixWorld(true)
  const theta = press === null ? 0 : PI / 3 * max(0, min(1, t - press))
  const m = rack.matrixWorld, expected = new Matrix4().makeRotationY(-theta)
  expected.setPosition(0, truck.root.position.y, -t)
  m.elements.forEach((x, i) => near(x, expected.elements[i]))
  return m
}

// For a clipped triangle, a horizontal extremum lies at a vertex or at
// an intersection between an edge and one of the parallel cutting planes.
function scan(t, press, lo, hi) {
  const m = pose(t, press), world = local.map(p => p.clone().applyMatrix4(m))
  let best, right
  function admit(i, j, r) {
    const x = world[i].x + r * (world[j].x - world[i].x)
    const leads = !best || abs(x) > abs(best.x) + 1e-14
    const leadsRight = !right || x > right.x + 1e-14
    if (!leads && !leadsRight) return
    const p = local[i].clone().lerp(local[j], r)
    const point = { x, u: p.x, v: p.z, tag: kind.getX(i) }
    if (leads) best = point
    if (leadsRight) right = point
  }
  const planes = lo === hi ? [lo] : [lo, hi]
  for (let k = 0; k < ids.length; k++) {
    const i = ids[k], j = next(k)
    const z = world[i].z, w = world[j].z
    if (lo - 1e-14 <= z && z <= hi + 1e-14) admit(i, i, 0)
    for (const d of planes) if ((z - d) * (w - d) < 0) admit(i, j,(d - z) / (w - z))
  }
  return { ...best, right }
}

// Generate physical witnesses. Python independently bounds everything in between.
function event(press, lo, hi) {
  let best
  for (const point of corners) {
    const at = t => point.clone().applyMatrix4(pose(t, press))
    const offer = t => {
      const { x, z } = at(t)
      if (lo - 1e-14 <= z && z <= hi + 1e-14 && (!best || abs(x) > abs(best.x) + 1e-14))
        best = { x, t }
    }
    if (press !== null) offer(press + Math.atan2(b, a) * 3 / PI)
    for (const d of new Set([lo, hi])) {
      let l = -1, h = 1
      assert.ok(at(l).z > d && at(h).z < d)
      for (let k = 0; k < 55; k++) {
        const t = (l + h) / 2
        if (at(t).z > d) l = t
        else h = t
      }
      offer((l + h) / 2)
    }
  }
  near(abs(scan(best.t, press, lo, hi).x), abs(best.x))
  return best
}

// Section through the inner wall itself. Record its occupied depth range
// on the left. For this additional shot the left side is the one in question.
const details = ['turn pose at_s front_mm center_mm rear_mm right_center_mm right_x_m right_z_m right_kind z_min_mm z_max_mm']
function insert(name, label, t, press) {
  const [g, h] = gates[0], m = pose(t, press)
  const world = local.map(p => p.clone().applyMatrix4(m)), depth = []
  for (let k = 0; k < ids.length; k++) {
    const i = ids[k], j = next(k)
    const a = world[i], b = world[j], dx = a.x + g
    if (dx === 0 || dx * (b.x + g) < 0) {
      assert.equal(kind.getX(i), PATINA)
      depth.push(dx === 0 ? a.z : a.z + dx * (b.z - a.z) / (a.x - b.x))
    }
  }
  const lo = max(-h, min(...depth)), hi = min(h, max(...depth))
  const span = lo > hi ? ['-', '-'] : [lo, hi].map(z => fmt(z * 1000, 7))
  const sections = [h, 0, -h].map(d => scan(t, press, d, d))
  const cuts = sections.map(r => fmt((g - abs(r.x)) * 1000, 7))
  const r = sections[1].right
  const edge = [fmt((g - r.x) * 1000, 7), fmt(r.u, 12), fmt(r.v, 12), r.tag]
  details.push([name, label, fmt(t, 12), ...cuts, ...edge, ...span].join(' '))
}

const poses = ['turn press_s at_s yaw_deg score_mm'], cuts = [
  'turn section pose_side pose_mm local_x_m local_z_m kind pass_side pass_mm at_s yaw_deg'
]
const fmt = (v, n) => (abs(v) < .5 * 10 ** (-n) ? 0 : v).toFixed(n)
const yaw = () => fmt(-rack.rotation.y * 180 / PI, 8)
for (const [name, press] of [
  ['T37', -37 / 60], ['T38', -38 / 60], ['touch', LAST_EARLY],
  ['early05', LAST_EARLY - .0005], ['early15', LAST_EARLY - .0015],
  ['straight', null], ['wide', -TO_WIDE], ['late05', FIRST_LATE + .0005],
]) {
  const { at, gap, side: measuredSide } = nearest(press)
  pose(at, press)
  poses.push([name, press === null ? '-' : fmt(press, 12), fmt(at, 12), yaw(), fmt(gap * 1000, 7)].join(' '))
  function row(section, [g], lo, hi = lo) {
    const r = scan(at, press, lo, hi), p = event(press, lo, hi)
    const mm = x => fmt((g - abs(x)) * 1000, 7)
    cuts.push([name, section, side(r.x), mm(r.x), fmt(r.u, 12), fmt(r.v, 12), r.tag,
               side(p.x), mm(p.x), fmt(p.t, 12), yaw()].join(' '))
    if (section === 'strip' && ['T37', 'T38', 'early05', 'late05'].includes(name)) {
      insert(name, 'card', at, press)
      insert(name, 'strip', p.t, press)
    }
    if (section === 'line') {
      assert.ok(abs(gap - (g - abs(r.x))) < 1e-6)
      if (name === 'straight' || name === 'wide') assert.equal(measuredSide, 0)
      else assert.equal(measuredSide, Math.sign(r.x))
    }
  }
  row('line', gates[0], 0)
  for (const [i, gate] of gates.entries()) {
    const name = i ? 'wall' : 'strip', h = gate[1]
    row(name + '+', gate, h)
    row(name + '-', gate, -h)
    row(name, gate, -h, h)
  }
}
const files = { 'poses.tsv': poses, 'cuts.tsv': cuts, 'detail.tsv': details }
for (const [name, lines] of Object.entries(files)) {
  const data = lines.join('\n').replaceAll(' ', '\t')
  if (process.argv[2] === '--print') console.log(data)
  else assert.equal(readFileSync(new URL(name, import.meta.url), 'utf8').trimEnd().replaceAll('\r', ''), data)
}
if (process.argv[2] !== '--print') console.log('Glasshouse metal passed, both detail settings and', cuts.length - 1, 'cuts')
