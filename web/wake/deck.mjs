import { segmentTimes } from '../../skills/realism-lab/scripts/response.mjs'
import {
  createTrial,
  retarget,
  focus,
  length,
  defaultSettings,
  modes,
  sites,
  visits,
} from './motion.mjs'
import { clamp } from './space.mjs'

export const phases = { water: 0.28, cloth: 3.5, camera: 1.45, marker: 2.65 }
export const views = ['3d', '2d']
export const defaults = { azimuth: 0.15, elevation: 0.095, distance: 4.95 }
export const rates = [12, 24, 30, 60, 120]
export const ticks = [15, 24, 30, 60, 90]
export const speeds = [1, 0.5, 0.25]
export const limits = { azimuth: [-Math.PI, Math.PI], elevation: [0.035, 0.55], distance: [3.65, 6.85] }
export const maxEntries = 32
export function rateOf(opt) {
  return opt.trial === 'camera' ? opt.rate : opt.trial === 'cloth' ? opt.hz : 60
}
// A shared link describes a paused, reproducible view. Keep performance choices
// local to each device. Only a small list of numeric control events can travel.
export function decode(hash, tags) {
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  const language = tags.find((tag) => p.has(tag)) || 'en'
  function one(k, choices, fallback, numeric = false) {
    if (!p.has(k)) return fallback
    const value = numeric ? Number(p.get(k)) : p.get(k)
    return choices.includes(value) ? value : fallback
  }
  function bounded(k, def, a, b) {
    const value = Number(p.get(k))
    return p.get(k) && isFinite(value) && value >= a && value <= b ? value : def
  }
  const trial = one('test', modes, 'water')
  const opts = {
    ...defaultSettings,
    trial,
    fixed: p.get('take') !== 'a',
    s: Math.round(bounded('s', 65, 0, 90)),
    angle: one('cross', [0, 60], 0, true),
    hz: one('hz', ticks, 30, true),
    rate: one('rate', rates, 24, true),
    omega: Math.round(bounded('k', 16, 6, 30)),
  }
  const orbit = Object.fromEntries(
    Object.keys(defaults).map((k) => [k, bounded(k, defaults[k], ...limits[k])]),
  )
  const events = []
  for (const raw of (p.get('path') || '').split('.').slice(0, maxEntries)) {
    if (!/^\d{1,7}-[012]$/.test(raw)) continue
    const [us, id] = raw.split('-').map(Number),
      t = us / 1e6
    if (t > length || (events.length && events.at(-1)[0] >= t)) continue
    events.push([t, id])
  }
  return {
    language,
    opts,
    orbit,
    events,
    view: one('view', views, '3d'),
    guide: p.get('ink') === '1',
    time: bounded('t', phases[trial], 0, length),
    speed: one('speed', speeds, 1, true),
    rms: p.get('rms') === '1',
    snapshot: p.has('t'),
  }
}
export function encode({ language, opts, orbit, events, view, guide, time, speed, rms }) {
  const p = new URLSearchParams()
  if (opts.trial !== 'water') p.set('test', opts.trial)
  if (!opts.fixed) p.set('take', 'a')
  if (view !== '3d') p.set('view', view)
  if (guide) p.set('ink', 1)
  if (rms) p.set('rms', 1)
  if (speed !== 1) p.set('speed', speed)
  for (const [key, field] of Object.entries({
    s: 's',
    angle: 'cross',
    omega: 'k',
    rate: 'rate',
    hz: 'hz',
  }))
    if (opts[key] !== defaultSettings[key]) p.set(field, opts[key])
  for (const name of Object.keys(defaults)) if (orbit[name] !== defaults[name]) p.set(name, orbit[name])
  if (events.length) p.set('path', events.map(([t, id]) => Math.round(t * 1e6) + '-' + id).join('.'))
  p.set('t', time)
  return '#' + language + '&' + p
}

export function edit(events, t, id) {
  t = Math.round(clamp(t, 0, length) * 1e6) / 1e6
  const prior = events.filter(([at]) => at < t)
  if (prior.length === maxEntries) return null
  return [...prior, [t, id]]
}

