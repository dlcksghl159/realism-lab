/** One unscaled, joint-driven root per guard. Inverse bind transforms are in metres. */
import { Matrix4 } from 'three'
import { Asset } from './binary.mjs'
import { addGuards, character } from './skin-geometry.mjs'
import { keys, reduce, around } from './skin-tracks.mjs'
import { select } from './skin-box.mjs'
import { grid } from './skin-fit.mjs'
import { names, kit, capture, model, motion, rate, probes } from './skin-source.mjs'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
function attach(asset, m, tag, mesh) {
  const { joints, parents, rests } = m.spec
  const inverse = []
  const local = []
  const bone = []
  for (const [j, name] of joints.entries()) {
    const parent = parents[j]
    const point = rests[j].map((x) => x * 0.001)
    const p = point.map((x, i) => x - (rests[parent]?.[i] ?? 0) * 0.001)
    local.push(p)
    inverse.push(...new Matrix4().makeTranslation(...point.map((x) => -x)).toArray())
    bone.push(asset.push('nodes', { name: tag + '_' + name, translation: p }))
    if (parent < 0) asset.root(bone[j])
    else {
      const node = asset.json.nodes[bone[parent]]
      node.children ??= []
      node.children.push(bone[j])
    }
  }
  const skin = asset.push('skins', {
    name: tag + ' rig',
    joints: bone,
    skeleton: bone[0],
    inverseBindMatrices: asset.accessor(Float32Array.from(inverse), 'MAT4'),
  })
  asset.root(asset.push('nodes', { name: tag + '_coat', mesh, skin }))
  return { local, bone }
}
function animate(asset, action, rig, track) {
  const { ticks, rows } = track
  const first = ticks[0]
  const seconds = Float32Array.from(ticks, (t) => (t - first) / rate)
  assert(seconds.every((t, i) => !i || t > seconds[i - 1]))
  const input = asset.accessor(seconds, 'SCALAR', { range: true })
  const { local, bone } = rig
  let tracks = 0
  for (let i = 0; i < bone.length; i++) {
    for (const [channel, path, type] of [
      ['p', 'translation', 'VEC3'],
      ['q', 'rotation', 'VEC4'],
    ]) {
      const base = channel === 'p' ? local[i] : [0, 0, 0, 1]
      const buffer = new Float32Array(seconds.length * base.length)
      let changed = false,
        prev = base
      for (let j = 0; j < seconds.length; j++) {
        let a = rows[j][i][channel]
        if (channel === 'q' && a.reduce((s, x, k) => s + x * prev[k], 0) < 0) a = a.map((x) => -x)
        if (!changed && a.some((v, k) => Math.abs(v - base[k]) > 1e-8)) changed = true
        buffer.set(a, j * base.length)
        prev = a
      }
      if (!changed) continue
      const output = asset.accessor(buffer, type)
      const sampler = action.samplers.push({ input, output, interpolation: 'LINEAR' }) - 1
      action.channels.push({ sampler, target: { node: bone[i], path } })
      tracks++
    }
  }
  return { samples: seconds.length, tracks }
}
export async function prepare() {
  const m = await model()
  const pieces = await character(m)
  const marks = probes(m).map(({ name, index, source, tolerance }) => {
    const piece = pieces.findIndex((a) => a.source.includes(index))
    assert(piece !== -1)
    const a = pieces[piece],
      vertex = a.source.indexOf(index)
    return { name, index, source, piece, vertex, material: a.name, tolerance }
  })
  return { m, pieces, marks }
}
export async function create(gear, sides, title) {
  const asset = new Asset(title)
  const mesh = await addGuards(asset, gear.pieces)
  const rigs = sides.map((i) => attach(asset, gear.m, names[i], mesh(names[i], i)))
  const actions = []
  function add(name, tracks) {
    const action = { name, channels: [], samplers: [] }
    const offset = asset.offset
    const summary = tracks.map((track, i) => animate(asset, action, rigs[i], track))
    asset.push('animations', action)
    actions.push({ name, summary, bytes: asset.offset - offset })
  }
  return { asset, add, actions }
}
export async function pair(gear, end, limits, markers = false) {
  const { ticks, events, snaps, inputs } = capture(end, 'inset')
  const marks = select(gear.m, markers ? 'manual' : 'box')
  const tracks = limits.map(() => [])
  for (const i of [0, 1]) {
    const u = motion(gear.m, ticks, i)
    const samples = grid(gear.m, u, 0, end, markers ? 16 : 32, marks)
    for (const [k, lim] of limits.entries()) {
      const idx = reduce(samples, around(events.map((r) => r.wall)), lim)
      tracks[k].push(keys(samples, idx))
    }
  }
  const out = []
  for (const [k, lim] of limits.entries()) {
    const { asset, add, actions } = await create(gear, [0, 1], 'The Lacquer Court')
    const tag = lim < 1 ? 'exchange' : 'rate-' + lim
    add('Duel', tracks[k])
    const result = await asset.save(tag + '.glb', kit)
    const meta = { ...result, actions, lim, end, snaps, inputs, events }
    console.log(result, actions[0].bytes, actions[0].summary)
    await writeFile(new URL(tag + '.json', kit), JSON.stringify(meta) + '\n')
    out.push(meta)
  }
  return out
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(kit, { recursive: true })
  const gear = await prepare()
  const cases = process.argv.includes('--controls') ? [30, 60, 120, 240, 0.55] : [0.55]
  const end = process.argv.includes('--fit') ? 600 : 794
  await writeFile(new URL('probes.json', kit), JSON.stringify(gear.marks) + '\n')
  await pair(gear, end, cases, process.argv.includes('--markers'))
}
