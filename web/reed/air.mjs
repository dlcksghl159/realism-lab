// Small mono effects, drawn once at the device rate. No audio downloads.
import { behavior } from './track.mjs'
const TAU = Math.PI * 2
export function effect(id, at) {
  if (!id.startsWith('wing')) return { kind: id, salt: 0, gain: 1 }
  const s = behavior(at)
  const away = Math.hypot(s.z, s.x * 0.75) / 1000
  const salt = Math.abs(Number(id.slice(4))) % 7
  return { kind: 'wing', salt, gain: (s.spread * (0.64 + 0.14 * Math.sin(17 * at))) / (1 + 1.9 * away) }
}

export function soundBed(duration, rate, salt = 0) {
  if (!(duration > 0 && duration < 32) || !Number.isInteger(rate) || rate < 8000 || rate > 384000)
    throw RangeError('Invalid sound length or rate')
  let state = (salt + 28518) * 19283
  function random(lo = 0, hi = 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return lo + ((hi - lo) * state) / 4294967296
  }
  const out = new Float32Array(Math.round(rate * duration))
  // Filter moving air through a two-pole band. No state is shared by bursts.
  function air(start, len, f0, f1, amp, q, peak, shape = 1.6) {
    const begin = Math.round(start * rate)
    const count = Math.round(len * rate)
    let low = 0,
      mid = 0
    const d = 1 / q
    const g0 = Math.tan(Math.PI * Math.min(0.38, f0 / rate)),
      g1 = Math.tan(Math.PI * Math.min(0.38, f1 / rate))
    for (let i = 0; i < count && begin + i < out.length; i++) {
      const u = i / count,
        g = g0 + (g1 - g0) * u
      const x = 2 * random() - 1
      const a = (mid + g * (x - low)) / (1 + g * (g + d))
      const b = low + g * a
      mid = 2 * a - mid
      low = 2 * b - low
      const e = u / peak
      const env = (e * Math.exp(1 - e)) ** shape * (1 - u * u) ** 2
      out[begin + i] += amp * d * a * env
    }
  }
  // A rapidly decaying, upward-gliding resonance for an entrained bubble.
  function bubble(start, f0, amp, damp, tilt = 0.24) {
    const j = Math.round(start * rate)
    const end = Math.min(j + Math.ceil(7 * damp * rate), out.length)
    const omega = TAU * Math.min(0.3 * rate, f0)
    let phase = 0
    for (let i = j; i < end; i++) {
      const u = (i - j) / (rate * damp)
      const leak = Math.exp(-u)
      phase += (omega * (1 + tilt * (1 - leak))) / rate
      out[i] += amp * leak * (1 - leak ** 8) * Math.sin(phase)
    }
  }
  function finish(peak) {
    let high = 1e-12
    for (let i = 0; i < out.length; i++) {
      out[i] *= Math.min(1, i / (rate * 0.0005), (out.length - 1 - i) / (0.006 * rate))
      high = Math.max(high, Math.abs(out[i]))
    }
    for (let i = 0; i < out.length; i++) out[i] *= peak / high
    return out
  }
  return { out, random, air, bubble, finish }
}

