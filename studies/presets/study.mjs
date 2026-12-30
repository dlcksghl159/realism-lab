/** Produce frozen sensor and photo observations. No write without --write. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { shoot, firstTick } from '../../web/sky/rig.mjs'
import { settingPairs } from '../../skills/realism-lab/scripts/setting-pairs.mjs'
const read = (name) => new URL(name, import.meta.url)
const scenes = JSON.parse(readFileSync(read('sky.json')))
const edits = ['blend', 'reserve']
const variants = {
  primary: {},
  early: { shutter: 12 },
  late: { shutter: 30 },
  wide: { gate: 0.5 },
  inside: { inside: true },
  unmarked: { mark: false },
}
const words = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0'))
const coverage = settingPairs(words.map((word) => [...word]))
const plans = {
  single: [0, 1, 2, 4, 8],
  ...Object.fromEntries(coverage.sets.map((set, i) => ['pair' + String(i + 1).padStart(2, '0'), set])),
  full: words.map((word, i) => i),
}
const table = [],
  suites = []
function value(v) {
  if (v === null) return '-'
  if (typeof v === 'boolean') return String(+v)
  if (typeof v === 'number') {
    assert(Number.isFinite(v))
    return String(Number(v.toFixed(10)))
  }
  return v
}
function write(name, rows) {
  const ordered = Object.keys(rows[0])
  const lines = rows.map((r) => ordered.map((k) => value(r[k])).join('\t'))
  const s = [ordered.join('\t'), ...lines, ''].join('\n')
  if (process.argv.includes('--write')) writeFileSync(read(name), s, { flag: 'wx' })
  assert.equal(readFileSync(read(name), 'utf8').replace(/\r\n/g, '\n'), s)
}
for (const [condition, opts] of Object.entries(variants)) {
  const pairs = []
  for (const [index, scene] of scenes.entries()) {
    const id = ['crane', 'vine', 'tide'][index]
    for (const word of words) {
      const sides = {}
      for (const edit of edits) {
        const run = shoot(scene, word, edit, opts)
        const { result: r, pressed, photo, frames } = run
        const reflection = shoot(scene, word, edit, { ...opts, reflect: true })
        for (const key of Object.keys(r)) {
          const x = r[key],
            y = reflection.result[key]
          if (x === null || typeof x === 'boolean') assert.equal(x, y)
          else
            assert(
              Math.abs((key === 'sx' ? 1 - x : ['yaw', 'endYaw', 'first'].includes(key) ? -x : x) - y) <
                1e-9,
              key,
            )
        }
        assert.equal(photo.tick, run.shutter)
        for (let k = 0; k < frames.length; k++) {
          const frame = frames[k]
          assert.equal(frame.tick, firstTick + k)
          assert.equal(frame.view.eye[0], 0)
          assert.equal(frame.view.eye[2], frame.t * scene.v)
          assert.equal(frame.visible, reflection.frames[k].visible)
        }
        const row = {
          condition,
          scene: id,
          word,
          edit,
          ...r,
          inViewAtPress: pressed?.eligible.map(Number).join('') ?? '-',
          shownAtPhoto: photo.visible,
        }
        sides[edit] = row
        table.push(row)
      }
      const a = sides.blend,
        b = sides.reserve
      assert.equal(a.target, b.target)
      if (word[0] === '0' || a.target === -1) assert.deepEqual({ ...a, edit: 'reserve' }, b)
      pairs.push({ id, word, a, b })
    }
  }
  if (condition === 'unmarked') continue
  for (const [name, plan] of Object.entries(plans)) {
    const labels = plan.map((i) => words[i])
    const sampled = pairs.filter((p) => labels.includes(p.word))
    const tally = (ps, which) => ps.filter((p) => p[which].hit).length
    const missed = (id, variant) =>
      pairs.filter((p) => p.id === id && !labels.includes(p.word) && !p[variant].hit).length
    const changes = (ps, which) => ps.filter((p) => p[which].hit && p.a.hit !== p.b.hit).length
    const flags = (which) => (changes(pairs, which) === 0 ? '-' : Number(changes(sampled, which) > 0))
    const blend = tally(sampled, 'a'),
      reserve = tally(sampled, 'b')
    const decision = reserve === blend ? 'tie' : reserve > blend ? 'reserve' : 'blend'
    suites.push({
      condition,
      suite: name,
      words: labels.join(','),
      baseline: labels.includes('0000'),
      photos: sampled.length,
      blend,
      reserve,
      decision,
      craneMissA: missed('crane', 'a'),
      craneMissB: missed('crane', 'b'),
      vineMissA: missed('vine', 'a'),
      vineMissB: missed('vine', 'b'),
      tideMissA: missed('tide', 'a'),
      tideMissB: missed('tide', 'b'),
      gain: changes(sampled, 'b'),
      loss: changes(sampled, 'a'),
      foundGain: flags('b'),
      foundLoss: flags('a'),
    })
  }
  const full = suites.at(-1)
  const groups = suites.filter((s) => s.condition === condition && s.suite.startsWith('pair'))
  const agree = groups.filter((s) => s.decision === full.decision).length
  console.log(
    condition,
    full.blend,
    full.reserve,
    full.gain,
    full.loss,
    full.decision,
    'single',
    suites.find((s) => s.condition === condition).decision,
    'agree',
    agree,
  )
}
write('shots.tsv', table)
write('suites.tsv', suites)
