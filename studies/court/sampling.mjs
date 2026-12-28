/** Rebuild numerical samples on the local WebGL implementation. */
import { studio } from './studio.mjs'
import { writeFile } from 'node:fs/promises'
const a = [
  ['side', { w: 568, h: 320, t: 142, margins: [0.055, 0.140625, 0.055, 0.242578] }],
  ['open', { w: 360, h: 640, t: 194, margins: [0.035, 0.093, 0.035, 0.38833] }],
]
const high = process.argv.includes('--high')
const reserved = process.argv.includes('--extra')
const wide = process.argv.includes('--wide')
const set = wide
  ? [['view', { w: 1280, h: 720, t: 466, margins: [0.055, 0.093, 0.055, 0.16] }]]
  : reserved
    ? [
        [
          'parry',
          { w: 512, h: 288, t: 183, step: [-0.1875, 0.3125], margins: [0.055, 0.16, 0.055, 0.28] },
        ],
        ['high', { w: 704, h: 396, t: 437, step: [0.125, -0.25], margins: [0.055, 0.123, 0.055, 0.22] }],
        [
          'counter',
          { w: 384, h: 832, t: 784, step: [-0.25, -0.0625], margins: [0.035, 0.093, 0.035, 0.32] },
        ],
        [
          'move',
          {
            w: 640,
            h: 360,
            t: 163,
            motion: 2,
            count: 28,
            step: [0, 0],
            margins: [0.055, 0.125, 0.055, 0.224],
          },
        ],
      ]
    : a
const options = wide
  ? { kinds: ['light', 'low', 'ms4', 'mix4', 'soft4'], world: true }
  : high
    ? { ref: 'ref8', kinds: ['light', 'ms4', 'soft4', 'mix4', 'grid', 'grid4', 'ref'] }
    : {}
const suffix = wide ? 'wide' : high ? 'high' : reserved ? 'extra' : 'first'
await studio(async (p) => {
  const runs = []
  for (const [name, q] of set) {
    const config = high ? { ...q, count: 4 } : q
    const result = await p.evaluate(({ config, options }) => studio.measure(config, options), {
      config,
      options,
    })
    runs.push({ name, config, result })
    console.log(name)
    for (const [k, { person: u, metal, steel: s }] of Object.entries(result)) {
      console.log(k, u.absolute, u.change, u.contrast, u.gradient, metal.change, s.change, s.contrast)
    }
  }
  const stats = await p.evaluate(() => studio.stats())
  console.log(stats)
  if (process.argv.includes('--write'))
    await writeFile(
      new URL('sampling-' + suffix + '.json', import.meta.url),
      JSON.stringify({ stats, options, runs }, null, 2) + '\n',
    )
}, 'studies/court/edge-entry.mjs')
