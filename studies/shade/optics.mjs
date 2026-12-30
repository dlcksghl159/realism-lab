/** A first-return test for opaque paper under a uniform theatrical net. No multiple scattering. */
import { areas, rad, surface, audience, beamPoint, projected } from '../../web/shade/profile.mjs'
const eps = 1e-6
export const T = 0.28,
  rho = 0.68,
  threshold = 1 / 255
export const dot = (p, d) => p.nx * d.x + p.ny * d.y + p.nz * d.z

// March a ray against linear radius r(y) on every span.
// Radius is positive throughout the clipped interval. Reject the launch point.
function hit(p, d, f) {
  const ry = f.a.r + (p.y - f.a.y) * f.gradient
  const rdot = d.y * f.gradient
  const A = d.x * d.x + d.z * d.z - rdot * rdot
  const b = d.x * p.x + d.z * p.z - rdot * ry
  const C = p.x * p.x + p.z * p.z - ry * ry
  function accept(t) {
    if (!(t > eps)) return false
    const y = p.y + t * d.y
    return y >= f.b.y - 1e-8 && y <= f.a.y + 1e-8
  }
  if (Math.abs(A) < 1e-12) return Math.abs(b) > 1e-10 && accept(-C / (2 * b))
  let D = b * b - A * C
  if (D < -1e-9) return false
  const q = -b - (b >= 0 ? 1 : -1) * Math.sqrt(Math.max(0, D))
  if (!q) return accept(-b / A)
  return accept(q / A) || accept(C / q)
}
export function clear(p, d, spans) {
  // A horizontal ray going out from the near side of a circular band cannot return.
  if (Math.abs(d.y) < 1e-13) return p.x * d.x + p.z * d.z >= -1e-10
  for (const f of spans) {
    if (d.y > 0 && f.a.y < p.y - eps) break
    if (d.y < 0 && f.b.y > p.y + eps) continue
    if (hit(p, d, f)) return false
  }
  return true
}

export function marks(spans, yaw = 0, elevation = 0) {
  const eye = audience(yaw, elevation)
  const world = spans.map((f) => surface(f, 0.5, 0))
  const ring = surface(spans[14], 0, 0)
  const measure = (p, i) => ({ i, point: p, xy: projected(p, eye), visible: clear(p, eye, spans) })
  return [...world, ring].map(measure)
}

export function trace(spans, settings = {}) {
  const { yaw = 0, elevation = 0, bow = 0, tilt = 68, around = 96, along = 3 } = settings
  const eye = audience(yaw, elevation)
  const light = audience(0, tilt)
  let visible = 0,
    faces = 0,
    aperture = 0,
    open = 0,
    leaked = 0,
    above = 0
  let total = 0,
    unblocked = 0,
    peak = 0,
    positiveArea = 0,
    projectedArea = 0,
    facingArea = 0
  let thresholdArea = 0,
    mean = 0,
    dark = 0,
    emissive = 0
  const direct = 1 / Math.cos(rad(tilt))
  const transfer = (beam, emission) => T * (emission + (T * rho * beam) / Math.PI)
  const screenReference = direct * light.z
  for (const f of spans) {
    for (let j = 0; j < along; j++) {
      const t = (j + 0.5) / along
      const radius = f.a.r + t * f.dr
      const patch = (radius * f.arc * 2 * Math.PI) / (around * along)
      for (let k = 0; k < around; k++) {
        const p = surface(f, t, ((k + 0.5) * 360) / around)
        const towards = dot(p, eye)
        total++
        const screen = beamPoint(p, tilt, bow, settings.standOff)
        if (screen.lit) aperture++
        const radiant = Math.max(0, dot(p, light))
        if (radiant > 0 && screen.lit) faces++
        if (towards <= 0) continue
        facingArea += patch * towards
        if (!clear(p, eye, spans)) continue
        visible++
        const a = patch * towards
        projectedArea += a
        dark += a * transfer(0, 0)
        emissive += a * transfer(0, 1)
        if (screen.lit) open++
        if (!screen.lit || radiant <= 0) continue
        unblocked++
        if (!clear(p, light, spans)) continue
        // Normalize a unit irradiance on the front of a flat screen. Transmission on both paths.
        const difference = transfer(radiant * direct, 0)
        leaked++
        positiveArea += a
        peak = Math.max(peak, difference)
        mean += a * difference
        if (difference > threshold) {
          above++
          thresholdArea += a
        }
      }
    }
  }
  return {
    total,
    aperture,
    faces,
    visible,
    open,
    unblocked,
    leaked,
    above,
    projectedArea,
    facingArea,
    positiveArea,
    thresholdArea,
    peak,
    mean: mean / projectedArea,
    dark: dark / projectedArea,
    emissive: emissive / projectedArea,
    intensity: direct,
    screenReference,
  }
}
