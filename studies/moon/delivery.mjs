/** Replay the actual multi-action file. Units at the probes are millimetres. */
import { Vector3 } from 'three'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { loaded, work } from './reader.mjs'
import { shapes, pairings } from './surface.mjs'
import { legs } from './tripod.mjs'
import { actions, kitLevels, speed, action } from './kit.mjs'
import { names, points } from './strip.mjs'

const selectors = new Set(pairings.flatMap((p) => [p.a, p.b]))
const fixed = ({ family: f }) => ['case', 'pin', 'opposite'].includes(f)
const mark = (obj, v = [0, 0, 0]) =>
  new Vector3(...v).multiplyScalar(0.01).applyMatrix4(obj.matrixWorld).multiplyScalar(1000)
const round = (x) => Math.round(x * 1e6) / 1e6
const path = (key, dense) => new URL(key + (dense ? 'Dense' : '') + '.glb', work)

function probes(objs) {
  const bind = {}
  const set = {}
  for (const k of selectors) {
    bind[k] = mark(objs[k]).multiplyScalar(0.1).toArray()
    set[k] = objs[k]
  }
  const lists = legs.map((leg) => ({ parts: names(leg.name), probe: points(leg, bind), hip: leg.hip }))
  return { lists, set }
}

function track(record, state, kind, lists, nodes, n, first, last, ref) {
  const pose = []
  let peak = 0,
    joint = 0,
    slip = 0,
    height = 0,
    seam = 0,
    plants = 0
  const tick = Math.min(n >> 3, state.length - 2)
  for (const [j, chain] of lists.entries()) {
    const [top, base, shoe] = chain.parts.map((k) => nodes[k])
    const [p, q, r] = chain.probe
    const knee = mark(top, p.points[0]),
      ankle = mark(base, q.points[0])
    const pad = mark(shoe, r.points[0]),
      toe = mark(shoe, r.points[1])
    const hip = mark(nodes.Body, chain.hip)
    joint = Math.max(
      joint,
      knee.distanceTo(mark(base)),
      ankle.distanceTo(mark(shoe)),
      hip.distanceTo(mark(top)),
    )
    const u = state[tick].feet[j],
      v = state[tick + 1].feet[j]
    if (u.planted && v.planted && u.goal.every((x, i) => x === v.goal[i])) {
      slip = Math.max(
        slip,
        Math.hypot(pad.x - 10 * u.goal[0], pad.z - 10 * (v.goal[2] + (speed(kind) * n) / 960)),
      )
      height = Math.max(height, Math.abs(pad.y))
      plants++
    }
    pose.push(knee, ankle, pad, toe)
  }
  if (!n) first.push(...pose)
  for (const [j, v] of pose.entries()) {
    if (ref) peak = Math.max(peak, v.distanceTo(ref[n][j]))
    if (last && speed(kind)) seam = Math.max(seam, v.distanceTo(first[j]))
  }
  record.push([plants, ...[peak, joint, slip, height, seam].map(round)])
  return pose
}

async function evaluate(key, dense) {
  const table = []
  const original = await loaded(path(key, dense))
  const { lists, set } = probes(original.nodes)
  const tree = shapes(original, Object.values(set))
  assert.equal(tree.triangles, [33524, 102516, 199752][kitLevels.indexOf(key)])
  assert.deepEqual(
    original.model.animations.map((a) => a.name),
    actions,
  )
  for (const k of actions) {
    const reader = await loaded(path(key, dense), k)
    const state = action(k)
    const limit = (state.length - 1) * 8
    assert.equal(Math.round(reader.animation.duration * 960), limit)
    const samples = [],
      hits = [],
      first = []
    const locator = key + '-' + k
    if (dense) archive[locator] = []
    for (let n = 0; n <= limit; n++) {
      const nodes = reader.sample(n / 960)
      const ref = dense ? null : archive[locator]
      const pose = track(samples, state, k, lists, nodes, n, first, n === limit, ref)
      if (dense) archive[locator].push(pose)
      if (n % 4 === 0) {
        const failures = tree.check(nodes, 100, false, k === 'Wake' || n === 0 ? null : (o) => !fixed(o))
        if (failures.length) hits.push([n, failures])
      }
    }
    const peaks = samples.reduce((agg, r) => r.map((n, i) => Math.max(n, agg[i])), samples[0])
    console.log(key, dense, k, hits.length, peaks.slice(1).join(' '), hits[0]?.[1].slice(0, 2))
    table.push({ k, samples, hits })
  }
  return { key, dense, triangles: tree.triangles, sha256: original.sha256, bytes: original.bytes, table }
}
const archive = {}
const results = []
for (const key of kitLevels) {
  for (const dense of [true, false]) results.push(await evaluate(key, dense))
}
const raw = Buffer.from(JSON.stringify({ pairings, results }) + '\n')
const file = new URL('delivery-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
else if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Delivery check changed')
