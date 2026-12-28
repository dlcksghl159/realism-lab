import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { studio } from './studio.mjs'
const home = new URL('../../.local/court/tiers/', import.meta.url)
const series = (w, h, t, other = {}, n = 1) =>
  Array.from({ length: n }, (_, i) => ({ w, h, t: t + i * 2, ...other }))
const set = {
  idle: series(960, 540, 0),
  cross: series(768, 432, 142),
  high: series(568, 320, 382),
  terrace: series(768, 432, 213, { eye: [0.85, 1.62, 4.37], focus: [-0.5, 1, 0], fov: 46 }),
  exchange: series(640, 360, 159, {}, 24),
}
const variants = ['full/full', 'shape', 'paint', 'fine', 'paint/full', 'full/paint', 'paint/fine']
export async function enter(p, more = []) {
  await p.route('**/tier/*/*.bin', async (r) => {
    const path = new URL(r.request().url()).pathname.slice(6)
    if (!/^[a-z]+\/[a-z-]+\.bin$/.test(path)) return r.abort()
    await r.fulfill({ path: fileURLToPath(new URL(path, home)) })
  })
  await p.evaluate(async (more) => {
    for (const name of ['shape', 'paint', 'fine', ...more]) await studio.load(name)
    await studio.shared()
  }, more)
}
export async function analyse(p, where, options, label) {
  const data = {}
  for (const [key, shots] of Object.entries(where)) {
    const scores = await p.evaluate(({ shots, options }) => studio.assess(shots, options), {
      shots,
      options,
    })
    if (scores['full/full']) {
      const check = scores['full/full']
      for (const r of Object.values(check.metrics)) assert.equal(r.absolute, 0)
      assert.deepEqual(check.lost.concat(check.extra), [0, 0, 0, 0])
    }
    data[key] = { shots, scores }
    console.log(key)
    for (const [name, { metrics: m, mass, lost, extra }] of Object.entries(scores)) {
      const row = (a) =>
        a ? [a.absolute, a.change || 0, (a.over / (a.pixels * a.frames)) * 100] : [-1, -1, -1]
      console.log(
        name,
        [
          ...row(m.body),
          ...row(m.rest),
          row(m.blade)[0],
          ...mass.map((v, i) => (100 * (lost[i] + extra[i])) / (v || 1)),
        ]
          .map((x) => x.toFixed(3))
          .join(' '),
      )
    }
  }
  if (process.argv.includes('--write'))
    await writeFile(new URL('lod-' + label + '.json', import.meta.url), JSON.stringify(data) + '\n')
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await studio(
    async (p) => {
      const shadow = process.argv.includes('--shadow')
      await enter(p, shadow ? ['lines', 'cut', 'bias', 'skin'] : [])
      if (shadow)
        await analyse(
          p,
          set,
          [
            'full/full',
            'fine/full',
            'fine/full/paint',
            'fine/full/shared',
            'fine/full/fine',
            'paint/full/paint',
            'full/full/paint',
            'full/full/fine',
            'lines',
            'cut',
            'bias',
            'skin',
          ],
          'shadow',
        )
      else await analyse(p, set, variants, 'fit')
    },
    'studies/court/tier-entry.mjs',
    { width: 960, height: 540 },
    'wrap',
  )
