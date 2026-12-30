// Build the line through the same horizontal cut as the drawing. All methods
// start from the same two-pixel grid. Count calls separately from leaf spans.
import { slopeEstimate, chordBound } from '../../skills/realism-lab/scripts/swell.mjs'
export function sectionScale(w, h) {
  const px = Math.min(h / 2.69, w / 3.06)
  return { px, horizon: 0.5 * h + 0.613 * px, mid: w * 0.463 }
}
export function sampleStrip(scene, w, h, method = 'slope', slopeDepth = 8) {
  if (
    !['slope', 'bound', 'local', 'coarse'].includes(method) ||
    !Number.isInteger(slopeDepth) ||
    slopeDepth < 0 ||
    slopeDepth > 8
  )
    throw Error('Check line method and split depth')
  const { sea, camera, t } = scene
  const scale = sectionScale(w, h),
    { px, mid } = scale
  const center = mid + px * (scene.body.p[0] - camera)
  let calls = 0,
    evaluations = 0,
    failed = 0
  function query(x) {
    const q = sea.at(camera + (x - mid) / px, 0, t, { tolerance: 0.00004 })
    if (!q.ok) throw Error('No inverse at line vertex')
    calls++
    evaluations += q.evaluations
    return q
  }
  let a = query(0)
  const vertices = [[0, a.y, null]]
  function span(x, y, p, q, depth) {
    const length = (y - x) / px
    const bound = method === 'bound' ? chordBound(sea, t, length, p, q) : null
    const split =
      method === 'local'
        ? depth < 2
        : method === 'slope'
          ? depth < slopeDepth && slopeEstimate(p, q, length) > 0.00045
          : bound > 0.001
    if (split && depth < 8) {
      const u = 0.5 * (x + y),
        m = query(u)
      span(x, u, p, m, depth + 1)
      span(u, y, m, q, depth + 1)
    } else {
      if (split) failed++
      vertices.push([y, q.y, bound])
    }
  }
  for (let i = 2; i <= w + 2; i += 2) {
    const b = query(i)
    if (method !== 'coarse' && Math.abs(i - 1 - center) <= 0.4 * px + 1) span(i - 2, i, a, b, 0)
    else vertices.push([i, b.y, null])
    a = b
  }
  return { vertices, calls, evaluations, failed, center, px }
}
