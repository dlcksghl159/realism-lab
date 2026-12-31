// SPDX-License-Identifier: MIT
/** Export the exposure centers and count fiber releases in each frame's half-open interval. */
import { readFile, writeFile } from 'node:fs/promises'
import { cylinders, meridian } from '../../../web/shade/profile.mjs'
import { count, photograph, rate } from '../../../web/shade/score.mjs'
import { creaks } from './foley.mjs'

const releases = Array(count).fill(0)
for (const event of creaks()) releases[Math.floor(event.time * rate)]++
const lines = [
  'frame\tshot\tcenter_s\tfold_deg\tturn_deg\tbottom_mm\tcrease_radius_mm\tlamp\tlens_mm\tf_stop\tfocus_mm\treleases',
]
for (let i = 0; i < count; i++) {
  const f = photograph(i)
  const profile = meridian(f.fold, 'chord', cylinders)
  const distance = Math.hypot(...f.focus.map((p, j) => p - f.eye[j]))
  const values = [
    f.time,
    f.fold,
    f.turn,
    profile.at(-1).y,
    profile[1].r,
    f.lamp,
    f.lens,
    f.fstop,
    distance,
  ]
  lines.push([i, f.shot + 1, ...values.map((n) => n.toFixed(6)), releases[i]].join('\t'))
}

const text = lines.join('\n') + '\n'
if (process.argv[2]) {
  await writeFile(process.argv[2], text, { flag: 'wx' })
  console.log('Wrote', count, 'frames to', process.argv[2])
} else {
  const saved = await readFile(new URL('frames.tsv', import.meta.url), 'utf8')
  if (saved.replaceAll('\r\n', '\n') !== text) throw Error('The score differs from frames.tsv')
  console.log(count, 'frames match the score and fiber cues.')
}
