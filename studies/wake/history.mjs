// Replay an inactive control × an active control. All times are simulation time.
import { createTrial, length, positionAt } from '../../web/wake/motion.mjs'
import { lens, mix, norm, sub } from '../../web/wake/space.mjs'
import { pennant } from '../../web/wake/buoy.mjs'
import { rates, ticks } from '../../web/wake/deck.mjs'
import { writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

export const variants = {
  inherited: ({ hz, subject }) => ({ hz, subject }),
  locked: ({ subject }) => ({ hz: 30, subject }),
  linear: ({ rate, subject }) => ({
    hz: 30,
    subject: (t) => {
      const u = t * rate,
        i = Math.floor(u)
      return mix(subject(i / rate), subject((i + 1) / rate), u - i)
    },
  }),
  curve30: () => ({ hz: 30, subject: positionAt }),
  curve60: () => ({ hz: 60, subject: positionAt }),
  reference: () => ({ hz: 120, subject: positionAt }),
}

export function meshEdge(scene, cam, w, h) {
  const geom = pennant(scene.ribbon, scene.t).vertices
  let edge = Infinity
  for (let j = 0; j < geom.length; j += 12) {
    const [x, y, depth] = cam.project([geom[j], geom[j + 1], geom[j + 2]])
    assert.ok(depth > 0)
    edge = Math.min(edge, x, y, w - x, h - y)
  }
  return edge
}
const tip = (frame) => frame.ribbon.at(-1)
function observe(settings, mode, ref, common) {
  const { rate, hz } = settings
  const run = createTrial(settings, variants[mode])
  const N = rate * length
  let edge = Infinity,
    center = Infinity,
    seam = 0,
    maxLength = 0,
    frames = 0,
    clipped = 0,
    lost = 0
  let rms = 0,
    max = 0,
    diff = 0,
    worst = '-'
  const w = 1030,
    h = 726
  for (let i = 0; i < N; i++) {
    const t = i / rate
    const a = run.sample(t, false),
      b = run.sample(t, true)
    assert.deepEqual(a.ribbon, b.ribbon)
    assert.ok(Math.abs(a.body.p[0] - positionAt(t)) < 1e-12)
    const discrepancy = norm(sub(tip(a), tip(ref.sample(t))))
    rms += discrepancy ** 2
    max = Math.max(max, discrepancy)
    const j = (i * 6) / rate
    if (Number.isInteger(j)) {
      if (!common[j]) common[j] = tip(a)
      diff = Math.max(diff, norm(sub(tip(a), common[j])))
    }
    seam = Math.max(seam, a.ribbons.loopTip)
    let total = 0
    for (let j = 1; j < a.ribbon.length; j++) total += norm(sub(a.ribbon[j], a.ribbon[j - 1]))
    maxLength = Math.max(total, maxLength)
    for (const frame of [a, b]) {
      const cam = lens(w, h, frame.camera)
      let gap = Infinity
      for (const point of frame.ribbon) {
        const [x, y] = cam.project(point)
        gap = Math.min(gap, x, y, w - x, h - y)
      }
      // Check every vertex for this sweep, including the seam folds.
      const actual = meshEdge(frame, cam, w, h)
      frames++
      if (gap < 0) lost++
      if (actual < 0) clipped++
      if (actual < edge) {
        worst = [frame.fixed ? 'B' : 'A', i].join('/')
        edge = actual
      }
      center = Math.min(center, gap)
    }
  }
  const mm = (value) => (value * 1000).toFixed(7)
  return [
    settings.s,
    settings.angle,
    mode,
    mode === 'inherited' ? hz : '-',
    rate,
    frames,
    lost,
    clipped,
    center.toFixed(5),
    edge.toFixed(5),
    worst,
    mm(maxLength),
    mm(seam),
    mm(diff),
    mm(Math.sqrt(rms / N)),
    mm(max),
  ]
}
async function main() {
  const table = [
    [
      's',
      'cross',
      'clock',
      'hidden',
      'rate',
      'frames',
      'lost',
      'clipped',
      'node_px',
      'mesh_px',
      'worst',
      'length_mm',
      'seam_mm',
      'common_mm',
      'rms_mm',
      'max_mm',
    ],
  ]
  for (const s of [62, 23, 47, 76, 89])
    for (const angle of [60, 0]) {
      const base = { trial: 'camera', s, angle }
      const refs = rates.map((rate) => createTrial({ ...base, rate }, variants.reference))
      for (const mode of ['inherited', 'locked', 'linear', 'curve30', 'curve60']) {
        for (const hz of mode === 'inherited' ? ticks : [30]) {
          const common = []
          for (const [i, rate] of rates.entries())
            table.push(observe({ ...base, hz, rate }, mode, refs[i], common))
        }
      }
    }
  const data = table.map((row) => row.join('\t')).join('\n') + '\n'
  const path = new URL('./history.tsv', import.meta.url)
  if (process.argv.includes('--write')) await writeFile(path, data)
  else assert.equal(await readFile(path, 'utf8'), data)
  console.log(
    'Checked',
    table.length - 1,
    'clock combinations and',
    table.slice(1).reduce((s, x) => s + x[5], 0),
    'perspective frames',
  )
}
import { pathToFileURL } from 'node:url'
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
