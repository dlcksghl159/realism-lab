/** Traveller positions in metres. Advance once for each delivered animation callback. */
export const loop = 96
export const intervalLimit = 250
export const approach = 24
export function position(x) {
  if (!Number.isFinite(x)) throw RangeError('Expected finite signed distance')
  return ((x % loop) + loop) % loop
}
export function ticket(x) {
  // Store millimetres with the same micrometre rounding as both drawing modules.
  return (Math.round(position(x) * 1e6) % (loop * 1e6)) / 1000
}
export function journey({ start = 0, goal = null } = {}) {
  if (goal !== null && ![12, 20, 28].includes(goal)) throw RangeError('Target distance')
  let last = null,
    total = 0,
    finished = false,
    n = 0
  const intervals = new Float64Array(720)
  const origin = position(start)
  const pose = (event) => ({
    d: position(origin + total),
    covered: Math.abs(total),
    event,
    error: goal === null || event !== 'stop' ? null : Math.abs(total) - goal,
  })
  function stale(now) {
    if (!Number.isFinite(now)) throw RangeError('Expected finite timestamp')
    return last !== null && (now < last || now - last > intervalLimit)
  }
  function tick(now, speed) {
    if (finished) throw Error('Trip has ended')
    if (!Number.isFinite(speed) || Math.abs(speed) > 8 || Math.abs(speed) < 1) throw RangeError('Speed')
    if (stale(now)) {
      finished = true
      return pose('gap')
    }
    if (last !== null && now > last) {
      const dt = now - last
      intervals[n++ % intervals.length] = dt
      total += speed * (dt / 1000)
    }
    last = now
    if (goal !== null && Math.abs(total) >= goal + approach - 1e-9) {
      finished = true
      total = Math.sign(total) * (goal + approach)
      return pose('limit')
    }
    return pose('run')
  }
  function stop(now, cancel = false) {
    if (finished) throw Error('Trip has ended')
    finished = true
    return pose(cancel ? 'cancel' : stale(now) || last === null ? 'gap' : 'stop')
  }
  function timing() {
    const times = intervals.slice(0, n).sort()
    const count = times.length
    if (count === 0) return null
    return {
      count,
      median: (times[(count - 1) >> 1] + times[count >> 1]) / 2,
      maximum: times[count - 1],
    }
  }
  return Object.freeze({ tick, stop, timing })
}

export function comparison(first, second, step) {
  let total = 0
  for (let y = 0; y < 3; y++) {
    let a = first.row(y, step),
      b = second.row(y, step)
    for (let x = 0; x < a.length; x++) if (a[x] !== b[x]) total += 180
  }
  return total
}
