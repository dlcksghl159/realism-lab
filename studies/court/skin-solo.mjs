/** In-place motion set. Algebraic anticipation and holds, with both feet planted. */
import { prepare, create } from './skin-asset.mjs'
import { actions, pointAt } from '../../web/court/motion.js'
import { poses } from '../../web/court/poses.js'
import { neutralFeet, handInFrame, chain, upper } from '../../web/court/rig.js'
import { gloveTurn } from '../../web/court/grip.js'
import { select } from './skin-box.mjs'
import { grid } from './skin-fit.mjs'
import { keys, reduce, around } from './skin-tracks.mjs'
import { motion, kit, names, rate } from './skin-source.mjs'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

function rest(t) {
  const pulse = Math.sin((t * Math.PI) / 120)
  const p = poses.ready.slice()
  for (const [i, d] of [
    [0, 0.006],
    [2, 0.025],
    [5, 0.015],
    [9, 0.016],
    [12, 0.051],
    [15, 0.044],
  ])
    p[i] += pulse * d
  return p
}
export function moves() {
  const clips = [
    { name: 'Breathe', end: 240, sample: rest, loop: true, markers: { inhale: 60, exhale: 180 } },
  ]
  for (const [key, name] of Object.entries({
    ward: 'Guard',
    slash: 'Cut',
    cross: 'Cross',
    high: 'Overhead',
    hurt: 'Reel',
    salute: 'Salute',
  })) {
    const { start, peak, end, lock, signal, finish, sample } = actions[key]
    clips.push({
      name,
      end: finish,
      sample,
      markers: Object.fromEntries(
        Object.entries({ start, peak, end, lock, signal }).filter(([, n]) => n !== undefined),
      ),
    })
  }
  // The ward and counter have different entry poses. Hand off at the held guard and shook poses.
  clips.push({
    name: 'Riposte',
    end: 14 + actions.counter.finish,
    sample: (t) =>
      t < 7
        ? actions.ward.sample(t)
        : t < 14
          ? actions.answer.sample(t - 7)
          : actions.counter.sample(t - 14),
    markers: { guard: 7, counter: 14, start: 22, peak: 31, end: 38 },
  })
  clips.push({
    name: 'Bow',
    end: 204,
    markers: { bow: 52, rise: 152 },
    sample: (t) => actions.bow.sample(t <= 152 ? t : 204 - t),
  })
  return clips
}
export function frames({ name, sample, end }) {
  const root = { x: 0, z: 0, yaw: 0 }
  const ticks = []
  for (let i = 0; i <= end; i++) {
    const pose = sample(i),
      previous = ticks.at(-1)?.[0]
    const twist = gloveTurn(
      pose,
      previous ? handInFrame(previous) : null,
      (j) => sample(Math.min(i + j, end)),
      upper,
      chain,
    )
    const flex = name === 'Breathe' ? 0.062 * Math.sin((i * Math.PI) / 120) : 0
    const f = {
      ...root,
      weapon: pointAt(root, pose),
      pose,
      twist,
      feet: neutralFeet,
      bend: true,
      flex,
      moving: [false, false],
      lockFloor: true,
      age: i,
    }
    ticks.push([f])
  }
  return ticks
}
export function action(m, clip, marks = select(m, 'box'), extent = 32) {
  const move = motion(m, frames(clip), 0)
  const samples = grid(m, move, 0, clip.end, extent, marks)
  const k = reduce(samples, around(Object.values(clip.markers)), 0.55)
  const result = keys(samples, k)
  const a = samples.test.at(0),
    b = samples.test.at(samples.times.length - 1)
  const seam = Math.max(...a.map((p, i) => Math.hypot(...p.map((x, j) => x - b[i][j]))))
  return { clip, move, result, seam }
}
async function bake() {
  const gear = await prepare()
  const before = process.argv.includes('--markers')
  const marks = select(gear.m, before ? 'manual' : 'box')
  const set = moves().map((c) => action(gear.m, c, marks, before ? 16 : 32))
  for (const item of set) console.log(item.clip.name, item.seam, item.result.ticks.length)
  for (const [i, name] of names.entries()) {
    const { asset, add, actions: motions } = await create(gear, [i], name)
    for (const { clip, result } of set) add(clip.name, [result])
    const masks = new Map()
    for (const anim of asset.json.animations) {
      const paths = anim.channels.map((c) => c.target.node + ':' + c.target.path).join(' ')
      if (!masks.has(paths)) masks.set(paths, [])
      masks.get(paths).push(anim.name)
    }
    const key = name.toLowerCase()
    const file = await asset.save(key + '.glb', kit)
    console.log(
      file,
      [...masks.values()],
      motions.map((q) => q.summary[0].tracks),
    )
    const clips = set.map(({ clip, seam }, j) => ({ ...clip, seam, ...motions[j] }))
    await writeFile(new URL(key + '.json', kit), JSON.stringify({ ...file, clips, rate }) + '\n')
    assert(file.triangles === 187306 && file.vertices === 125737)
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await bake()
