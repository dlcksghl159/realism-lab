// All durations use the simulation tick, even when advancing at a fraction of normal playback speed.
export const before = 12,
  after = 12
export const takeNames = { N: 'original', U: 'up', D: 'down' }
export const rates = [1, 0.5, 0.25]
export const spans = [36, 60, 90]
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

export function instant(clock, tick, body = false) {
  const u = clamp(tick / clock.ticks, 0, 1)
  const phase = clock.at(u)
  return {
    u,
    phase,
    heightPhase: body ? phase : u,
    prepare: clamp(-tick / before, 0, 1),
    settle: clamp((tick - clock.ticks) / after, 0, 1),
  }
}

export function probe(clock, tick, y, body) {
  const { u, heightPhase } = instant(clock, tick, body)
  const height = (t) => 584 * t * (1 - t)
  const rule = height(u),
    drawing = height(heightPhase)
  return {
    x: 260 + 440 * u,
    y: 397 - y,
    rule,
    drawing,
    clears: rule >= y - 1e-9,
    shown: drawing >= y - 1e-9,
  }
}

// A value that is half a tick between two samples belongs to the later sample.
export function tickAt(x, n) {
  return clamp(Math.floor((n * (x - 260)) / 440 + 0.5), 1, n - 1)
}

export function shuffled(random = Math.random) {
  const order = ['N', 'U', 'D']
  for (let i = order.length - 1; i > 0; --i) {
    const j = Math.floor(random() * (i + 1))
    const temp = order[i]
    order[i] = order[j]
    order[j] = temp
  }
  return order
}

export function playhead(start, elapsed, ratio, n) {
  return Math.min(n + after, start + Math.floor(Math.max(0, elapsed) * 0.06 * ratio + 1e-8))
}

export function routeOf(s) {
  if (s.mode === 'blind') return '#' + s.locale + '/blind'
  return (
    '#' +
    [
      s.locale,
      s.mode,
      s.take,
      s.curve,
      s.body ? 'body' : 'pose',
      s.n,
      s.tick,
      s.rate,
      Number(s.rig),
      s.gate,
      s.height,
    ].join('/')
  )
}

export function routeFrom(hash, languages) {
  const fields = hash.slice(1, 193).split('/')
  const one = (v, choices, fallback) => (choices.includes(v) ? v : fallback)
  const num = (s, min, max, fallback) =>
    Number.isInteger(+s) && s !== '' && +s >= min && +s <= max ? +s : fallback
  const [l, m, d, c, a, n, t, r, g, k, y] = fields
  const mode = one(m, ['jump', 'line', 'blind'], 'jump')
  const locale = one(l, languages, 'en')
  const length = one(+n, spans, 60)
  const gate = num(k, 1, length - 1, Math.round(length / 4))
  const blind = mode === 'blind'
  return {
    mode,
    locale,
    take: blind ? 'N' : one(d, ['N', 'U', 'D'], mode === 'line' ? 'U' : 'N'),
    curve: blind ? 'cubic' : one(c, ['linear', 'cubic', 'rational'], 'cubic'),
    body: blind ? false : one(a, ['body', 'pose'], mode === 'line' ? 'body' : 'pose') === 'body',
    n: blind ? 60 : length,
    tick: blind
      ? -before
      : num(t, -before, length + after, mode === 'line' ? gate : Math.floor(length * 0.48)),
    rate: blind ? 1 : one(+r, rates, 1),
    rig: !blind && g === '1',
    gate: blind ? 15 : gate,
    height: blind ? 116 : num(y, 1, 146, 116),
  }
}
