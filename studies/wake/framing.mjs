// Record central node visibility separately from finite width and overlay bounds.
import { lens, camera, clamp, add, norm, sub, xyz } from '../../web/wake/space.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { variants } from './history.mjs'
import { rates, ticks } from '../../web/wake/deck.mjs'
import { sectionScale } from '../../web/wake/section.mjs'
import assert from 'node:assert/strict'
import { writeFile, readFile } from 'node:fs/promises'

const versions = [
  ['tangent', { radius: 0, gain: 0.32, drag: 8.5, compliance: 0.00065 }, false],
  ['span', { radius: 0.37, gain: 0.34, drag: 8.5, compliance: 0.00065 }, false],
  ['motion', {}, false],
  ['view', {}, true],
  ['pin', {}, true],
]
const widths = [
  [320, 285],
  [550, 736],
  [1030, 726],
  [1376, 612],
]
function oldView(w, h, c) {
  const a = w / h,
    r = 4.95 * Math.max(1, 0.99 / a)
  const look = [c + 0.27 * clamp((a - 0.8) * 1.35), 0.637, 0]
  const d = Math.cos(0.095) * r
  return camera(add(look, [Math.sin(0.15) * d, Math.sin(0.095) * r, Math.cos(0.15) * d]), look, w, h)
}
function sheet(w, h, c, final) {
  const px0 = Math.min(h / 2.57, w / 2.72)
  const { px, mid, horizon } = final
    ? sectionScale(w, h)
    : { mid: 0.48 * w, px: px0, horizon: 0.5 * h + 0.542 * px0 }
  return { project: ([x, y]) => [mid + px * (x - c), horizon - px * y, 0], px }
}
function inspect(row, scene, final) {
  const { w, h, kind } = row
  const { ribbon, body, camera: c } = scene
  const view = kind === 'side' ? sheet(w, h, c, final) : (final ? lens : oldView)(w, h, c)
  const [u, v] = view.project(xyz(body, [0, 0.9, 0]))
  const [x, y] = view.project(xyz(body, [0, 0.3, 0]))
  row.height += Math.hypot(x - u, y - v) / 0.6
  let edge = Infinity,
    margin = Infinity,
    covered = false
  for (let j = 0; j < ribbon.length; j++) {
    const [a, b, z] = view.project(ribbon[j])
    const d = Math.min(a, b, w - a, h - b)
    const r = (0.078 - (0.037 * j) / 6) * (view.px || h / (2 * z * view.sy))
    edge = Math.min(edge, d)
    margin = Math.min(margin, d - r)
    // A conservative footprint. Include gaps between buttons. The upper
    // envelope includes the wide translated guide button on large screens.
    const lower = final && w <= 845
    const nearRight = a + r > w - (w <= 480 ? 146 : 243)
    const nearLeft = a - r < (lower ? 171 : 111)
    if ((nearRight || nearLeft) && (lower ? b + r >= h - 50 : b - r <= 66)) covered = true
  }
  row.frames++
  row.lost += Number(edge < 0)
  row.margin += Number(margin < 0)
  row.blocked += Number(covered)
  if (edge < row.edge) {
    row.worst = [scene.trial, scene.fixed ? 'B' : 'A', scene.t.toFixed(4)].join('/')
    row.edge = edge
  }
}
function sweep([version, rig, final]) {
  const rows = widths.flatMap(([w, h]) =>
    ['side', 'perspective'].map((kind) => ({
      version,
      w,
      h,
      kind,
      frames: 0,
      lost: 0,
      margin: 0,
      blocked: 0,
      edge: 1e4,
      worst: '-',
      height: 0,
    })),
  )
  let extension = 0
  const jobs = [
    { trial: 'water' },
    ...ticks.map((hz) => ({ trial: 'cloth', hz })),
    ...rates.map((rate) => ({ trial: 'camera', rate })),
  ]
  for (const s of [7, 23, 47, 62, 76, 84, 89])
    for (const angle of [0, 60])
      for (const job of jobs) {
        const run = createTrial(
          { s, angle, rig, ...job },
          version === 'pin' ? undefined : variants.inherited,
        )
        for (let i = 0; i < 240; i++)
          for (const fixed of [false, true]) {
            const scene = run.sample((i + 0.5) / 30, fixed)
            let len = 0
            for (let k = 1; k < scene.ribbon.length; k++)
              len += norm(sub(scene.ribbon[k], scene.ribbon[k - 1]))
            extension = Math.max(len, extension)
            for (const row of rows) inspect(row, scene, final)
          }
      }
  return rows.map((r) => ({
    ...r,
    edge: r.edge.toFixed(2),
    height: (r.height / r.frames).toFixed(2),
    extension: extension.toFixed(4),
  }))
}
const rows = versions.flatMap(sweep)
const tab = (row) => row.join('\t')
const result = [tab(Object.keys(rows[0])), ...rows.map((r) => tab(Object.values(r)))].join('\n') + '\n'
const path = new URL('./framing.tsv', import.meta.url)
if (process.argv.includes('--write')) await writeFile(path, result)
else if (!process.argv.includes('--preview')) assert.equal(await readFile(path, 'utf8'), result)
console.log(result.trimEnd())
