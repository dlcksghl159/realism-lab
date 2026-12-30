/** The rigid crate and the brass line. See studies/threshold/sources/turn.md.
 * World +z points into the house, +x to screen right. Angles are radians.
 * One unit is one meter in this illustration. Contact includes tangency.
 */
export const A = 0.6,
  B = 0.2,
  GATE = 0.62
export const START = -2.5,
  END = 3
export const OMEGA = Math.PI / 3,
  ALPHA = Math.atan2(B, A)
export const R = Math.hypot(A, B)
export const TO_WIDE = ALPHA / OMEGA
export const LEADS = [0, 0.25162393615638984, 0.35, 1]
const q = Math.sqrt(R ** 2 - GATE ** 2),
  delta = Math.acos(GATE / R)
export const LAST_EARLY = -TO_WIDE - q - delta / OMEGA
export const FIRST_LATE = -TO_WIDE + q + delta / OMEGA
const EPS = 2e-14
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
export const angle = (at, press) => (press === null ? 0 : OMEGA * clamp(at - press, 0, 1))
export const signOf = (x) => (x === 0 ? 0 : x < 0 ? -1 : 1)

export function plan(at, press) {
  const yaw = angle(at, press),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [
    [-A, -B],
    [A, -B],
    [A, B],
    [-A, B],
  ].map(([u, v]) => [u * c + v * s, at - u * s + v * c])
}

export function cut(at, press) {
  const yaw = angle(at, press),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  if (Math.abs(at) > A * s + B * c + EPS) return null
  let l = (-A - at * s) / c,
    r = (A - at * s) / c
  if (s > 0) {
    l = Math.max(l, (at * c - B) / s)
    r = Math.min(r, (at * c + B) / s)
  }
  return { l, r, gap: GATE - Math.max(-l, r) }
}

// The greatest lateral reach at z = 0 occurs when a supporting corner
// touches the wall line. Use monotonicity inside each half of the turn.
// If the turn has not started or has stopped, clamp at the end pose.
export function nearest(press) {
  if (press === null) return { at: 0, gap: GATE - A, hit: false, side: 0 }
  const lead = -press - TO_WIDE
  const timeSign = -signOf(lead)
  const end = lead >= 0 ? OMEGA - ALPHA : ALPHA
  let lo = 0,
    hi = R * Math.sin(end)
  if (lead === 0) hi = 0
  for (let i = 0; i < 60; i++) {
    const d = (lo + hi) / 2
    if (d + Math.asin(d / R) / OMEGA < Math.abs(lead)) lo = d
    else hi = d
  }
  const d = (lo + hi) / 2,
    at = timeSign * d
  const gap = GATE - Math.sqrt((R - d) * (R + d))
  // A late turn can still meet the left jamb first. Select the witness
  // from the physical cross-section, independent of the sign of time.
  const { l, r } = cut(at, press)
  const side = Math.abs(l + r) <= EPS ? 0 : signOf(l + r)
  return { at, gap, hit: gap <= EPS, side }
}

export function sampled(press, hz = 60, phase = 0) {
  const band = Math.ceil(R * hz) + 1
  const hit = []
  for (let i = -band; i <= band; i++) {
    const t = (i + phase) / hz
    const row = cut(t, press)
    if (row && row.gap <= EPS) hit.push(t)
  }
  return hit
}

// Collision of the axis-aligned *envelope*, evaluated continuously.
// Overhang and intersection of the wall plane must happen at the same time.
export function outer(press) {
  if (press === null) return false
  const lead = -press - TO_WIDE
  const depth = (y) => A * Math.sin(y) + B * Math.cos(y)
  return (
    lead >= -delta / OMEGA - depth(ALPHA - delta) - EPS &&
    lead <= delta / OMEGA + depth(ALPHA + delta) + EPS
  )
}

export function inspect(press) {
  const near = nearest(press)
  return {
    ...near,
    press,
    yaw: angle(0, press),
    center: cut(0, press).gap <= EPS,
    box: outer(press),
    ticks: sampled(press).length,
    offset: sampled(press, 60, 0.5).length,
  }
}

// Adding a separate order makes the task testable. The load keeps moving
// past a contact so a replay can measure the overlap, without a solver.
export function delivery(press, turn, strict = true) {
  const row = inspect(press)
  const hit = row.hit
  const chosen = press !== null
  const onTime = chosen && press <= (strict ? -1 : 0)
  const right = turn ? onTime : !chosen
  const reason = hit
    ? 'contact'
    : right
      ? 'done'
      : chosen === turn
        ? 'late'
        : turn
          ? 'noTurn'
          : 'extraTurn'
  return { ...row, hit, onTime, right, reason }
}