export function buildDeck(settings = {}, events = [], previous = null, cutMargin = 0) {
  const opts = { ...defaultSettings, ...settings }
  // Reselecting a focus item changes no force or support path. Keep the
  // cloth cache for the same configuration, independent of marker edits.
  const reuse =
    opts.trial === 'marker' &&
    previous?.run &&
    Object.keys(defaultSettings).every((key) => previous.run.opt[key] === opts[key])
  const run = reuse ? previous.run : createTrial(opts)
  const track = []
  if (opts.trial === 'marker') {
    for (const [t, id] of events) {
      const prev = track.at(-1)
      const scene = prev ? null : run.sample(t)
      function entry(fixed) {
        const flag = fixed ? 'b' : 'a'
        const start = prev?.[flag] || { ...(fixed ? scene.m2 : scene.m1), t }
        return retarget(start, t, id, opts.omega, fixed)
      }
      track.push({ t, a: entry(false), b: entry(true) })
    }
  }
  function manual(t) {
    for (let i = track.length - 1; i >= 0; i--) {
      if (track[i].t <= t)
        return { a: focus(track[i].a, t, opts.omega), b: focus(track[i].b, t, opts.omega) }
    }
    return null
  }
  const frame = (t, fixed) => run.sample(t, fixed, manual(t))
  const indicators = (t) => manual(t) ?? run.indicators(t)
  function read(t) {
    if (opts.trial !== 'marker') return frame(t, true).errors
    const { a, b } = indicators(t)
    return [a.error, b.error]
  }
  // Take the graph over a complete 8 s pass. Allow a jump back to a real
  // simulation tick. The two curves always have the same sample times.
  const rate = rateOf(opts)
  const curve = Array.from({ length: length * rate }, (_, i) => read(i / rate))
  const rms = [0, 1].map((j) => Math.sqrt(curve.reduce((sum, e) => sum + e[j] ** 2, 0) / curve.length))
  const maxima = [0, 1].map((j) => Math.max(...curve.map((e) => e[j])))
  let at = curve.findIndex((e) => e[0] >= maxima[0] - 1e-12) / rate
  // Peak A also checks times between the regular samples. Keep these
  // out of the time-weighted estimate and include them on the plot.
  const plot = curve.map((e, i) => [i / rate, e])
  const peakAt = (t) => {
    const errors = read(t)
    if (errors[0] > maxima[0] + 1e-12) {
      maxima[0] = errors[0]
      at = t
    }
    plot.push([t, errors])
    return errors[0]
  }
  if (opts.trial === 'marker') {
    const first = events.length ? events[0][0] : length
    const auto = [...visits.map((v) => v[0]), ...visits.map((v) => v[0] + 4)].filter((t) => t < first)
    const cuts = [...auto, ...events.map((v) => v[0])]
    for (const [j, start] of cuts.entries()) {
      const end = cuts[j + 1] ?? length
      // A new selection resets the distance at the boundary. Keep the
      // playback head just to its left. Event timestamps are in microseconds,
      // but the time field of a shared frame has full number precision.
      const closed = j === cuts.length - 1 && events.length > 0
      const last = Math.max(start, end - (closed ? 0 : cutMargin || Number.EPSILON * Math.max(1, end)))
      const point = indicators(start).a
      for (const dt of segmentTimes(point.p, point.v, sites[point.id], opts.omega, last - start)) {
        peakAt(Math.min(last, start + dt))
      }
    }
  } else if (opts.trial === 'water') {
    const probe = (t) => {
      const value = frame(t, false).errors[0]
      if (value > maxima[0] + 1e-12) {
        maxima[0] = value
        at = t
      }
      return value
    }
    for (let i = 0; i < curve.length; i++) {
      const v = curve[i][0]
      if (
        v < 0.000001 ||
        v < curve[(i + 1) % curve.length][0] ||
        v <= curve[(i + curve.length - 1) % curve.length][0]
      )
        continue
      let lo = Math.max(0, i - 1) / rate,
        hi = (i + 1) / rate
      for (let j = 0; j < 12; j++) {
        const a = lo + (hi - lo) / 3,
          b = hi - (hi - lo) / 3
        if (probe(a) > probe(b)) hi = b
        else lo = a
      }
    }
    peakAt(at)
  }
  plot.sort((a, b) => a[0] - b[0])
  return { frame, read, run, curve, rms, maxima, at, rate, plot }
}
