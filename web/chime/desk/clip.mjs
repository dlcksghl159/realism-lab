// The desk uses integer ms for links and controls. The renderer and the
// audio source both take seconds. One clip has one clock for both lanes.
export const duration = 1600
export const middle = duration / 2
export const span = 100
export const sounds = ['short', 'gap', 'silent', 'steady']
export const cues = ['short', 'gap']
export const themes = ['glaze', 'flat']
export const sides = ['upper', 'lower']
export const guesses = ['pass', 'return', 'unsure']

export function routeFrom(hash, locales) {
  const [lang, mode, sound, edge, offset, signal, time, surface, lane, marks] = hash.slice(1, 193).split('/')
  const one = (v, choices) => choices.includes(v) ? v : choices[0]
  const integer = (s, lo, hi, step = 1) =>
    /^-?\d+$/.test(s) && +s >= lo && +s <= hi && +s % step === 0 ? Number(s) || 0 : 0
  return {
    locale: one(lang, locales),
    mode: one(mode, ['listen', 'follow']),
    condition: one(sound, sounds),
    edge: one(edge, ['first', 'second']),
    offset: integer(offset, -250, 250, 5),
    signal: one(signal, ['workshop', 'tone']),
    time: integer(time, 0, duration),
    surface: one(surface, themes),
    lane: mode === 'follow' ? one(lane, sides) : sides[0],
    closed: mode === 'follow' && +time === duration && marks === 'closed' && /^\d+$/.test(time),
  }
}

export function routeOf(s) {
  const parts = [s.locale, s.mode, s.condition, s.edge, s.offset, s.signal, s.time, s.surface]
  if (s.mode === 'follow') parts.push(s.lane)
  if (s.mode === 'follow' && s.time === duration && s.closed) parts.push('closed')
  return '#' + parts.join('/')
}

export function soundOf(s) {
  return {
    duration: duration / 1000, span: span / 1000, edge: s.edge, offset: s.offset / 1000,
    condition: s.condition, signal: s.signal, level: .12,
  }
}

export function pictureOf(s, width, time, hideMarks = false) {
  const lanes = s.mode === 'listen' ? [{}] : sides.map((side) => ({
    marked: !hideMarks, outcome: side === s.lane ? 'pass' : 'return',
  }))
  return { duration: duration / 1000, lanes, treatment: s.surface, width, height: width * 9 / 16, time: time / 1000 }
}

// One peak per column on a fixed vertical scale. Keep silent bins blank,
// even on a short mobile rail. The time readout uses the original samples.
export function peaks(samples, columns) {
  let path = '', i = 0
  for (let k = 0; k < columns; k++) {
    const end = Math.round((k + 1) * samples.length / columns)
    let high = 0
    while (i < end) high = Math.max(high, Math.abs(samples[i++]))
    if (high > 0) {
      const h = Math.min(19, Math.max(.5, Math.round(high * 560) / 2))
      path += 'M' + (k + .5) + ',' + (20 - h) + 'v' + (2 * h)
    }
  }
  return path
}
