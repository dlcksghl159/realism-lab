import { previous } from './sampled.mjs'
import { buildDeck } from '../../web/wake/deck.mjs'
import { defaultSettings } from '../../web/wake/motion.mjs'
import { writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const table = [
  [
    'omega',
    'first',
    'last',
    'approach_ms',
    'duration_ms',
    'phase',
    'peak_mm',
    'peak_s',
    'grid60_mm',
    'end60_mm',
    'grid15_mm',
    'end15_mm',
  ],
]
const mm = (m) => (m * 1000).toFixed(7)
let deck
for (const omega of [6, 16, 30])
  for (const first of [1, 2])
    for (const last of [0, 3 - first])
      for (const span of [47, 101, 175])
        for (const stop of [11, 19, 27, 42, 85])
          for (let k = 0; k < 16; k++) {
            const time = Math.round(2e6 + (1e6 * k) / (16 * 60))
            const back = time + span * 1000
            const events = [
              [0, 0],
              [time / 1e6, first],
              [back / 1e6, 0],
              [(back + stop * 1000) / 1e6, last],
            ]
            deck = buildDeck({ ...defaultSettings, trial: 'marker', omega }, events, deck)
            const point = deck.frame(deck.at, false)
            assert.ok(Math.abs(point.errors[0] - deck.maxima[0]) < 1e-9)
            const row = [omega, first, last, span, stop, k, mm(point.errors[0]), String(deck.at)]
            for (const rate of [60, 15]) {
              const curve = deck.curve.filter((_, j) => j % (60 / rate) === 0)
              const grid = Math.max(...curve.map((e) => e[0]))
              const end = previous({ ...deck, curve, rate }, events, true)
              assert.ok(
                end >= grid && point.errors[0] >= end - 1e-9,
                JSON.stringify({ events, omega, rate, peak: deck.at, v: point.errors[0], grid, end }),
              )
              row.push(mm(grid), mm(end))
            }
            table.push(row)
          }
const text = table.map((row) => row.join('\t')).join('\n') + '\n'
const file = new URL('./turns.tsv', import.meta.url)
if (process.argv.includes('--write')) await writeFile(file, text)
else assert.equal(await readFile(file, 'utf8'), text)
console.log('Interior turns', table.length - 1, 'at two comparison rates')
