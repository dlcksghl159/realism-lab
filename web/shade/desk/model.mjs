// The score supplies both the camera and the movement. Hand edits replace
// individual fields. A camera cut changes neither the profile nor the clock.
import { count, rate, cuts, photograph } from '../score.mjs'
import { areas, cylinders, taper, top, pitch, bands, meridian, facets } from '../profile.mjs'
import { spill } from '../../../skills/realism-lab/scripts/pleat.mjs'

export const stills = [74, 131, 248, 306, 434]
export const spaces = ['shots', 'paper', 'scrim']
export const methods = ['scale', 'pleat', 'chord']
export const shapes = { cylinder: cylinders, taper }
export const limit = (v, min, max) => Math.min(max, Math.max(min, v))
export const wrap = (deg) => deg > 180 ? (deg + 180) % 360 - 180 :
  deg < -180 ? 180 - (180 - deg) % 360 : deg
export const bounds = {
  frame: [0, count - 1], split: [0, 100], fold: [0, 60], turn: [-180, 180], lamp: [0, 100],
  yaw: [-180, 180], pitch: [-65, 65], zoom: [70, 190], tilt: [0, 80], bow: [0, 65], shift: [-20, 80],
}
export const seats = { front: [0, 0], raised: [24, 18], side: [90, 0] }
export const clipFrame = (v) => limit(Math.floor(v), 0, count - 1)
export const movieTime = (time) => clipFrame(rate * time + 1e-6)
// Native movie timestamps can have an offset of a few ms after muxing.
// A seek targets the middle of an exposure. Decoded PTS label its beginning.
export const requestedTime = (frame) => (frame + .5) / rate
export const fromPTS = (time) => clipFrame(rate * time + .025)
export const startsFrame = (time) => Math.abs(rate * time - Math.round(rate * time)) < .025
export const cutOf = (frame) => cuts.findLastIndex((n) => n <= frame)
export const frameCode = (f) => String(f).padStart(3, '0')
export const direct = (lang, space = 'shots', frame = stills[0]) => ({
  lang, space, frame, source: 'live', split: 54,
  shape: space === 'scrim' ? 'taper' : 'cylinder', method: 'chord',
  fold: space === 'scrim' ? 53 : null, turn: null, lamp: space === 'scrim' ? 0 : null,
  yaw: space === 'scrim' ? 90 : 0, pitch: 0, zoom: 100, action: 'move',
  tilt: 68, bow: 65, shift: 0, cloth: true,
})

export function parseHash(hash, langs) {
  const [language, tab, time, ...fields] = hash.slice(1, 197).split('/')
  const one = (v, choices, fallback = choices[0]) => choices.includes(v) ? v : fallback
  const integer = (v, key, fallback) => {
    const [a, b] = bounds[key]
    return /^-?\d{1,3}$/.test(v) && +v >= a && +v <= b ? Number(v) || 0 : fallback
  }
  const s = direct(one(language, langs), one(tab, spaces), integer(time, 'frame', stills[0]))
  if (s.space === 'shots') {
    s.source = one(fields[0], ['live', 'film', 'wipe'])
    if (s.source === 'wipe') s.split = integer(fields[1], 'split', s.split)
  } else {
    const [shape, method, fold, turn, lamp, yaw, pitch, zoom, a, bow, shift, cloth] = fields
    s.shape = one(shape, Object.keys(shapes), s.shape)
    s.method = one(method, methods, s.method)
    for (const [key, value] of Object.entries({ fold, turn, lamp, yaw, pitch, zoom })) {
      if (value === 'auto' && ['fold', 'turn', 'lamp'].includes(key)) s[key] = null
      else s[key] = integer(value, key, s[key])
    }
    if (s.space === 'paper') s.action = one(a, ['move', 'orbit'])
    else {
      s.tilt = integer(a, 'tilt', s.tilt)
      s.bow = integer(bow, 'bow', s.bow)
      s.shift = integer(shift, 'shift', s.shift)
      s.cloth = cloth !== 'open'
    }
  }
  return s
}

export function route(s) {
  const seq = [s.lang, s.space, s.frame]
  if (s.space === 'shots') {
    seq.push(s.source)
    if (s.source === 'wipe') seq.push(s.split)
  } else {
    seq.push(s.shape, s.method, s.fold ?? 'auto', s.turn ?? 'auto', s.lamp ?? 'auto', s.yaw, s.pitch, s.zoom)
    if (s.space === 'paper') seq.push(s.action)
    else seq.push(s.tilt, s.bow, s.shift, s.cloth ? 'cloth' : 'open')
  }
  return '#' + seq.join('/')
}

export function view(s, frame = s.frame) {
  const p = photograph(frame)
  const fromFilm = s.space === 'shots'
  const screen = s.space === 'scrim' && s.cloth ?
    { tilt: s.tilt, bow: s.bow, standOff: s.shift, opacity: .72 } : null
  return {
    frame, camera: fromFilm ? 'shot' : s.space === 'paper' ? 'orbit' : 'diagram',
    fold: fromFilm ? p.fold : s.fold ?? p.fold,
    turn: fromFilm ? p.turn : s.turn ?? p.turn,
    lamp: fromFilm || s.lamp == null ? p.lamp : s.lamp / 100,
    shape: fromFilm ? 'cylinder' : s.shape, method: fromFilm ? 'chord' : s.method,
    yaw: s.yaw, pitch: s.pitch, zoom: s.zoom / 100, screen,
  }
}

// The metrics refer to the ideal rings in profile.mjs. Ripples, lacquer
// and ties in the room and the film are outside this geometric model.
export function inspect(opts, s) {
  const shape = shapes[opts.shape]
  const rings = meridian(opts.fold, opts.method, shape), spans = facets(rings)
  const bottom = rings.at(-1).y
  const lengthError = Math.max(...spans.map((f) => Math.abs(f.arc - f.rest)))
  const whole = (value) => spans.reduce((sum, f) => sum + value(f), 0)
  const areaLoss = 1 - whole((f) => f.area) / whole((f) => Math.PI * (f.a.rest + f.b.rest) * f.rest)
  const waistLoss = Math.max(...rings.filter((r) => r.mid).map((r) => 1 - r.r / r.rest))
  const gap = areas.distance + s.shift - s.bow - shape.r1
  const fall = areas.height / 2 - bottom
  const fullDrop = areas.height / 2 - top + bands * pitch
  const now = spill(gap, fall, s.tilt, 10)
  const worst = spill(gap, fullDrop, s.tilt, 10)
  return {
    rings, bottom, height: top - bottom, lengthError, areaLoss, waistLoss,
    gap, fall, fullDrop, now, worst,
  }
}

export const curve = Array.from({ length: count }, (_, frame) => top - photograph(frame).bottom)
