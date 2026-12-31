/** Paper, wood and room air. Synthesize original unpitched sound effects from the same movement as the image. */
import { writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { duration, pose } from '../../../web/shade/score.mjs'

export const hz = 48000
const length = duration * hz
const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(x, max))
function dice(seed) {
  let v = seed >>> 0
  return (lo = 0, hi = 1) => {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0
    return lo + (v / 4294967296) * (hi - lo)
  }
}
// A constant-peak band-pass filter. No oscillators or pitched instruments.
function filter(f, q = 0.8) {
  const w = (2 * Math.PI * f) / hz,
    a = Math.sin(w) / (2 * q)
  const b = a / (1 + a),
    c = (2 * Math.cos(w)) / (1 + a),
    d = (1 - a) / (1 + a)
  let x = 0,
    xx = 0,
    y = 0,
    yy = 0
  return (input) => {
    const next = b * (input - xx) + c * y - d * yy
    xx = x
    x = input
    yy = y
    y = next
    return y
  }
}

export function motion(t) {
  const d = 0.0005,
    a = pose(t - d),
    b = pose(t + d)
  return {
    speed: (b.bottom - a.bottom) / (2 * d),
    fold: (b.fold - a.fold) / (2 * d),
    spin: (b.turn - a.turn) / (2 * d),
  }
}

// Fibers catch and let go at uneven intervals in material travel. A reversal has its own history.
export function creaks() {
  const dice1 = dice(90431),
    events = []
  let remaining = 1.45
  let end = pose(0).bottom
  for (let i = 1; i <= duration * 1000; i++) {
    const t = i / 1000,
      next = pose(t).bottom,
      step = Math.abs(next - end)
    remaining -= step
    if (remaining <= 0) {
      const time = t + remaining / step / 1000
      const { speed } = motion(time)
      events.push({
        time,
        kind: 'fiber',
        speed,
        gain: dice1(0.04, 0.46) ** 1.24 * (0.38 + Math.sqrt(Math.abs(speed) / 65)),
        pan: dice1(-0.42, 0.42),
      })
      remaining += 0.26 + 3.64 * dice1() ** 2
    }
    end = next
  }
  return events
}

