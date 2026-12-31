import {historySeconds, ink} from "./stage.mjs"

export const epsilon = 1e-9

export function inverse(view, x, rear = false) {
  if (view === "Flat") return -x / 24 - (rear ? 2 : 0)
  const u = x / 480
  return ((rear ? -1 : 1) * Math.sqrt(1 + u * u) - 1 - 20 * u) / (1 + 1.5 * u)
}

// Read colours in the camera's coordinates. x points toward the gate. No pose data.
export function observe(frame, age) {
  const {view, pixels, width, mid, direction, scale, gate} = frame
  let nose = -Infinity, back = Infinity, tail = Infinity, ahead = -Infinity
  for (let col = 0; col < width; ++col) {
    if (pixels[mid * width + col] < ink) {
      const x = (col + 0.5 - gate) * direction
      nose = Math.max(nose, x)
      back = Math.min(back, x)
    }
  }
  if (!Number.isFinite(nose)) throw Error("No felt on equator")
  if (age === 0) {
    for (let i = 0; i < pixels.length; ++i) {
      if (pixels[i] !== ink) continue
      const x = (i % width + 0.5 - gate) * direction
      tail = Math.min(tail, x)
      ahead = Math.max(ahead, x)
    }
  }
  const rim = {age, lo: inverse(view, (nose + 1) / scale), hi: inverse(view, nose / scale)}
  const stripe = tail < back ? {
    age: historySeconds, lo: inverse(view, tail / scale, true), hi: inverse(view, (tail - 1) / scale, true),
  } : null
  return {rim, stripe, advance: Math.max(0, ahead - nose), hasInk: Number.isFinite(tail)}
}

export function fit(rows) {
  if (rows.length < 2) return null
  const t = rows.reduce((sum, r) => sum + r.age, 0) / rows.length
  const g = rows.reduce((sum, r) => sum + (r.lo + r.hi) / 2, 0) / rows.length
  let xx = 0, xy = 0
  for (const {age, lo, hi} of rows) {
    xx += (age - t) ** 2
    xy += (age - t) * ((lo + hi) / 2 - g)
  }
  const v = xy / xx, present = g - v * t
  return v > epsilon && present >= 0 ? 1000 * present / v : null
}

// For a fixed speed V the present gap must be in every [lo−Va, hi−Va].
// Intervals in one dimension intersect iff all pairs overlap.
export function feasible(input) {
  const rows = []
  for (const r of [...input].sort((a, b) => a.age - b.age)) {
    const prev = rows.at(-1)
    if (prev && prev.age === r.age) {
      prev.lo = Math.max(prev.lo, r.lo)
      prev.hi = Math.min(prev.hi, r.hi)
    } else rows.push({...r})
    if (rows.at(-1).lo > rows.at(-1).hi + epsilon) return null
  }
  let slow = 0, fast = Infinity
  for (let j = 0; j < rows.length; ++j) {
    const r = rows[j]
    if (r.hi < -epsilon) return null
    if (r.age) fast = Math.min(fast, r.hi / r.age)
    for (let i = 0; i < j; ++i) {
      const prev = rows[i], dt = r.age - prev.age
      slow = Math.max(slow, (r.lo - prev.hi) / dt)
      fast = Math.min(fast, (r.hi - prev.lo) / dt)
    }
  }
  if (fast <= epsilon || slow > fast + epsilon) return null
  const early = fast === Infinity ? 0 : 1000 * Math.max(0, ...rows.map(r => r.lo / fast - r.age))
  const late = slow <= epsilon ? Infinity : 1000 * Math.min(...rows.map(r => r.hi / slow - r.age))
  return {early, late: Math.max(early, late)}
}

export function middle(range) {
  return Number.isFinite(range.late) ? (range.early + range.late) / 2 : null
}

export function predict(observations) {
  const rows = observations.map(o => o.rim)
  if (rows[0]?.age !== 0 || rows.some((r, i) => i && r.age <= rows[i - 1].age))
    throw Error("Supply visible poses from the last one back in time")
  const fitted = fit(rows)
  let rim = feasible(rows)
  while (!rim && rows.length > 1) {
    rows.pop()
    rim = feasible(rows)
  }
  if (!rim) throw Error("Invalid last pose")
  const {hasInk, stripe, advance} = observations[0]
  let extra, reason
  if (!hasInk) reason = "none"
  else if (!stripe) reason = "short"
  else if (advance > 0) reason = "ahead"
  else {
    extra = feasible([...rows, stripe])
    reason = extra ? "used" : "conflict"
  }
  const combined = extra ?? rim
  return {
    kept: rows.length, reason,
    Fit: {ms: fitted}, Rim: {ms: middle(rim), ...rim}, Ink: {ms: middle(combined), ...combined},
  }
}
