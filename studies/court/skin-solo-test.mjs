/** Verify the standalone motions and interrupt each one at different ages. */
import { moves, frames } from './skin-solo.mjs'
import { inspect } from './skin-three.mjs'
import { json, parse } from './skin-poses.mjs'
import { kit, model, motion, rate } from './skin-source.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { digest } from './binary.mjs'
import assert from 'node:assert/strict'
const meta = await json('playback')
const m = await model()
const clips = moves()
const { doc, array } = parse(await readFile(new URL('heron.glb', kit)))
const work = clips.map((clip, index) => {
  const f = doc.animations[index]
  assert.equal(clip.name, f.name)
  assert.equal(f.channels.length, 40)
  const ticks = new Set(Array.from({ length: 8 * clip.end + 1 }, (_, i) => i / 8))
  const keys = Array.from(array(f.samplers[0].input), (t) => Math.round(t * rate * 16) / 16)
  for (const [i, x] of keys.entries()) {
    ticks.add(x)
    if (i > 0)
      for (const portion of [0.173, 0.491, 0.817]) ticks.add(keys[i - 1] + (x - keys[i - 1]) * portion)
  }
  return {
    move: motion(m, frames(clip), 0),
    name: clip.name,
    index,
    times: [...ticks].sort((a, b) => a - b),
  }
})
const runs = work.map(({ name, index, times }) => ({ name, index, times }))
const marks = meta.actors[0].probes
// Each source motion to every other one including itself. Seek after switching.
for (const source of clips.keys())
  for (const target of clips.keys()) {
    const s = clips[source],
      d = clips[target]
    const age = s.end * (target % 3 === 2 ? 1 : target % 3 === 1 ? 0.41 : 0.83)
    runs.push(
      { name: s.name, index: source, times: [age] },
      { name: d.name, index: target, times: [0, d.end * 0.45, d.end, 0] },
    )
  }
const total = runs.reduce((count, r) => count + r.times.length, 0)
const samples = new Float32Array(total * marks.length * 3)
let j = 0
for (const { index, times } of runs)
  for (const t of times) {
    samples.set(work[index].move.skin(t, marks).flat(), j * marks.length * 3)
    j++
  }
const ref = Buffer.from(samples.buffer)
await writeFile(new URL('solo-ref.bin', kit), ref)
const book = { rate, runs, total, reference: digest(ref) }
await writeFile(new URL('solo.json', kit), JSON.stringify(book) + '\n')
console.log(total, marks.length * total)
await inspect(async (p) => {
  for (const actor of meta.actors) {
    const tag = actor.name.toLowerCase()
    const header = await p.evaluate((name) => studio.read(name), tag)
    assert.deepEqual(
      header.animations.map((c) => c.name),
      clips.map((c) => c.name),
    )
    assert.equal(header.triangles, 187306)
    assert.equal(header.joints, 35)
    assert.equal(header.vertices, 125737)
    const data = await p.evaluate(
      ({ actor, runs, rate }) =>
        runs.map(({ index, times }) => studio.record({ rate, actors: [actor], times }, index)),
      { actor, runs, rate },
    )
    const bytes = Buffer.concat(data.map((v) => Buffer.from(v, 'base64')))
    assert.equal(bytes.length, ref.length)
    console.log(tag, digest(bytes))
    await writeFile(new URL(tag + '-three.bin', kit), bytes)
  }
})