export function printSound() {
  const rand = dice(41)
  const L = new Float64Array(length),
    R = new Float64Array(length)
  const white = () => rand(-1, 1)
  const paper = filter(3900, 0.64),
    body = filter(560, 0.78),
    ridge = filter(1320, 1.7),
    hiss = filter(7210, 0.9)
  const swivel = filter(318, 0.61),
    frame = filter(168, 1.75)
  const air = () => [filter(138, 0.6), filter(890, 0.48), filter(3180, 0.54)]
  const shade = air(),
    wall = air(),
    soft = air()
  function room(bands) {
    const x = white()
    return bands[0](x) * 1.1 + bands[1](x) * 0.101 + bands[2](x) * 0.015
  }
  let m = motion(0),
    n = motion(0.001),
    ruffle = 0.5
  for (let i = 0; i < length; i++) {
    const t = i / hz
    if (i && i % 48 === 0) {
      m = n
      n = motion(t + 0.001)
    }
    const u = (i % 48) / 48
    const vel = (k) => Math.abs(m[k] * (1 - u) + n[k] * u)
    const travel = Math.sqrt(vel('speed') / 64),
      crease = Math.sqrt(vel('fold') / 24),
      turn = Math.sqrt(vel('spin') / 10)
    if (i % 1667 === 0) ruffle = rand(0.48, 1.2)
    const g = 0.5 * (0.88 + Math.sin(t * 5.2) * 0.14 + Math.sin(t * 12.87) * 0.086) + 0.5 * ruffle
    const x = white(),
      y = white()
    const rustle = (paper(x) * 0.13 + hiss(x) * 0.044 + ridge(x) * 0.36) * crease * g
    const flex = body(y) * travel * 0.48 + swivel(y) * turn * 0.09 + frame(y) * travel * 0.32
    const drift = 0.89 + 0.17 * Math.sin(0.7 * t) + 0.09 * Math.sin(2.3 * t)
    const common = 0.22 * flex + 0.15 * rustle + 0.04 * room(shade) * drift
    L[i] = common + 0.028 * room(wall) * drift
    R[i] = common + 0.028 * room(soft) * drift
  }
  function brush(time, amplitude, side, center, band, attack, decay) {
    const j = Math.round(time * hz),
      low = filter(center, band)
    for (let i = 0; i < decay * hz * 7 && i + j < length; i++) {
      const k = i / hz,
        sample = amplitude * low(white()) * (1 - Math.exp(-k / attack)) * Math.exp(-k / decay)
      L[j + i] += sample * Math.sqrt(1 - side)
      R[j + i] += sample * Math.sqrt(1 + side)
    }
  }
  for (const e of creaks()) {
    const { time: t, gain, pan } = e,
      side = e.speed > 0 ? 1 : 0.74
    const wood = rand() < 0.16
    brush(
      t,
      gain,
      pan,
      rand(1520, 4960) * side,
      rand(0.7, 2.3),
      rand(0.0001, 0.0025),
      rand(0.002, 0.008),
    )
    brush(t + 0.001, gain * 1.14, pan, rand(330, 1150), rand(1.1, 2.2), 0.00061, rand(0.004, 0.012))
    if (wood) brush(t + 0.008, gain * 1.28, pan, rand(115, 315), 1.94, 0.0013, rand(0.012, 0.053))
    // A cluster of short friction releases as a crease yields under tension.
    if (rand() < 0.62) {
      const m = rand(1480, 3650),
        h = rand(0.009, 0.032),
        near = rand(-0.14, 0.14)
      let d = rand(0.001, 0.005)
      for (let j = 0; j < 11; j++) {
        brush(
          t + d,
          gain * rand(0.16, 0.77) * (1 - j / 12) ** 0.7,
          pan + near,
          m * rand(0.73, 1.9),
          rand(1.6, 4.8),
          rand(0.00012, 0.0006),
          rand(0.00094, 0.0071),
        )
        d += rand(0.00056, h * 0.31) * (1 + 0.09 * j)
      }
    }
    // A second scrape often trails the initial snap at a lower level.
    const rub = rand(0, 1)
    if (rub < 0.48) {
      const m = rand(760, 2800),
        d = rand(0.004, 0.022)
      brush(t + d, gain * 0.36, pan, m, 2, 0.00041, 0.0057)
      if (rub < 0.25) brush(t + d + 0.008, gain * 0.18, pan, m * 0.42, 1.9, 0.0002, 0.009)
    }
  }
  // An off-camera switch and two small shifts of the wooden suspension are authored cues.
  for (const [t, g, x] of [
    [0.315, 0.47, -0.36],
    [0.347, 0.38, -0.36],
    [6.702, 0.134, 0.18],
    [11.527, 0.132, -0.1],
  ]) {
    brush(t, g, x, 1960, 1.23, 0.00032, 0.0038)
    brush(t, g * 1.42, x, 622, 1.38, 0.00037, 0.008)
    brush(t, g * 1.92, x, 198, 1.62, 0.0018, 0.024)
  }
  // A few decorrelated returns with progressively darker tails in a small room.
  const left = L.slice(),
    right = R.slice()
  for (const [channel, dry, other] of [
    [L, left, right],
    [R, right, left],
  ]) {
    for (const [s, g] of [
      [0.0042, 0.18],
      [0.0091, 0.14],
      [0.014, 0.085],
      [0.026, 0.066],
      [0.039, 0.045],
      [0.062, 0.04],
      [0.109, 0.022],
    ]) {
      const delay = Math.round((s + rand(-0.0013, 0.0013)) * hz)
      let last = 0
      for (let i = delay; i < length; i++) {
        const k = i - delay
        last += Math.max(0.1, 0.47 - 3 * s) * (dry[k] * 0.47 + other[k] * 0.53 - last)
        channel[i] += g * last
      }
    }
  }
  let peak = 0,
    power = 0
  for (let i = 0; i < length; i++) {
    const fade = clamp(i / (hz * 0.22)) * clamp((length - 1 - i) / (hz * 0.51))
    L[i] *= fade
    R[i] *= fade
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
    power += L[i] ** 2 + R[i] ** 2
  }
  const target = Math.pow(10, -29 / 20) / Math.sqrt(power / (2 * length))
  const gain = Math.min(0.83 / peak, target)
  const pcm = Buffer.alloc(44 + 4 * length)
  pcm.write('RIFF')
  pcm.writeUInt32LE(pcm.length - 8, 4)
  pcm.write('WAVEfmt ', 8)
  pcm.writeUInt32LE(16, 16)
  pcm.writeUInt16LE(1, 20)
  pcm.writeUInt16LE(2, 22)
  pcm.writeUInt32LE(hz, 24)
  pcm.writeUInt32LE(4 * hz, 28)
  pcm.writeUInt16LE(4, 32)
  pcm.writeUInt16LE(16, 34)
  pcm.write('data', 36)
  pcm.writeUInt32LE(4 * length, 40)
  for (let i = 0; i < length; i++) {
    pcm.writeInt16LE(Math.round(32767 * gain * L[i]), 44 + 4 * i)
    pcm.writeInt16LE(Math.round(32767 * gain * R[i]), 46 + 4 * i)
  }
  return pcm
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (!process.argv[2]) throw Error('Give a new WAV path')
  await writeFile(process.argv[2], printSound(), { flag: 'wx' })
  console.log(length, 'samples per side and', creaks().length, 'travel events')
}
