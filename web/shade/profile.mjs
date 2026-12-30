/** Mulberry, in millimetres. Y is up. The hanging shade opens downward from its fixed top. */
import { crease } from '../../skills/realism-lab/scripts/pleat.mjs'
export const bands = 14,
  pitch = 20,
  top = 140
export const rad = (deg) => (deg * Math.PI) / 180
export const areas = Object.freeze({ width: 640, height: 410, distance: 270 })
export const cylinders = Object.freeze({ r0: 100, r1: 100 })
export const taper = Object.freeze({ r0: 70, r1: 112 })

export function meridian(degrees, method = 'pleat', shape = cylinders) {
  if (!Number.isFinite(degrees) || degrees < 0 || degrees > 60) throw RangeError('Fold 0 to 60 degrees')
  if (!['scale', 'pleat', 'chord'].includes(method)) throw Error('Unknown profile')
  const { r0, r1 } = shape
  if (![r0, r1].every((n) => Number.isFinite(n) && n > pitch)) throw RangeError('Radius')
  const angle = rad(degrees)
  const rise = pitch * Math.cos(angle),
    depth = method === 'pleat' ? pitch * 0.5 * Math.sin(angle) : 0
  const rings = []
  for (let j = 0; j <= bands * 2; j++) {
    const v = j * 0.5
    const mid = j % 2 === 1
    const r = r0 + ((r1 - r0) * v) / bands
    rings.push({ v, mid, r: r - (mid ? depth : 0), y: top - v * rise, rest: r })
  }
  if (method === 'chord') {
    for (let i = 1; i < rings.length; i += 2) {
      const a = rings[i - 1],
        b = rings[i + 1]
      const { r, y } = crease(a, b, Math.hypot(pitch, b.r - a.r))
      rings[i].r = r
      rings[i].y = y
    }
  }
  return rings
}

export function facets(profile) {
  return profile.slice(1).map((b, i) => {
    const a = profile[i],
      h = a.y - b.y,
      dr = b.r - a.r,
      arc = Math.hypot(h, dr)
    if (h <= 0) throw Error('The crease passed its hoop')
    return {
      a,
      b,
      h,
      dr,
      arc,
      nr: h / arc,
      ny: dr / arc,
      gradient: -dr / h,
      area: Math.PI * (a.r + b.r) * arc,
      rest: Math.hypot((b.v - a.v) * pitch, b.rest - a.rest),
    }
  })
}

export function surface(f, t, azimuth) {
  const r = f.a.r + t * f.dr,
    az = rad(azimuth)
  const s = Math.sin(az),
    c = Math.cos(az)
  return {
    x: s * r,
    y: f.a.y - t * f.h,
    z: c * r,
    nx: s * f.nr,
    ny: f.ny,
    nz: c * f.nr,
    v: f.a.v + (f.b.v - f.a.v) * t,
  }
}

export function audience(yaw, elevation) {
  const a = rad(yaw),
    b = rad(elevation)
  const s = Math.sin(a),
    c = Math.cos(a),
    h = Math.sin(b),
    k = Math.cos(b)
  return { x: s * k, y: h, z: c * k, right: [c, 0, -s], up: [-s * h, k, -c * h] }
}

export function projected(p, view) {
  const dot = ([x, y, z]) => x * p.x + y * p.y + z * p.z
  return [dot(view.right), dot(view.up)]
}

export function scrimZ(x, bow = 0, standOff = 0) {
  return areas.distance + standOff - bow * (1 - ((2 * x) / areas.width) ** 2)
}

export function beamPoint(p, tilt, bow = 0, standOff = 0) {
  const z = scrimZ(p.x, bow, standOff)
  const y = p.y + (z - p.z) * Math.tan(rad(tilt))
  return { x: p.x, y, z, lit: Math.abs(p.x) <= areas.width / 2 && Math.abs(y) <= areas.height / 2 }
}