export function voice(kind, rate, salt = 0) {
  const length = { wing: 0.16, entry: 0.63, exit: 0.79, perch: 0.146, shutter: 0.18 }[kind]
  const { random: r, air, bubble, finish } = soundBed(length, rate, salt + kind.length)
  if (kind === 'entry' || kind === 'exit') {
    const out = kind === 'exit'
    const fall = out ? 0.23 : 0.141
    air(0, 0.29, 560, 119, 0.387, 1.06, 0.091)
    air(0.002, 0.42, 277, 90, 0.666, 1.57, 0.12)
    air(0.003, 0.26, 3100, 690, 0.196, 1.19, 0.133)
    air(0.006, 0.29, 6440, 1510, 0.065, 1, 0.14)
    for (let i = 0; i < (out ? 136 : 87); i++) {
      const t = 0.002 + (0.3 + fall) * r() ** 2.8
      const f = r(550, 3290)
      const a = Math.exp(-t / (1.55 * fall))
      air(t, r(0.009, 0.07), f, f * 0.58, 0.063 * a, 1.89, 0.18)
      const base = 410 + 4200 * r() ** 2
      bubble(t + r(0.002, 0.014), base, a * r(0.018, 0.088), 0.00072 + 1.8 / base, r(0.082, 0.218))
    }
    for (let i = 0; i < (out ? 12 : 8); i++) {
      const t = fall + r(0, 0.38)
      bubble(t, r(870, 2850), r(0.015, 0.039), r(0.0017, 0.0043), r(0.12, 0.29))
    }
    air(0.021, length - 0.021, 1750, 480, 0.12, 1.5, 0.233)
    air(0.026, length - 0.044, 3670, 610, 0.06, 1.86, 0.168)
    return finish(out ? 0.415 : 0.318)
  }
  if (kind === 'wing') {
    const p = r(0.88, 1.14)
    air(0, 0.147, 317 * p, 83, 0.93, 1.07, r(0.19, 0.29), 1.76)
    air(0.002, 0.118, 813 * p, 215, 0.15, 0.87, 0.29)
    air(0.007, 0.102, 2770, 715, 0.026, 1.083, r(0.23, 0.41))
    air(0.015, 0.145, 141, 274, 0.51, 1.3, 0.38, 1.567)
    return finish(0.087)
  }
  if (kind === 'perch') {
    for (let t of [0, 0.008, 0.021]) {
      air(t, 0.088, 706, 375, 0.6, 1.4, 0.027)
      air(t, 0.044, 3423, 1810, 0.28, 1.33, 0.027)
    }
    air(0.004, 0.135, 299, 210, 0.97, 2.5, 0.04)
    return finish(0.19)
  }
  for (const [t, g] of [
    [0, 1],
    [0.012, 0.35],
    [0.061, 0.81],
    [0.073, 0.22],
  ]) {
    air(t, 0.051, 2496, 1271, 0.76 * g, 1.54, 0.039)
    air(t, 0.094, 521, 395, 0.93 * g, 2.7, 0.032)
    air(t + 0.002, 0.032, 5431, 3390, 0.51 * g, 2.6, 0.032)
    bubble(t, 1010 * g + 317, 0.25 * g, 0.004, -0.032)
    bubble(t, 211, 0.163 * g, 0.006, 0)
  }
  return finish(0.49)
}

// Warm the filters first. Crossfade a continuation from the end with
// the original beginning, using the same time window in both channels.
export function breeze(rate = 22050, seconds = 6.4, salt = 8) {
  const span = Math.round(rate * seconds),
    fade = Math.round(rate * 0.95)
  const left = new Float32Array(span),
    right = left.slice()
  let seed = 37057 + salt
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  const layer = (lo, hi, level, pan, mod) => {
    const a = 1 - Math.exp((-TAU * lo) / rate),
      b = 1 - Math.exp((-TAU * hi) / rate)
    const x = level * Math.sqrt(1 - pan),
      y = level * Math.sqrt(1 + pan)
    let low = 0,
      high = 0,
      wind = 0
    const cycle = (mod * TAU) / span,
      shift = noise() * Math.PI
    for (let i = -fade; i < span + fade; i++) {
      const n = noise()
      low += (n - low) * a
      high += (n - high) * b
      if ((i & 127) === 0) wind += (noise() - wind) * 0.028
      if (i < 0) continue
      const j = i % span
      const gain = j < fade ? (i < span ? j / fade : 1 - j / fade) : 1
      const v = (high - low) * (1 + wind + Math.sin(cycle * i + shift) * 0.24) * Math.sqrt(gain)
      left[j] += v * x
      right[j] += v * y
    }
  }
  layer(82, 340, 0.018, 0.05, 2)
  layer(236, 1680, 0.0048, -0.85, 1)
  layer(360, 2930, 0.0039, 0.85, 3)
  layer(1880, 6600, 0.0012, -0.55, 4)
  return [left, right]
}
