import { DynamicDrawUsage } from 'three'
import { clamp, mix, rad, sample, smooth, TAU, V } from './form.mjs'

// Coordinates of the open fan, in a frame that follows the extended arm.
const outline = [
  [0, 98, 2],
  [0.107, 106.3, 7.5],
  [0.2, 109, 14],
  [0.33, 106.6, 24],
  [0.53, 97.5, 38.7],
  [0.72, 84, 48.7],
  [0.9, 68, 54.5],
  [1, 58, 55.1],
]
export function spreadPlan(row, t, u, v, seed) {
  const d = u * 2 - 1,
    across = d * (0.82 + 0.18 * Math.sin(Math.PI * v))
  let s, c, h
  if (row === -2) {
    const [outer, back] = sample(outline, t)
    const root = 49 + (1 - t) * 9,
      front = -6.5 + 14 * t
    const angle = Math.atan2(back - front, outer - root)
    const offset = across * (5.6 + 1.45 * t) + 1.56 * Math.sin(Math.PI * v)
    s = mix(root, outer, v) - offset * Math.sin(angle)
    c = mix(front, back, v) + offset * Math.cos(angle)
    h = 0.9 * t
  } else if (row === -1) {
    const span = 60 - 57 * t
    s = span + (v - 0.6) * (4.8 - 5 * t) - across * 4.56
    c = mix(1.7 + 6.46 * t, 56 - 7 * t * t - 4.4 * t, v)
    h = 1.2 + t * 0.65
  } else if (row === 6) {
    s = (1 - u) * 90
    const leading = -7.2 + 13 * smooth(59, 97, s)
    c = mix(leading, 39 - 5 * (1 - smooth(0, 33, s)) - 9.8 * smooth(67, 96, s), v)
    h = 0.165
  } else if (row === 5) {
    s = (1 - u) * 67
    const arc = v * Math.PI
    c = -8 - 3.8 * Math.sin(arc) + 3.5 * smooth(55, 67, s)
    h = 1.4 + 4.4 * Math.cos(arc)
  } else if (row >= 7) {
    const tier = row - 7
    s = 61 - (61 - 2 * t) * t - across * 4.6 + v * (6.2 - 3 * t)
    c = mix(13.7 - 5.35 * tier, 34.8 - 7.19 * tier, v) + 2.35 * (seed - 0.5)
    h = -1.25 - tier * 0.415 + 0.9 * d * d
  } else {
    s = mix(59, 68, v) - t * (60 - 2 * t + 5 * v) - across * (5.34 + 0.15 * row)
    c = mix(17.5 - 6.63 * row, 36.9 - 8.08 * row, v) + 1.55 * (seed - 0.5)
    h = 2.57 + row * 0.36
  }
  s = clamp(s, 0, 115.96)
  const arch = 4.55 * Math.sin(Math.PI * clamp((c + 10) / 67)) - 0.059 * c
  h += arch - 0.48 * d * d + 0.23 * v + 0.45 * (seed - 0.5)
  return [s, c, h, d * 0.185, row === 5 ? v * Math.PI : 0]
}

