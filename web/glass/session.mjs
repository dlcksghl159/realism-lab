/** A run is one time on a prescribed path. Seeking never integrates another trajectory. */
import { START, END, clamp, nearest, delivery } from './motion.mjs'
import { offsets, lenses, nearPlanes } from './lens.mjs'
export const modes = ['run', 'timing', 'sight']
export const views = ['ride', 'plan', 'lens']
export const trials = ['tip', 'wall', 'crop']
export const speeds = [1, 0.5, 0.25, 0.1]
const orders = [
  [true, -1],
  [false, 1],
  [true, 1],
  [true, -1],
  [false, -1],
  [false, 1],
  [true, 1],
  [false, -1],
]
export const fmt = (x, d) => x.toFixed(d).replace(/^-0(\.0+)?$/, (s) => s.slice(1))
export const signed = (x, d) => (Number(fmt(x, d)) > 0 ? '+' : '') + fmt(x, d).replace('-', '−')
// Store one event on an integer nanosecond grid. This is a serialization
// convention. It says nothing about the precision of an input device.
export const eventTime = (t) => Math.round(t * 1e9) / 1e9
export const pose = (p) => delivery(p.press, p.turn, p.strict)

export function run(index = 0) {
  const [turn, side] = orders[index % orders.length]
  return {
    mode: 'run',
    view: 'ride',
    t: START,
    playing: false,
    speed: 1,
    phase: 'ready',
    press: null,
    turn,
    side,
    strict: false,
    repeat: true,
    index,
    offset: 0,
    lens: 48,
    near: 0.25,
    narrow: false,
    trial: 'tip',
    variant: 0,
  }
}

export function timing(ticks = 37, view = 'plan') {
  const press = -ticks / 60
  return { ...run(), mode: 'timing', t: nearest(press).at, view, press, phase: 'replay', speed: 0.25 }
}

export function sight(trial = 'tip', variant = 0) {
  const s = {
    ...run(),
    mode: 'sight',
    view: 'lens',
    trial,
    variant,
    repeat: false,
    press: null,
    phase: 'replay',
    speed: 0.25,
  }
  if (trial === 'wall') return { ...s, t: 2.3, side: 1, offset: 0.55, near: variant ? 0.45 : 0.1 }
  if (trial === 'crop') return { ...s, t: -0.65, side: -1, offset: 0.55, near: 0.25, narrow: !!variant }
  return { ...s, t: -0.78, side: variant ? 1 : -1, offset: variant ? -0.35 : 0.35 }
}

export function seek(s, t) {
  s.t = clamp(t, START, END)
  s.playing = false
  if (s.mode === 'run' && s.phase !== 'replay') s.phase = 'preview'
}

export function play(s) {
  if (s.t >= END) s.t = START
  if (s.mode === 'run' && s.phase === 'ready') s.phase = 'live'
  s.playing = true
}

export function advance(s, seconds) {
  if (!s.playing || !(seconds > 0)) return
  s.t = Math.min(END, s.t + seconds * s.speed)
  if (eventTime(s.t) >= END) {
    s.t = END
    s.playing = false
    if (s.phase !== 'preview') s.phase = 'replay'
  }
}

// A first press starts the cart. A new activation commits a single turn.
// Resume cannot silently count as a turn. Editing the timeline converts a run to a replay.
export function act(s) {
  if (s.mode !== 'run') {
    s.playing ? (s.playing = false) : play(s)
  } else if (s.phase === 'preview') {
    Object.assign(s, run(s.index), { view: s.view, speed: s.speed, strict: s.strict, repeat: s.repeat })
  } else if (s.phase === 'replay') {
    Object.assign(s, run((s.index + 1) % orders.length), {
      view: s.view,
      speed: s.speed,
      strict: s.strict,
      repeat: s.repeat,
    })
  } else if (!s.playing) {
    play(s)
  } else if (s.press === null) {
    s.press = eventTime(s.t)
  }
}

export function share(s, lang) {
  const params = new URLSearchParams()
  const start =
    s.mode === 'run' ? run(s.index) : s.mode === 'timing' ? timing() : sight(s.trial, s.variant)
  if (s.mode !== 'run') params.set('mode', s.mode)
  if (s.mode === 'run' && s.index) params.set('order', s.index + 1)
  if (s.mode === 'sight') {
    if (s.trial !== trials[0]) params.set('test', s.trial)
    if (s.variant) params.set('b', '1')
  }
  for (const k of [
    'view',
    'speed',
    'offset',
    'lens',
    'near',
    'side',
    'repeat',
    'strict',
    'narrow',
    'turn',
  ]) {
    if (s[k] !== start[k]) params.set(k, typeof s[k] === 'boolean' ? Number(s[k]) : s[k])
  }
  // Freeze a real run as an inspection, without restarting the input clock on load.
  if (s.mode === 'run' && s.phase !== 'ready')
    params.set('watch', s.phase === 'replay' ? '1' : 'preview')
  if (s.press !== start.press) params.set('press', s.press === null ? 'none' : s.press)
  if (s.t !== start.t) params.set('t', s.t)
  const rest = params.toString()
  return '#' + lang + (rest ? '&' + rest : '')
}

export function readHash(hash, available) {
  const [code, ...args] = hash.replace(/^#/, '').slice(0, 570).split('&')
  const lang = available.includes(code) ? code : 'en'
  const p = new URLSearchParams(args.join('&'))
  const one = (k, choices, other) => choices.find((x) => String(x) === p.get(k)) ?? other
  const number = (k, a, b, other) => {
    const v = p.get(k)
    if (!v || !/^-?(?:\d+\.?\d*|\.\d+)(e-?\d+)?$/.test(v)) return other
    const n = Number(v)
    return n >= a && n <= b ? n : other
  }
  const mode = one('mode', modes, 'run')
  const base =
    mode === 'run'
      ? run(Math.floor(number('order', 1, orders.length, 1)) - 1)
      : mode === 'timing'
        ? timing()
        : sight(one('test', trials, 'tip'), one('b', [0, 1], 0))
  const s = {
    ...base,
    view: one('view', views, base.view),
    t: number('t', START, END, base.t),
    speed: one('speed', speeds, base.speed),
    lens: one('lens', lenses, base.lens),
    near: one('near', nearPlanes, base.near),
    offset: one('offset', offsets, base.offset),
    side: one('side', [-1, 1], base.side),
  }
  for (const k of ['turn', 'repeat', 'strict', 'narrow']) s[k] = !!one(k, [0, 1], +base[k])
  s.press = number('press', START, END, base.press)
  if (mode === 'run') {
    if (p.get('watch') === '1') s.phase = 'replay'
    else if (s.press !== null || s.t > START || p.get('watch') === 'preview') s.phase = 'preview'
  }
  return { s, lang }
}
