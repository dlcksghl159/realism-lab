import { experiment, device } from '../experiment.mjs'
import { probes, measure, loadMatrices } from './measure.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { scratch, pretty } from './sweep.mjs'
import { source } from './build.mjs'
import { floats } from './scores.mjs'
import assert from 'node:assert/strict'

const all = JSON.parse(await readFile(new URL('assets.json', scratch)))
const q = process.argv.includes('--quick')
const tag = device ? 'device' : 'software'
const summary = { frames: { width: 1024, height: 576 }, motions: {}, pairs: [] }
await experiment(
  'transfer/viewer.js',
  async (p, errors) => {
    await p.route('http://model.test/*.glb', async (route) => {
      const name = new URL(route.request().url()).pathname.slice(1, -4)
      if (!Object.hasOwn(all, name)) return route.abort()
      return route.fulfill({
        contentType: 'model/gltf-binary',
        body: await readFile(new URL(name + '.glb', scratch)),
      })
    })
    for (const label of q ? ['large'] : ['large', 'small', 'cart']) {
      const engine = label !== 'cart'
      const m = await source(all[label].input)
      const names = [label + '-factors', label, label + '-separate', label + '-split']
      for (const key of [...names, ...(label === 'large' ? ['sparse'] : [])]) {
        const { encoded, info } = await p.evaluate((data) => window.read(data), {
          source: key,
          names: m.names,
          times: probes,
        })
        const values = loadMatrices(floats(Buffer.from(encoded, 'base64')), m.names.length)
        const { position, meeting, wrap, seek } = measure(m, values)
        console.log(key, info, position.mm, seek.mm)
        assert.equal(all[key].primitives, info.tags)
        assert(info.filters.every((v) => v === 1006))
        assert(position.mm < 0.017 && meeting.mm < 0.017 && wrap.mm < 0.0001 && seek.mm < 0.0001)
        summary.motions[key] = { info, position, meeting, wrap: wrap.mm, seek: seek.mm }
      }
      const shots = {
        front: { width: engine ? 0.127 : 0.102, focus: [0, engine ? 0.022 : 0.012, 0] },
        drivers: { focus: [-0.016, 0.011, 0.011], width: 0.038, az: 0.094, el: 0.07, t: 0.78125 },
        back: { width: 0.167, az: 2.71, el: 0.54, t: 0.32 },
        distant: { width: 0.651, az: 1.1, el: 0.61, t: 0.939 },
      }
      const preview = await p.evaluate(
        ([label, pose]) => window.preview(label, pose),
        [label, shots.front],
      )
      await writeFile(
        new URL(tag + '-' + label + '.png', scratch),
        Buffer.from(preview.split(',')[1], 'base64'),
      )
      if (process.argv.includes('--pictures') && label === 'large') {
        for (const view of ['lit', 'metal'])
          for (const mip of [false, true]) {
            const data = await p.evaluate((shot) => window.preview('large', shot), {
              ...shots.front,
              view,
              mip,
            })
            const path = tag + '-' + view + (mip ? '-mip' : '-linear') + '.png'
            await writeFile(new URL(path, scratch), Buffer.from(data.split(',')[1], 'base64'))
          }
      }
      const pairs = await p.evaluate(
        ([names, shots]) =>
          [false, true].flatMap((fit) =>
            [true, false].flatMap((sort) => window.capture(names, shots, fit, sort)),
          ),
        [names, shots],
      )
      if (errors.length) throw Error(errors[0].slice(-625))
      assert(
        pairs.every(
          (v) =>
            v.hits > 0 && v.control === all[names[0]].primitives && v.calls === all[v.name].primitives,
        ),
      )
      summary.pairs.push(...pairs)
      await p.evaluate(() => window.free())
    }
  },
  summary.frames,
)
for (const fit of [false, true])
  for (const mode of ['metal', 'lit'])
    for (const variant of ['rows', 'separate', 'split'])
      for (const m of [false, true]) {
        const rows = summary.pairs.filter(
          (r) =>
            r.sort &&
            r.fit === fit &&
            r.view === mode &&
            r.mip === m &&
            (r.name.split('-')[1] ?? 'rows') === variant,
        )
        const sum = (f) => rows.reduce((k, v) => k + f(v), 0)
        console.log(
          fit,
          mode,
          variant,
          m,
          sum((v) => v.hits),
          sum((v) => v.edge),
          sum((v) => v.large),
          [0, 1, 2].map((j) => sum((v) => v.n[j])),
        )
      }
if (!q && process.argv.includes('--write'))
  await writeFile(new URL(tag + '.json', import.meta.url), pretty(summary))
