/** Body-relative self contact plus world-space shoe overlap. Positions in cm. */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { controller } from '../../web/moon/walker.js'
import { Clockwork, present, snapshot } from '../../web/moon/clockwork.js'
import { schedule } from './paths.mjs'
import { legs } from './tripod.mjs'
import { toe, cases, overlap, local } from './corner.mjs'
import { fixtureModel, pairings } from './surface.mjs'

const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]))
const q = (x) => Math.round(1e6 * x) / 1e6
const clip = [
  [72, 0, -12],
  [72, 12, 0],
  [80, 0, 6],
  [64, -12, 0],
  [36, 12, 0],
  [60, 0, 0],
].flatMap(([n, x, z]) => Array.from({ length: n }, () => [x, z]))

export function starting(seed, cadence, shift, boxes = null) {
  const { yaw, commands } = seed ? schedule(seed, 1, 120) : { yaw: 0, commands: clip }
  const root = { x: 0, z: 0, yaw, v: [0, 0] }
  const c = controller(legs, root, boxes ?? (seed ? cases : []), {
    cadence,
    shift,
    first: seed % 2,
    toe,
  })
  return { ...c, commands }
}

export function replay(seed, cadence, shift, visit) {
  const { root, rig, commands, advance } = starting(seed, cadence, shift)
  let previous = snapshot(root, rig.feet)
  const base = []
  const hits = [],
    clamps = [],
    inside = []
  let bad = 0,
    failed = 0,
    reach = 0,
    knee = 0,
    swing = 0,
    shoe = 0
  function sample(pose, i) {
    const list = visit(pose, i)
    if (list.length) hits.push([i, list])
    let gap = 0,
      depth = 0
    for (const [j, f] of pose.feet.entries()) {
      if (f.planted && f.limited) gap = Math.max(gap, 10 * dist(f.foot, f.goal))
      if (seed) depth = Math.max(depth, overlap(f, j).depth * 10)
    }
    if (gap > 0) clamps.push(i)
    if (depth > 0.1) inside.push(i)
    reach = Math.max(reach, gap)
    shoe = Math.max(shoe, depth)
  }
  sample(previous, 0)
  for (const [i, request] of commands.entries()) {
    const bank = rig.phase
    const { move, failures } = advance(request)
    bad += Number(move.blocked || move.exhausted)
    failed += Number(failures > 0)
    base.push([root.x, root.z, root.yaw])
    const next = snapshot(root, rig.feet)
    sample(present(legs, previous, next, 0.5), 2 * i + 1)
    sample(next, 2 * i + 2)
    for (const [j, f] of next.feet.entries()) {
      const prev = previous.feet[j]
      knee = Math.max(knee, 120 * dist(local(root, f.knee), local(previous, prev.knee)))
      if (legs[j].phase === bank && (!f.planted || rig.landed === bank))
        swing = Math.max(swing, 120 * dist(f.foot, prev.foot))
    }
    previous = next
  }
  return {
    seed,
    cadence,
    shift,
    poses: 2 * commands.length + 1,
    trace: createHash('sha256').update(JSON.stringify(base)).digest('hex'),
    bad,
    failed,
    clamps,
    inside,
    shoe: q(shoe),
    reach: q(reach),
    hits,
    knee: q(knee),
    swing: q(swing),
  }
}

export async function inspector(level = 2) {
  const { pivots, check } = await fixtureModel(level)
  const rig = new Clockwork(pivots, legs)
  let fixed
  const train = []
  const unmoved = ({ family: k }) => k === 'case' || k === 'pin' || k === 'opposite'
  const parts = (o) => !unmoved(o) && o.family !== 'train'
  function sample(state, i) {
    const t = i / 240
    rig.pose(state, { wind: t, time: t }).updateMatrixWorld(true)
    if (!fixed) fixed = check(rig.parts, 1, true, unmoved)
    if (!train[i]) train[i] = check(rig.parts, 1, true, (o) => o.family === 'train')
    const bad = check(rig.parts, 1, true, parts)
    return train[i].length || fixed.length ? [...fixed, ...train[i], ...bad].sort((a, b) => a - b) : bad
  }
  function open(shift) {
    const { root, rig: rest } = starting(0, 20, shift)
    const state = snapshot(root, rest.feet)
    const hits = []
    for (let i = 0; i <= 240; i++) {
      const t = i / 240
      rig.pose(state, { wind: t, time: t, open: t }).updateMatrixWorld(true)
      const bad = check(rig.parts, 1, true)
      if (bad.length) hits.push([i, bad])
    }
    return { shift, hits }
  }
  return { sample, open }
}

const shifts = [0, 0.2, 0.4]
async function main() {
  const seeds = [0, ...Array.from({ length: 36 }, (_, i) => 985 + i)]
  const configs = seeds.flatMap((seed) => [20, 24, 30].flatMap((c) => shifts.map((x) => [seed, c, x])))
  const n = 4
  const runs = []
  const opening = []
  await Promise.all(
    Array.from(
      { length: n },
      (_, id) =>
        new Promise((resolve, reject) => {
          const thread = new Worker(new URL(import.meta.url), {
            workerData: {
              id,
              cases: configs.filter((_, i) => i % n === id),
            },
          })
          thread.on('message', (m) => {
            if (m.open) opening.push(m.open)
            else {
              runs[m.index * n + id] = m.data
              const v = m.data
              console.log(
                id,
                v.seed,
                v.cadence,
                v.shift,
                v.hits.length,
                v.clamps.length,
                v.inside.length,
              )
            }
          })
          thread.on('exit', (code) => (code ? reject(Error('worker ' + code)) : resolve()))
          thread.on('error', reject)
        }),
    ),
  )
  opening.sort((a, b) => a.shift - b.shift)
  const file = new URL('fore-runs.json.gz', import.meta.url)
  const raw = Buffer.from(JSON.stringify({ pairings, opening, runs }) + '\n')
  if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
  else if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Replay changed')
}
if (!isMainThread && workerData?.cases) {
  const tool = await inspector()
  for (const [index, trial] of workerData.cases.entries())
    parentPort.postMessage({ index, data: replay(...trial, tool.sample) })
  if (workerData.id < 3) parentPort.postMessage({ open: tool.open(shifts[workerData.id]) })
} else if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
