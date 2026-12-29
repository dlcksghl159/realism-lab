import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { sampledTurn, shutter, compareCoverage } from '../../skills/realism-lab/scripts/cadence.mjs'

const rates = [24, 30, 32, 48, 60, 90, 120]
const modes = {
  instant: { speed: 1, span: 0, seconds: 1 },
  exposure: { speed: 1, span: 1 / 120, seconds: 1 },
  quarter: { speed: 0.25, span: 0, seconds: 1 },
  extended: { speed: 0.25, span: 0, seconds: 4 },
}
export function phase(time, pulse) {
  const t = Math.max(0, Math.min(0.25, time - 0.25))
  return 16 * time + (pulse ? (1 - Math.cos(8 * Math.PI * t)) / (4 * Math.PI) : 0)
}
function decode(packed) {
  const bytes = Buffer.from(packed, 'base64')
  const pixels = []
  for (let i = 0; i < bytes.length; i++)
    if (bytes[i]) for (let j = 0; j < 8; j++) if ((bytes[i] >> j) & 1) pixels.push(i * 8 + j)
  return pixels
}

function measure(view, n, width, height) {
  const masks = view.masks.map((m) => {
    const pixels = decode(m.packed)
    if (pixels.length !== m.area || m.edge || pixels.at(-1) >= width * height)
      throw Error('Incomplete mask')
    return pixels
  })
  const indices = Array.from(new Set(masks.flat()))
  const lookup = new Map(indices.map((id, i) => [id, i]))
  const sparse = masks.map((m) => m.map((x) => lookup.get(x)))
  const raw = view.masks.map(({ x, y }) => ({ x, y }))
  const cache = new Map(),
    pairs = new Map()
  let sequence = 0
  function extract(t, start, pulse, mode) {
    const { speed, span } = modes[mode]
    const at = (x) => phase(x * speed, pulse) + start
    const turn = at(t)
    const pick = (a) => Math.round(n * (a - Math.floor(a))) % n
    const samples = shutter(t, span, 8).map((x) => pick(at(x)))
    const key = samples.join(',')
    let mask = cache.get(key)
    if (!mask) {
      const image = new Uint8Array(indices.length)
      for (const index of samples) for (const i of sparse[index]) image[i] += 8 / samples.length
      const { area, solid } = compareCoverage(null, image, 8)
      mask = { image, area, solid, id: ++sequence }
      cache.set(key, mask)
    }
    return { turn, mask, tip: raw[pick(turn)] }
  }
  function compare(a, b) {
    const key = a.id + ',' + b.id
    if (!pairs.has(key)) pairs.set(key, compareCoverage(a.image, b.image, 8).similarity)
    return pairs.get(key)
  }
  const results = []
  for (const hz of rates)
    for (const pulse of [false, true])
      for (const drops of [false, true])
        for (const mode of Object.keys(modes)) {
          const last = hz * modes[mode].seconds
          let area = 0,
            solid = 0,
            frames = 0,
            empty = 0,
            compared = 0,
            overlap = 0
          let travel = 0,
            small = 0,
            intervals = 0
          const states = { same: 0, reversed: 0, tie: 0, repeat: 0, still: 0 }
          const similar = [0, 0, 0],
            limits = [0.85, 0.9, 0.95]
          for (let k = 0; k < 16; k++) {
            let prev
            for (let j = 0; j <= last; j++) {
              if (drops && j > 0 && j < last && j % 11 === 0) continue
              const cur = extract(j / hz, k / 16, pulse, mode)
              area += cur.mask.area
              solid += cur.mask.solid
              frames++
              if (!cur.mask.area) empty++
              if (prev) {
                intervals++
                states[sampledTurn(prev.turn, cur.turn).state]++
                const dist = Math.hypot(prev.tip.x - cur.tip.x, prev.tip.y - cur.tip.y)
                travel += dist
                if (dist < 1) small++
                const iou = compare(prev.mask, cur.mask)
                if (iou !== null) {
                  compared++
                  overlap += iou
                  limits.forEach((threshold, i) => {
                    if (iou >= threshold) similar[i]++
                  })
                }
              }
              prev = cur
            }
          }
          results.push({
            yaw: view.yaw,
            hz,
            pulse,
            drops,
            mode,
            frames,
            empty,
            area,
            solid,
            intervals,
            states,
            compared,
            similar,
            overlap,
            travel,
            small,
          })
        }
  return results
}

export function study(atlas) {
  const { views, width, height, n } = atlas
  if (!Number.isSafeInteger(n) || n < 360 || views.some((v) => v.masks.length !== n))
    throw Error('Bad atlas')
  const stats = views.map((v) => ({
    yaw: v.yaw,
    min: Math.min(...v.masks.map((m) => m.area)),
    max: Math.max(...v.masks.map((m) => m.area)),
    touches: v.masks.filter((m) => m.edge > 0).length,
  }))
  const results = views.flatMap((view) => measure(view, n, width, height))
  return { width, height, n, stats, results }
}
export function csv({ results }) {
  const headings =
    'yaw_deg,hz,pulse,drops,mode,frames,empty,area_px,solid_px,intervals,same,reversed,tie,repeat,still,compared,iou85,iou90,iou95,iou_sum,tip_travel_px,tip_under_px'
  return (
    [
      headings,
      ...results.map((r) =>
        [
          r.yaw,
          r.hz,
          +r.pulse,
          +r.drops,
          r.mode,
          r.frames,
          r.empty,
          r.area,
          r.solid,
          r.intervals,
          r.states.same,
          r.states.reversed,
          r.states.tie,
          r.states.repeat,
          r.states.still,
          r.compared,
          ...r.similar,
          r.overlap.toFixed(5),
          r.travel.toFixed(5),
          r.small,
        ].join(','),
      ),
    ].join('\n') + '\n'
  )
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2]
  if (!file?.endsWith('.json.gz')) throw Error('Expected the path written by runner.mjs')
  const result = study(JSON.parse(gunzipSync(readFileSync(file))))
  console.log(result.stats)
  const output = process.argv[3]
  if (output?.endsWith('.csv')) writeFileSync(output, csv(result))
  if (output?.endsWith('.json')) writeFileSync(output, JSON.stringify(result) + '\n')
  for (const r of result.results)
    if (!r.drops && !r.pulse && r.hz === 30) {
      console.log(
        r.yaw,
        r.mode,
        r.states,
        'solid area / energy',
        (r.solid / r.area).toFixed(3),
        'IoU ≥ .90',
        r.similar[1],
        r.compared,
      )
    }
}
