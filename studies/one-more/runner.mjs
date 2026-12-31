// Local simulation. The sole public entry point is play(id, input).
const whole = (v, lo, hi) => Number.isInteger(v) && lo <= v && v <= hi
const round2 = v => Number(v.toFixed(2)) || 0

function atlas([width, pin, letters, scale]) {
  const widthAtRest = 8 * letters + 16
  const right = pin + 16 + widthAtRest <= width - 12
  const rendered = widthAtRest * scale / 100
  const left = right ? pin + 16 : pin - 16 - rendered
  const end = left + rendered
  const smallestMarginPx = Math.min(left, width - end)
  const clearance = right ? left - pin : pin - end
  return {
    ok: smallestMarginPx >= 12 && clearance === 16,
    side: right ? 'right' : 'left',
    labelSpanPx: [left, end],
    smallestMarginPx
  }
}

function observatory([start, target]) {
  const trace = Array.from({length: 7}, (_, i) => start + (target - start) * i / 6)
  const arc = Math.min(Math.abs(target - start), 360 - Math.abs(target - start))
  const steps = trace.slice(1).map((value, i) => Math.abs(value - trace[i]))
  const swept = steps.reduce((sum, distance) => sum + distance, 0)
  const ok = trace[6] === target && steps.every(d => Math.abs(d - arc / 6) < 1e-9)
  return {ok, headingsDeg: trace.map(round2), totalTurnDeg: round2(swept)}
}

function swatches([keyFrames, padStart, padFrames]) {
  const padEnd = padStart + padFrames
  let latched = false
  let heldSince = 0
  let physicalAge = 0
  let ok = true
  const advanceFrames = []
  for (let t = 0; t <= Math.max(keyFrames, padEnd); ++t) {
    // Frame events reach a common action latch. Apply releases before presses.
    const wasHeld = latched
    if (t === keyFrames || t === padEnd) latched = false
    if (t === 0 || t === padStart) latched = true
    if (!wasHeld && latched) heldSince = t
    const age = t - heldSince
    const advance = latched && (age === 0 || (age >= 12 && age % 4 === 0))
    if (advance) advanceFrames.push(t)

    // Compare against the state of the two physical switches.
    const physical = t < keyFrames || (t >= padStart && t < padEnd)
    physicalAge = physical ? physicalAge + 1 : 0
    const due = physicalAge === 1 || (physicalAge >= 13 && (physicalAge - 13) % 4 === 0)
    if (advance !== due) ok = false
  }
  return {ok, advanceFrames}
}

function foundry([x, z, selected]) {
  const projectedX = 6 * x / z
  const covered = z > 6 && Math.abs(projectedX) <= 2
  const marker = covered ? (selected ? 'hollow' : 'hidden') : 'solid'
  const nameVisible = !covered
  const clear = z <= 6 || Math.abs(x) * 3 > z
  const ok = nameVisible === clear &&
    (clear ? marker === 'solid' : selected ? marker === 'hollow' : marker === 'hidden')
  return {ok, marker, nameVisible}
}

function stage([yaw, right, forward]) {
  const magnitude = Math.hypot(right, forward)
  const active = Math.abs(right) > 25 || Math.abs(forward) > 25
  const gain = active ? 2 * (magnitude - 25) / magnitude : 0
  const theta = yaw * Math.PI / 180
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const dx = (c * right + s * forward) * gain
  const dz = (-s * right + c * forward) * gain
  const travel = Math.hypot(dx, dz)
  const required = 2 * Math.max(0, magnitude - 25)
  const along = (dx * c - dz * s) * right + (dx * s + dz * c) * forward
  const ok = Math.abs(travel - required) < 1e-9 &&
    Math.abs(along - required * magnitude) < 1e-8
  return {ok, travelCm: round2(travel), deltaXCm: round2(dx), deltaZCm: round2(dz)}
}

function drawer([hx, hy, rx, ry]) {
  let dragStarted = false
  for (const [x, y] of [[hx, hy], [rx, ry]]) {
    if (x * x + y * y >= 64) dragStarted = true
  }
  const printOpened = rx * rx + ry * ry < 64
  const tap = Math.max(Math.hypot(hx, hy), Math.hypot(rx, ry)) < 8
  return {ok: dragStarted === !tap && printOpened === tap, dragStarted, printOpened}
}

const cases = new Map([
  ['A', [4, ([w, x, n, s]) => whole(w,640,1280) && w % 80 === 0 &&
    whole(x,24,w-24) && whole(n,3,16) && whole(s,100,200) && s % 25 === 0, atlas]],
  ['B', [2, ([from, to]) => whole(from,0,359) && whole(to,0,359), observatory]],
  ['C', [3, ([k, p, n]) => whole(k,1,32) && whole(p,0,32) && whole(n,1,32), swatches]],
  ['D', [3, ([x, z, selected]) => whole(z,3,24) && whole(x,1-z,z-1) &&
    typeof selected === 'boolean', foundry]],
  ['E', [3, ([yaw, r, f]) => whole(yaw,0,330) && yaw % 30 === 0 &&
    whole(r,-100,100) && whole(f,-100,100) && r*r + f*f <= 10000, stage]],
  ['F', [4, a => Array.from(a).every(v => whole(v,-20,20)), drawer]]
])

export function play(id, input) {
  if (!cases.has(id)) throw new RangeError('Unknown case ID')
  const [length, valid, simulate] = cases.get(id)
  if (!Array.isArray(input) || input.length !== length || !valid(input)) {
    throw new RangeError('Input outside the published domain for ' + id)
  }
  return simulate(input)
}
