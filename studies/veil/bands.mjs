// MIT. Display-linear values in [0, 1]. Axial distances in metres.
// See bands.md for the limits of the uniform and permuted controls.

const depths = Object.freeze([4, 8, 16])
const density = 0.08
const uniform = Math.sqrt(depths.reduce((s, z) => s + Math.exp(-2 * density * z), 0) / depths.length)

export const rail = Object.freeze({
  width: 960, height: 540, fps: 60, focalPx: 480, speed: 4,
  depths, density, fog: 0.25, uniform, levels: Object.freeze([0.13, 0.37])
})

function finite(value, name) {
  if (!Number.isFinite(value)) throw new RangeError(name + ' must be a finite number')
}

function unit(value) {
  if (!(Number.isFinite(value) && value >= 0 && value <= 1)) {
    throw new RangeError('Expected a value in [0, 1]')
  }
}

function index(value, length) {
  if (!(Number.isInteger(value) && value >= 0 && value < length)) {
    throw new RangeError('Index outside the fixture')
  }
}

// Fraction of scene light retained. The permuted control reassigns the three
// existing coefficients in reverse depth order, independent of screen row.
export function transmission(mode, z) {
  finite(z, 'z')
  if (z < 0) throw new RangeError('Negative depth')
  switch (mode) {
    case 'depth': return Math.exp(-density * z)
    case 'uniform': return uniform
    case 'clear': return 1
    case 'permuted': {
      const i = depths.indexOf(z)
      if (i < 0) throw new RangeError('Permutation requires a strip depth')
      return Math.exp(-density * depths[depths.length - 1 - i])
    }
    default: throw new RangeError('Unknown atmosphere')
  }
}

export function blend(linear, t, fog = rail.fog) {
  unit(linear)
  unit(t)
  unit(fog)
  return t * linear + (1 - t) * fog
}

export function encodeSRGB(linear) {
  unit(linear)
  const v = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055
  return Math.round(255 * v)
}

export function decodeSRGB(byte) {
  index(byte, 256)
  const v = byte / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

export function projectX(worldX, z, seconds, speed = rail.speed) {
  finite(worldX, 'worldX')
  finite(z, 'z')
  finite(seconds, 'seconds')
  finite(speed, 'speed')
  if (z <= 0) throw new RangeError('Projection needs positive depth')
  return rail.width / 2 + rail.focalPx * (worldX - speed * seconds) / z
}

// A pixel samples the centre x + 0.5. The left edge of each bar belongs
// to that bar. Positive camera motion slides the pattern to the left.
export function makeBands(options = {}) {
  const keys = ['mode', 'pitch', 'order', 'phase', 'framePhase', 'speed']
  if (!options || typeof options !== 'object' || Array.isArray(options) ||
      Object.keys(options).some(key => !keys.includes(key))) {
    throw new TypeError('Invalid band options')
  }
  const { mode = 'depth', pitch = 'screen', order = depths,
    phase = 0, framePhase = 0, speed = rail.speed } = options
  if (pitch !== 'screen' && pitch !== 'world') throw new RangeError('Unknown pitch')
  if (!Array.isArray(order) || order.length !== depths.length || !depths.every(z => order.includes(z))) {
    throw new RangeError('Expected a permutation of 4, 8, 16')
  }
  for (const angle of [phase, framePhase]) {
    if (!(Number.isFinite(angle) && angle >= 0 && angle < 1)) throw new RangeError('Phase outside [0, 1)')
  }
  finite(speed, 'speed')
  const height = rail.height / depths.length
  const bands = Object.freeze(order.map((z, i) => {
    const periodPx = pitch === 'screen' ? 60 : rail.focalPx / z
    const leftPx = speed * (rail.focalPx / rail.fps / z)
    finite(leftPx, 'step')
    const t = transmission(mode, z)
    const [dark, light] = rail.levels.map(y => encodeSRGB(blend(y, t)))
    return Object.freeze({ z, y: i * height, height, periodPx, leftPx, t, dark, light })
  }))

  function start(band, frame) {
    if (!(Number.isSafeInteger(frame) && frame >= 0)) throw new RangeError('Invalid frame')
    const p = band.periodPx
    const offset = phase * p + (frame + framePhase) * band.leftPx
    if (Math.abs(offset) >= 2 ** 52) throw new RangeError('Offset too large for pixel centres')
    // The principal point (480 px) is a whole number of every possible period.
    return ((Math.floor(offset + 0.5) % p) + p) % p
  }

  function sample(x, y, frame) {
    index(x, rail.width)
    index(y, rail.height)
    const b = bands[Math.floor(y / height)]
    return (x + start(b, frame)) % b.periodPx < b.periodPx / 2 ? b.dark : b.light
  }

  // One row suffices for all 180 scanlines in a band. Reuse out to avoid allocation.
  function row(i, frame, out = new Uint8Array(rail.width)) {
    index(i, bands.length)
    if (!(out instanceof Uint8Array || out instanceof Uint8ClampedArray) || out.length !== rail.width) {
      throw new RangeError('Expected a 960-byte row')
    }
    const b = bands[i]
    const offset = start(b, frame)
    for (let x = 0; x < rail.width; ++x) {
      out[x] = (x + offset) % b.periodPx < b.periodPx / 2 ? b.dark : b.light
    }
    return out
  }

  return Object.freeze({ bands, sample, row })
}
