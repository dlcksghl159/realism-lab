/** Evaluate the exact exported positions and joint weights for every original vertex.
 * Group by weights so an affine palette need only be blended once per group and pose. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { prepare } from './skin-asset.mjs'
import { parse } from './skin-poses.mjs'
import { digest } from './binary.mjs'
import { motion, kit, capture } from './skin-source.mjs'
import { moves, frames } from './skin-solo.mjs'
import assert from 'node:assert/strict'

function groups(gear, doc, array) {
  const m = gear.m
  const { links, position } = m.geometry.attributes
  const { joints } = m.spec
  const map = new Map(),
    seen = new Set()
  let bias = 0
  const strict = ['footR', 'footL', 'sword']
  for (const [piece, { source, indices }] of gear.pieces.entries()) {
    const mesh = doc.meshes[0].primitives[piece]
    const coords = array(mesh.attributes.POSITION),
      ids = array(mesh.attributes.JOINTS_0),
      weights = array(mesh.attributes.WEIGHTS_0)
    assert.deepEqual(array(mesh.indices), indices)
    assert.equal(source.length * 3, coords.length)
    for (const [k, v] of source.entries()) {
      const a = ids[4 * k],
        b = ids[4 * k + 1],
        w = weights[4 * k + 1]
      const j1 = links.getX(v),
        j2 = links.getY(v),
        other = links.getZ(v)
      assert.equal(255 - w, weights[4 * k])
      assert.equal(w <= 127, true)
      assert.equal(a, other > 127 ? j2 : j1)
      assert.equal(b, w ? (other > 127 ? j1 : j2) : 0)
      assert.equal(w, Math.min(255 - other, other))
      const s = [position.getX(v) * m.scale, position.getY(v) * m.scale, position.getZ(v) * m.scale]
      const q = coords.subarray(3 * k, 3 * k + 3)
      assert(q.every((x, j) => x === Math.fround(s[j])))
      bias = Math.max(bias, Math.hypot(q[0] - s[0], q[1] - s[1], q[2] - s[2]))
      if (seen.has(v)) continue
      seen.add(v)
      const key = [a, b, w].join('-')
      const test = strict.includes(joints[a]) || (!!w && strict.includes(joints[b]))
      if (!map.has(key)) map.set(key, { a, b, w: w / 255, label: joints[a], test, s: [], q: [], id: [] })
      const item = map.get(key)
      item.s.push(...s)
      item.q.push(...q)
      item.id.push(v)
    }
  }
  assert.equal(seen.size, links.count)
  const points = Array.from(map.values(), (g) => ({
    ...g,
    s: Float64Array.from(g.s),
    q: Float64Array.from(g.q),
    id: Uint32Array.from(g.id),
  }))
  return { points, bias, vertices: seen.size }
}
function blend(src, offset, a, b, w, dst) {
  for (let j = 0; j < 12; j++) {
    const p = src[offset + a * 12 + j]
    dst[j] = p + (src[offset + b * 12 + j] - p) * w
  }
}
function scan({ s, q, id }, a, b, limit, badAt, maxFor) {
  let worst = -1,
    index = -1,
    count = 0
  for (let i = 0, j = 0; i < id.length; i++, j += 3) {
    const x = s[j],
      y = s[j + 1],
      z = s[j + 2],
      u = q[j],
      v = q[j + 1],
      w = q[j + 2]
    const dx = a[0] * x + a[1] * y + a[2] * z + a[3] - (b[0] * u + b[1] * v + b[2] * w + b[3])
    const dy = a[4] * x + a[5] * y + a[6] * z + a[7] - (b[4] * u + b[5] * v + b[6] * w + b[7])
    const dz = a[8] * x + a[9] * y + a[10] * z + a[11] - (b[8] * u + b[9] * v + b[10] * w + b[11])
    const d = dx * dx + dy * dy + dz * dz
    if (d > limit) {
      count++
      badAt[id[i]] = 1
    }
    if (d > worst) {
      worst = d
      index = id[i]
    }
    if (d > maxFor[id[i]]) maxFor[id[i]] = d
  }
  return { worst, index, count }
}
const mm = (d) => Number((Math.sqrt(d) * 1000).toFixed(6))
function pack(bones, out) {
  let k = 0
  for (const a of bones) for (const j of [0, 4, 8, 12, 1, 5, 9, 13, 2, 6, 10, 14]) out[k++] = a[j]
}
function check(pairs, palette, index, raw, imported) {
  let max = 0
  for (const { id, s, q, a, b, w } of pairs) {
    for (let j = 0; j < 3; j++) {
      const row = (matrix, coords, from, k) =>
        matrix[from + k * 12 + j * 4] * coords[0] +
        matrix[from + k * 12 + j * 4 + 1] * coords[1] +
        matrix[from + k * 12 + j * 4 + 2] * coords[2] +
        matrix[from + k * 12 + j * 4 + 3]
      const x = row(palette.source, s, 0, a) * (1 - w) + row(palette.source, s, 0, b) * w
      const y =
        row(palette.target, q, palette.base, a) * (1 - w) + row(palette.target, q, palette.base, b) * w
      max = Math.max(
        max,
        Math.abs(raw[3 * (index + id) + j] - x),
        Math.abs(imported[3 * (index + id) + j] - y),
      )
    }
  }
  return max
}
function summary() {
  return { checks: 0, worst: -1, failed: 0, badSamples: 0 }
}
function record(stats, v, g, info) {
  stats.checks += g.id.length
  stats.failed += v.count
  if (v.worst > stats.worst)
    Object.assign(stats, {
      worst: v.worst,
      peak: mm(v.worst),
      index: v.index,
      group: g.label,
      at: info.t,
      clip: info.clip,
      side: info.side,
    })
}

export async function sweep(solo = false, fresh = false, cut = false) {
  const key = solo ? 'heron' : 'exchange'
  const tag = key + '-' + (fresh ? 'more' : 'sample') + '-bones'
  const folder = process.argv.includes('--archive') ? new URL('../seed-kit/', kit) : kit
  const json = async (name) => JSON.parse(await readFile(new URL(name + '.json', folder)))
  const meta = await json(tag)
  const gear = await prepare()
  const file = await readFile(new URL(key + '.glb', folder))
  const data = await readFile(new URL(tag + '.bin', folder))
  assert.equal(digest(file), meta.file)
  assert.equal(digest(data), meta.hash)
  const { doc, array } = parse(file)
  const { points, bias, vertices } = groups(gear, doc, array)
  const source = new Float64Array(35 * 12)
  const actual = new Float64Array(data.buffer, data.byteOffset, data.length / 8)
  const mask = new Uint8Array(vertices)
  const most = new Float64Array(vertices)
  const stats = {
    meta: { file: meta.file, hash: meta.hash, bias, vertices, groups: points.length },
    tight: summary(),
    other: summary(),
    joint: {},
    clips: {},
    agreement: 0,
    checked: 0,
    absolute: summary(),
    seeks: 0,
  }
  const ids = gear.marks.map(({ index }, id) => {
    const g = points.find((v) => v.id.includes(index)),
      i = 3 * g.id.indexOf(index)
    return { id, s: g.s.slice(i, i + 3), q: g.q.slice(i, i + 3), a: g.a, b: g.b, w: g.w }
  })
  const stream = async (name) => {
    const b = await readFile(new URL(name + '.bin', folder))
    return new Float32Array(b.buffer, b.byteOffset, b.length / 4)
  }
  const reference = await stream(solo ? 'solo-ref' : 'reference')
  const posed = await stream(key + '-three')
  const a = new Float64Array(12),
    b = new Float64Array(12)
  const main = await json(solo ? 'solo' : 'playback')
  const lookup = (solo ? main.runs.slice(0, 9) : [main]).map((r) => r.times)
  let from = 0
  const start = Date.now()
  let total = 0
  for (const run of meta.runs) {
    const name = doc.animations[run.index].name
    const ticks = solo ? frames(moves()[run.index]) : capture(794, 'inset').ticks
    const motions = solo
      ? [motion(gear.m, ticks, 0)]
      : [motion(gear.m, ticks, 0), motion(gear.m, ticks, 1)]
    const perClip = (stats.clips[name] = summary())
    const clock = new Map(lookup[run.index].map((t, i) => [t, i + from]))
    from += lookup[run.index].length
    const sampled = new Set()
    for (const t of run.times) {
      const common = t * 8 === Math.round(t * 8) && !sampled.has(t)
      sampled.add(t)
      let bad1 = false,
        bad2 = false
      for (const [side, u] of motions.entries()) {
        const base = total * source.length
        pack(u.palette(t), source)
        if (clock.has(t)) {
          stats.checked += 21
          stats.agreement = Math.max(
            stats.agreement,
            check(
              ids,
              { source, target: actual, base },
              (clock.get(t) * motions.length + side) * 21,
              reference,
              posed,
            ),
          )
        }
        total++
        if (cut && t > 600) continue
        const context = { clip: name, side, t }
        for (const g of points) {
          const { a: i, b: j, w } = g
          blend(source, 0, i, j, w, a)
          blend(actual, base, i, j, w, b)
          const v = scan(g, a, b, g.test ? 1e-6 : 4e-6, mask, most)
          if (v.count) {
            if (g.test) bad1 = true
            else bad2 = true
          }
          assert(v.worst >= 0)
          const part = (stats.joint[g.label] ??= summary())
          record(part, v, g, context)
          record(perClip, v, g, context)
          if (common) record(stats.absolute, v, g, context)
          record(g.test ? stats.tight : stats.other, v, g, context)
        }
      }
      if (cut && t > 600) continue
      if (bad1) stats.tight.badSamples++
      if (bad2) stats.other.badSamples++
      if (common && (bad1 || bad2)) stats.absolute.badSamples++
      if (bad1 || bad2) perClip.badSamples++
      stats.seeks++
      if (stats.seeks % 3000 === 0) console.log(stats.seeks, (Date.now() - start) / 1e3)
    }
  }
  assert.equal(actual.length, total * source.length)
  assert(stats.agreement < 0.000001 && stats.checked > 100000)
  for (const part of Object.values(stats.joint)) {
    delete part.badSamples
    delete part.worst
  }
  for (const part of [stats.tight, stats.other, stats.absolute, ...Object.values(stats.clips)])
    delete part.worst
  stats.failedVertices = mask.reduce((s, x) => s + x, 0)
  most.sort()
  stats.tails = [0.5, 0.9, 0.95, 0.99, 0.999].map((q) => mm(most[Math.ceil(q * vertices) - 1]))
  console.log(stats.tight, stats.other, stats.failedVertices, stats.agreement, stats.tails)
  return stats
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const first = process.argv.includes('--cut')
  const solo = process.argv.includes('--solo')
  const fresh = process.argv.includes('--fresh')
  const key = (solo ? 'single' : 'pair') + (first ? '-fit' : '') + (fresh ? '-more' : '')
  const result = await sweep(solo, fresh, first)
  const file = new URL(
    'skin-surface-' + key + '.json',
    process.argv.includes('--write') ? import.meta.url : kit,
  )
  await writeFile(file, JSON.stringify(result) + '\n')
}
