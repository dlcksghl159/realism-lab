/** Exploratory CPU timing. Compare camera policies against identical courier poses. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { cpus } from 'node:os'
import { Shift } from '../../web/route/shift.js'
import { padding } from '../../web/route/envelope.js'
import { makeGuard } from '../../web/route/protect.js'
import { margin } from './margin.mjs'
import { fixtures } from './fixtures.mjs'
import { decide, example, readReference } from './cameras.mjs'

const cases = [...fixtures()]
const ref = await readReference()
const selected = decide(cases, ref)
const examples = [
  selected.scores.ray.groups.all.worstMiss,
  selected.scores.sphere.groups.all.worstPull,
].map((i) => example(cases[i], ref))
const records = { selected, examples }
const work = new URL('../../.local/route/', import.meta.url)
if (process.argv.includes('--check')) {
  assert.deepEqual(records, JSON.parse(await readFile(new URL('clearance.json', import.meta.url))))
  const measured = JSON.parse(await readFile(new URL('forecast-cost.json', import.meta.url)))
  summarize(measured)
} else {
  await mkdir(work, { recursive: true })
  await writeFile(new URL('clearance.json', work), JSON.stringify(records, null, 2) + '\n')
  const result = measure()
  await writeFile(new URL('forecast-cost.json', work), JSON.stringify(result, null, 2) + '\n')
  summarize(result)
}

function trace(manual) {
  const s = new Shift()
  s.reset('jump')
  const poses = []
  for (let i = 0; s.game.phase !== 'done'; i++) {
    const time = i / 60
    s.advance(time * 1000)
    const pitch = manual ? 0.5 + 0.56 * Math.cos(1.85 * time) : s.pitch
    const yaw = manual ? 0.81 + 2.13 * time + 0.61 * Math.sin(1.33 * time) : s.yaw
    poses.push({ p: { ...s.pose }, pitch, yaw })
    assert(i < 1200)
  }
  return poses
}

function measure() {
  const Standard = makeGuard(padding)
  const Wide = margin({ growth: 2.5, cap: 0.12, bias: 2, angular: 1.04 })
  const methods = [
    ['current', Standard, false],
    ['forecast', Standard, true],
    ['margin', Wide, true],
  ]
  const order = [
    [0, 1, 2],
    [2, 1, 0],
    [1, 2, 0],
    [0, 2, 1],
    [2, 0, 1],
    [1, 0, 2],
  ]
  const measured = {
    cpu: cpus()[0].model.trim(),
    platform: process.platform,
    js: process.version,
    results: [],
  }
  for (const manual of [false, true]) {
    const poses = trace(manual)
    for (let i = 0; i < 36; i++) {
      for (const idx of order[i % order.length]) {
        const [name, Type, forecast] = methods[idx]
        const view = new Type()
        let checksum = 0
        const start = process.hrtime.bigint()
        for (const { p, pitch, yaw } of poses) {
          const f = view.update(p, 16 / 9, 1 / 60, { pitch, yaw, forecast })
          checksum += f.distance
        }
        const ns = Number(process.hrtime.bigint() - start)
        assert(Number.isFinite(checksum))
        if (i >= 6) measured.results.push({ manual, name, n: poses.length, checksum, ns })
      }
    }
  }
  return measured
}

function summarize(data) {
  console.log(data.platform, data.cpu, data.js)
  assert.equal(data.results.length, 180)
  for (const manual of [false, true]) {
    for (const name of ['current', 'forecast', 'margin']) {
      const group = data.results.filter((s) => s.manual === manual && s.name === name)
      assert.equal(group.length, 30)
      assert(group.every((s) => s.n === group[0].n && s.checksum === group[0].checksum && s.ns > 0))
      const means = group.map((s) => s.ns / s.n / 1e3).sort((a, b) => a - b)
      console.log(
        manual ? 'pan' : 'drive',
        name,
        group[0].n,
        'frames, median / p95 mean us',
        ((means[14] + means[15]) / 2).toFixed(2),
        means[28].toFixed(2),
      )
    }
  }
}