// Integrate the shoulder sweep, wrist flexion and tip lag along arc length.
// Each station carries a chord and upper normal, so a twist changes both
// positions and the light reflected from each vane. Angles are art controls.
export function stations(side, phase, reach = 1, flare = 0) {
  const phaseRad = (phase + (side === 1 ? 0.002 : -0.002)) * TAU
  const upstroke = smooth(-0.06, 0.94, -Math.sin(phaseRad - 0.17))
  const driven = smooth(0.42, 0.98, reach)
  const folding = upstroke * (1 - 0.65 * flare) * driven
  const target = (56 + 7 * flare) * Math.cos(phaseRad) + 7 + 5 * flare
  const base = reach === 1 ? target : mix(-90, mix(-4, target, driven), smooth(0, 0.83, reach))
  const flex = (12 * Math.sin(phaseRad) - 31 * upstroke + 6 * Math.cos(phaseRad)) * driven
  const tip = (13 * Math.sin(phaseRad + 0.46) - 24 * upstroke) * driven
  const B = V(0.319, -0.94775, 0).normalize(),
    D = V(-B.y, B.x, 0)
  const Z = V(0, 0, side)
  const knots = []
  knots.angle = (base + 90) * rad
  const p = V(4.7, 0.68, -2 * side)
  for (let i = 0; i <= 116; i++) {
    const arm = smooth(0, 33, i),
      hand = smooth(22, 65, i),
      finger = smooth(45, 102, i)
    const angle = rad * (base + flex * hand + tip * finger)
    const sweep =
      rad *
      (smooth(11, 38, i) * (7.5 - 10 * arm + 6 * hand + folding * (16 + 15 * hand) + 19 * (1 - reach)))
    const twist =
      rad *
      ((4.5 + 13 * flare + 4 * Math.sin(phaseRad + 0.37)) * (0.5 + 0.5 * arm) -
        (29 * upstroke + 7) * finger)
    const span = Z.clone().multiplyScalar(Math.cos(angle)).addScaledVector(D, Math.sin(angle))
    const high = D.clone().multiplyScalar(Math.cos(angle)).addScaledVector(Z, -Math.sin(angle))
    const aft = B.clone().multiplyScalar(Math.cos(sweep)).addScaledVector(span, -Math.sin(sweep))
    span.multiplyScalar(Math.cos(sweep)).addScaledVector(B, Math.sin(sweep))
    if (i) p.addScaledVector(span, 1 - 0.117 * folding * arm)
    const chord = aft.clone().multiplyScalar(Math.cos(twist)).addScaledVector(high, -Math.sin(twist))
    const normal = high.multiplyScalar(Math.cos(twist)).addScaledVector(aft, Math.sin(twist))
    knots.push({ p: p.clone(), normal, chord, span, fan: 1 - folding * (0.076 + 0.263 * hand) })
  }
  return knots
}
export function actuate(mesh, plan, side) {
  const { position, normal } = mesh.geometry.attributes
  if (plan.length !== position.count) throw Error('Missing feather coordinates')
  const closed = position.array.slice(),
    closedN = normal.array.slice()
  mesh.frustumCulled = false
  position.setUsage(DynamicDrawUsage)
  normal.setUsage(DynamicDrawUsage)
  let last = 0
  let marker = -1,
    maxS = 0
  const { uv } = mesh.geometry.attributes
  // Center of the last intact flight-feather segment, inside the cutout.
  for (let i = 0; i < plan.length; i++) {
    if (uv.getX(i) === 0.5 && Math.abs(uv.getY(i) - 0.9) < 1e-5 && plan[i][0] > maxS) {
      marker = i
      maxS = plan[i][0]
    }
  }
  if (marker < 0) throw Error('Missing primary marker')
  const p = V(),
    n = V(),
    c = V(),
    initial = V()
  const D = V(0.94775, 0.319, 0).normalize()
  const hinge = V(4.7, 0.68, -2 * side)
  // Rotate the folded volume into the shoulder frame before opening the fan.
  // A straight path through world space can invert the entire outer wing.
  const orient = (p, cs, sn) => {
    const d = p.dot(D),
      z = side * p.z
    p.z = side * (cs * z - sn * d)
    return p.addScaledVector(D, (cs - 1) * d + sn * z)
  }
  const wave = (phase = 0, reach = 0, flare = 0) => {
    const open = clamp(reach)
    if (!open && !last) return
    if (!open) {
      position.array.set(closed)
      normal.array.set(closedN)
    } else {
      const curve = stations(side, phase, open, flare)
      const space = Math.sin(open * Math.PI)
      const cs = Math.cos(curve.angle),
        sn = Math.sin(curve.angle)
      for (let i = 0; i < position.count; i++) {
        const [s, t, h, slant, edge] = plan[i]
        const a = curve[Math.floor(s)],
          b = curve[Math.ceil(s)],
          u = s % 1
        c.lerpVectors(a.chord, b.chord, u)
        n.lerpVectors(a.normal, b.normal, u)
        p.lerpVectors(a.p, b.p, u)
          .addScaledVector(c, t * a.fan)
          .addScaledVector(n, h)
        if (edge) n.multiplyScalar(Math.cos(edge)).addScaledVector(c, -Math.sin(edge)).normalize()
        else
          n.addScaledVector(c, 0.00153 * t + slant * 0.34)
            .addScaledVector(a.span, -slant * 0.7)
            .normalize()
        initial.fromArray(closed, 3 * i)
        if (open < 1) orient(initial.sub(hinge), cs, sn).add(hinge)
        p.lerp(initial, 1 - open)
        p.z += side * space * (5.7 + 0.084 * s)
        p.x += space * 0.052 * s
        initial.fromArray(closedN, 3 * i)
        if (open < 1) orient(initial, cs, sn)
        n.lerp(initial, 1 - open).normalize()
        position.setXYZ(i, p.x, p.y, p.z)
        normal.setXYZ(i, n.x, n.y, n.z)
      }
    }
    last = open
    position.needsUpdate = normal.needsUpdate = true
  }
  const tip = () => V().fromBufferAttribute(position, marker).applyMatrix4(mesh.matrixWorld)
  // Distance along the authored open wing. The offline skin study uses these labels.
  const span = () => Float32Array.from(plan, (row) => row[0])
  return { wave, tip, marker, span }
}
