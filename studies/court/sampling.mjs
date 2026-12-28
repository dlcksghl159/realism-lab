/** Rebuild numerical samples on the local WebGL implementation. */
import { readFileSync } from 'node:fs'
import { studio } from './studio.mjs'
import { writeFile } from 'node:fs/promises'
const a = [
  ['side', { w: 568, h: 320, t: 142, margins: [0.055, 0.140625, 0.055, 0.242578] }],
  ['open', { w: 360, h: 640, t: 194, margins: [0.035, 0.093, 0.035, 0.38833] }],
]
const high = process.argv.includes('--high')
const reserved = process.argv.includes('--extra')
const wide = process.argv.includes('--wide')
const fresh = process.argv.includes('--fresh')
const compare = process.argv.includes('--compare')
const set = fresh
  ? [
      [
        'approach',
        { w: 640, h: 336, t: 175, step: [0.294, -0.183], margins: [0.055, 0.14, 0.055, 0.25] },
      ],
      ['lift', { w: 352, h: 744, t: 389, step: [-0.15, 0.39], margins: [0.035, 0.093, 0.035, 0.37] }],
      ['catch', { w: 960, h: 540, t: 744, step: [0.365, 0.27], margins: [0.055, 0.11, 0.055, 0.176] }],
      [
        'evade',
        {
          w: 768,
          h: 432,
          t: 426,
          motion: 2,
          count: 36,
          step: [0, 0],
          margins: [0.055, 0.124, 0.055, 0.21],
        },
      ],
    ]
  : compare
    ? ['first', 'extra', 'wide'].flatMap((k) =>
        JSON.parse(readFileSync(new URL('sampling-' + k + '.json', import.meta.url))).runs.map((r) => [
          r.name,
          r.config,
        ]),
      )
    : wide
      ? [['view', { w: 1280, h: 720, t: 466, margins: [0.055, 0.093, 0.055, 0.16] }]]
      : reserved
        ? [
            [
              'parry',
              { w: 512, h: 288, t: 183, step: [-0.1875, 0.3125], margins: [0.055, 0.16, 0.055, 0.28] },
            ],
            [
              'high',
              { w: 704, h: 396, t: 437, step: [0.125, -0.25], margins: [0.055, 0.123, 0.055, 0.22] },
            ],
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
const options = fresh
  ? { kinds: ['light', 'low', 'preserve', 'ms2', 'preserve2', 'ms4', 'mix4', 'preserve4', 'grid4'] }
  : compare
    ? {
        kinds: [
          'capHigh4',
          'wtHigh4',
          'protect4',
          'shape4',
          'preserve4',
          'mix4',
          'ms4',
          'preserve',
          'low',
          'light',
        ],
      }
    : wide
      ? { kinds: ['light', 'low', 'ms4', 'mix4', 'soft4'], world: true }
      : high
        ? { ref: 'ref8', kinds: ['light', 'ms4', 'soft4', 'mix4', 'grid', 'grid4', 'ref'] }
        : {}
const suffix = fresh
  ? 'fresh'
  : compare
    ? 'compare'
    : wide
      ? 'wide'
      : high
        ? 'high'
        : reserved
          ? 'extra'
          : 'first'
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
