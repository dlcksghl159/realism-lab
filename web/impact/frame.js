// Orthographic projection shared by the meshes, annotations and fit tests.
// Fit the focus surface around fixed display controls before drawing a sample.
export function frame(width, height, e, phase, view) {
  const beta = view.tilt ? Math.PI * 0.285 : 0
  const sin = Math.sin(beta),
    cos = Math.cos(beta)
  const { row, goal } = e
  const upper = (row.y + 0.18) * sin + row.radius
  const lower = (row.y - 0.18) * sin - row.radius
  const controls = width > 381 ? 64 : 54
  let s,
    x = 0,
    z,
    y = 0
  if (view.zoom) {
    x = goal[0]
    z = goal[1]
    // Leave space around the nearest point even if the target is high.
    const hi = Math.max(0.195, upper + 0.04)
    const lo = Math.min(-0.14, lower - 0.04)
    s = Math.min(width / 0.76, height / 0.56, (height - (width < 510 ? controls + 7 : 0)) / (hi - lo))
    if (view.tilt) {
      const lift = width < 510 ? controls / (2 * s) : 0
      y = ((hi + lo) / 2 + lift) / sin
    }
  } else {
    // Reserve room for the full target and the arm, then shift the origin only
    // when the target would cross the clock or the camera buttons.
    s = Math.min(width / 2.74, height / (view.tilt ? 1.54 : 1.79))
    const peak = -goal[1] * cos + upper
    const base = Math.max(0.32 * cos, goal[1] * cos - lower)
    const widthAt = s * (Math.abs(goal[0]) + row.radius)
    const upperGuard = width / 2 - widthAt > (goal[0] < 0 ? 144 : 177) ? 10 : controls
    const lowGuard = width / 2 + s * (goal[0] - row.radius) < 159 ? 80 : 10
    const topNeed = Math.max(1.12 * cos + 8 / s, peak + upperGuard / s)
    if ((topNeed + base) * s + lowGuard > height) {
      s = Math.min(
        s,
        (height - lowGuard - 8) / (1.12 * cos + base),
        (height - lowGuard - upperGuard) / (peak + base),
      )
    }
    const centre = view.tilt ? 0.48 * cos - 0.015 * sin : 0.462
    const lo = Math.max(1.12 * cos + (8 - height * 0.5) / s, peak + (upperGuard - height * 0.5) / s)
    const hi = (height * 0.5 - lowGuard) / s - base
    z = -Math.max(lo, Math.min(hi, centre)) / cos
  }
  const project = ([u, v], h = 0) => [
    width * 0.5 + (u - x) * s,
    height * 0.5 + ((v - z) * cos - (h - y) * sin) * s,
  ]
  return { x, y, z, beta, sin, cos, project, s, width, height, phase }
}
