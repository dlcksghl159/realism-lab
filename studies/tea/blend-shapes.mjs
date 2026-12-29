/**
 * Fit eight POSITION targets plus a base to the same swept stream as the game.
 * Freeze the nine shapes before evaluating a second, disjoint set of times.
 * The two terminal rings run inside the pot and tea to hide seams. Score them
 * separately so a 5 mm overlap switch cannot dominate the visible silhouette.
 */
import { morphs, rebase } from '../../skills/realism-lab/scripts/morphs.mjs'
import { tube } from '../../web/tea/nozzle.mjs'
import { beat, ritual, infusion } from '../../web/tea/ritual.mjs'

const rings = 34,
  count = 18,
  last = infusion.last
const form = tube(rings, count)
const { position, normal } = form.g.attributes
const { lead } = ritual
function pose(time) {
  const t = Math.min(last - 1e-10, Math.max(1e-10, time))
  const frame = beat(lead + t)
  form.update(frame)
  return { time, p: position.array.slice(), n: normal.array.slice() }
}
function span(frames, t) {
  let i = 1
  while (i < frames.length - 1 && frames[i].time < t) i++
  const a = frames[i - 1].time,
    b = frames[i].time
  return [i - 1, i, Math.min(1, Math.max(0, (t - a) / (b - a)))]
}
function residual(frames, target) {
  const [a, b, t] = span(frames, target.time)
  const x = frames[a].p,
    y = frames[b].p,
    z = target.p
  let peak = 0,
    terminal = 0,
    sum = 0
  for (let i = 0; i < z.length; i += 3) {
    const dx = x[i] * (1 - t) + y[i] * t - z[i]
    const dy = x[i + 1] * (1 - t) + y[i + 1] * t - z[i + 1]
    const dz = x[i + 2] * (1 - t) + y[i + 2] * t - z[i + 2]
    const d = dx * dx + dy * dy + dz * dz
    if (i < 3 * count || i >= z.length - 3 * count) terminal = Math.max(terminal, d)
    else {
      peak = Math.max(peak, d)
      sum += d
    }
  }
  return { peak: Math.sqrt(peak), terminal: Math.sqrt(terminal), sum }
}

function fit() {
  const grid = Array.from({ length: 241 }, (_, k) => pose((k / 240) * last))
  const uniform = grid.filter((_, k) => k % 30 === 0)
  grid.push(
    pose(infusion.first - 0.00001),
    pose(infusion.first + 0.00001),
    pose(ritual.run - 0.00001),
    pose(ritual.run + 0.00001),
  )
  grid.sort((a, b) => a.time - b.time)
  const adaptive = [grid[0], grid.at(-1)]
  while (adaptive.length < uniform.length) {
    let worst = 0,
      best
    for (const sample of grid) {
      const { peak } = residual(adaptive, sample)
      if (peak > worst) {
        worst = peak
        best = sample
      }
    }
    adaptive.push(best)
    adaptive.sort((a, b) => a.time - b.time)
  }
  const fitSamples = grid
  return { uniform, adaptive, fitSamples, selected: reduce(grid) }
}
const { adaptive, uniform, selected, fitSamples } = fit()
export const knots = fitSamples.map((f) => f.time + ritual.lead)
export const raw = morphs(fitSamples.map((f) => f.p))
export const compressed = rebase(
  raw,
  fitSamples.findIndex((f) => f.time >= ritual.run * 0.5),
)
export const frames = selected
export const base = frames.findIndex((f) => f.time >= last * 0.34)
export const faces = form.g.index.array
export function weights(time) {
  const [a, b, t] = span(frames, time - lead)
  const r = frames.map((_, i) => (i === a ? 1 - t : i === b ? t : 0))
  r.splice(base, 1)
  return r
}
export function evaluate(n = 1559, offset = 0.327) {
  const { base, targets, weights } = compressed
  const packed = fitSamples.map(({ time }, k) => ({
    time,
    p: base.map((x, j) => targets.reduce((s, d, i) => s + d[j] * weights[k][i], x)),
  }))
  const tests = Array.from({ length: n }, (_, i) => pose(((i + offset) / n) * last))
  function stats(frames) {
    const data = tests.map((t) => residual(frames, t))
    const peaks = data.map((e) => e.peak).sort((a, b) => a - b)
    const round = (x) => +x.toFixed(5)
    return {
      seconds: (frames === packed ? compressed.selected.map((i) => frames[i]) : frames).map(
        (f) => +f.time.toFixed(7),
      ),
      rms: round(Math.sqrt(data.reduce((s, e) => s + e.sum, 0) / (n * (rings - 2) * count))),
      peakP95: round(peaks[Math.ceil(0.95 * n) - 1]),
      peak: round(peaks.at(-1)),
      terminalPeak: round(Math.max(...data.map((e) => e.terminal))),
    }
  }
  return {
    unit: 'mm',
    rings,
    count,
    training: 245,
    validation: n,
    offset,
    uniform: stats(uniform),
    adaptive: stats(adaptive),
    selected: stats(selected),
    packed: stats(packed),
  }
}
// Minimize summed squared position error over all eight intervals on the fit grid.
// Pairwise squared distances make each interpolation residual constant time.
function reduce(grid) {
  const n = grid.length
  const table = () => Array.from({ length: n }, () => new Float64Array(n))
  const d = table(),
    error = table()
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      const x = grid[a].p,
        y = grid[b].p
      let v = 0
      for (let i = 3 * count; i < x.length - 3 * count; i++) v += (x[i] - y[i]) ** 2
      d[a][b] = v
    }
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      let cost = 0
      for (let k = a + 1; k < b; k++) {
        const t = (grid[k].time - grid[a].time) / (grid[b].time - grid[a].time)
        const weight = grid[k + 1].time - grid[k - 1].time
        cost += weight * ((1 - t) * d[a][k] + t * d[k][b] - t * (1 - t) * d[a][b])
      }
      error[a][b] = Math.max(0, cost)
    }
  const back = []
  let best = Array(n).fill(Infinity)
  best[0] = 0
  for (let i = 0; i < 8; i++) {
    const scores = Array(n).fill(Infinity),
      ends = []
    for (let b = i + 1; b < n; b++)
      for (let a = i; a < b; a++) {
        const cost = best[a] + error[a][b]
        if (cost < scores[b]) {
          scores[b] = cost
          ends[b] = a
        }
      }
    back.push(ends)
    best = scores
  }
  let b = n - 1
  const frames = [grid[b]]
  while (back.length) {
    b = back.pop()[b]
    frames.unshift(grid[b])
  }
  return frames
}
