/** A fictional trolley, drawn with filtered noise and short resonances.
 * No recordings or music. Stereo signed 16-bit PCM, 48 kHz.
 */
import { writeFileSync } from 'node:fs'
import { score, duration } from './foley.mjs'
import { fps, frames, cuts } from './edit.mjs'
const rate = 48000,
  length = duration * rate,
  tau = 2 * Math.PI
let seed = 463335
function r() {
  seed = (Math.imul(1664525, seed) + 1013904223) | 0
  return (seed >>> 0) / 4294967296
}
const noise = () => r() * 2 - 1
const buses = () => [new Float32Array(length), new Float32Array(length)]
const dry = buses(),
  field = buses()
const low = (hz) => {
  const k = 1 - Math.exp((-tau * hz) / rate)
  let a = 0
  return (x) => (a += k * (x - a))
}
function band(lo, hi) {
  const a = low(lo),
    b = low(hi)
  return (x) => b(x) - a(x)
}
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
function envelope(t, length, a, b) {
  return smooth(t / a) * smooth((length - t) / b)
}
function place(at, seconds, gain, pan, signal, out = dry) {
  const i0 = Math.round(at * rate)
  const l = Math.sqrt(1 - pan),
    rr = Math.sqrt(1 + pan)
  const dx = Math.round(27 * Math.abs(pan))
  for (let j = 0; j < rate * seconds; j++) {
    const i = i0 + j
    const s = signal(j / rate, j) * gain
    if (i >= 0 && i + dx < length) {
      out[0][pan > 0 ? i + dx : i] += s * l
      out[1][pan < 0 ? i + dx : i] += s * rr
    }
  }
}
// Short, uneven resonances. Two contacts close together excite the box,
// then the latch. Let the decay carry across the picture cut.
function tap(time, g, p, hardness) {
  const q = hardness < 0.4 ? 0.832 + r() * 0.294 : 0.903 + r() * 0.194
  const metal = hardness > 0.68
  const modes = metal
    ? [
        [783, 0.51, 0.03],
        [1417, 0.48, 0.037],
        [2173, 0.3, 0.081],
        [3471, 0.218, 0.053],
        [5112, 0.14, 0.067],
      ]
    : [
        [94, 0.86, 0.033],
        [178, 0.45, 0.044],
        [358, 0.34, 0.021],
        [405, 0.37, 0.023],
        [931, 0.18, 0.038],
      ]
  const a = band(200, 1400 + 4200 * hardness)
  place(time, 0.252, g, p, (t, j) => {
    let s = 0
    for (const [hz, k, d] of modes) s += k * Math.sin(tau * q * hz * t) * Math.exp(-t / d)
    const hit = a(noise()) * (0.85 + hardness) * Math.exp(-t / 0.0062)
    return (s * 0.47 + hit) * smooth(t / 0.00048)
  })
}
function rub(at, sec, g, p, hard, k = 3.5) {
  const a = band(hard ? 1220 : 190, hard ? 5400 : 1300)
  const b = band(92, 816),
    grain = low(72)
  place(at, sec, g, p, (t) => {
    const volume = envelope(t, sec, 0.026, 0.05)
    const contact = 0.7 + 0.29 * Math.sin((tau * k * t) / sec) + grain(noise()) * 2
    return volume * contact * (a(noise()) + 0.72 * b(noise()))
  })
}
// Air through open panes, brighter in the room across the line.
for (let i = 0; i < 2; i++) {
  const gust = low(0.87),
    breath = band(85, 340),
    air = band(420, 1780)
  const rough = band(57, 224),
    grit = band(248, 741),
    tremor = low(37)
  const body = low(6),
    interior = low(187)
  for (let j = 0; j < length; j++) {
    const t = j / rate
    const opening = smooth((t - 19.7) / 2.92)
    const wind = 0.59 + opening * 0.6 + gust(noise()) * 65
    const hush = 1 - 0.57 * smooth((t - 8) / 1.2) + 0.57 * smooth((t - 18.5) / 1.48)
    field[i][j] = (0.076 * breath(noise()) + 0.019 * air(noise())) * hush * Math.max(0.25, wind)
    const f = Math.min(frames - 1, t * fps)
    const take = cuts.findIndex((v) => v > f) - 1
    const weight = [1.06, 0.43, 0.6, 0.24, 0.12, 0, 0.19, 0.73, 0.44][take]
    const travel = body(weight) * (0.94 + 2.87 * tremor(noise()))
    dry[i][j] = travel * (interior(rough(noise())) * 0.976 + grit(noise()) * 0.057)
  }
  for (let k = 0; k < 39; k++) {
    const time = r() * duration
    if (time > 9 && time < 19) continue
    rub(time, r() * 0.51 + 0.13, 0.008 + r() * 0.018, noise() * 0.95, true, 2 + r() * 3)
  }
}
for (const { at, gain: g, pan: p, type } of score()) {
  const x = p + noise() * 0.06
  if (type === 'lug') {
    const j = r(),
      q = 0.92 + 0.12 * r()
    const a = band(160, 920)
    place(at, 0.122, g * (0.105 + 0.116 * j), x, (t) => {
      const f = tau * q * t
      const s = 0.41 * Math.sin(f * 132) + 0.107 * Math.sin(f * 368) + a(noise()) * 0.24
      return s * Math.exp(-t / 0.031) * smooth(t / 0.004)
    })
    if (j > 0.728) tap(at + 0.023, g * (0.006 + 0.018 * j), x + 0.4, 0.75)
  } else if (type === 'joint') {
    tap(at, g * (0.204 + 0.181 * r()), x, 0.31)
    tap(at + 0.012 + r() * 0.021, g * 0.107, x + 0.18, 0.27)
    if (r() < 0.73) tap(at + 0.016 + r() * 0.031, g * 0.037, x - 0.13, 0.79)
  } else if (type === 'lever' || type === 'catch') {
    tap(at, g * 0.46, x, 0.19)
    tap(at + 0.015, g * 0.46, x, 0.94)
    if (type === 'lever') {
      rub(at + 0.012, 0.262, g * 0.263, x, false)
      for (let i = 1; i < 6; i++) tap(at + 0.05 * i, g * 0.213 * Math.exp(-i / 2.4), x + 0.11, 0.74)
    }
  } else if (type === 'slide') {
    rub(at - 0.087, 0.55, g * 0.186, x, false, 1.7)
    rub(at + 0.017, 0.29, g * 0.057, 0.38, true)
  } else if (type === 'pass') {
    rub(at - 0.076, 0.218, g * 0.184, x, false, 1)
    tap(at, g * 0.65, x, 0.27)
    tap(at + 0.013, g * 0.56, x, 1)
  } else if (type === 'stop') {
    tap(at, g * 0.79, x, 0.24)
    tap(at + 0.007, g * 0.31, x, 0.81)
    tap(at + 0.061, g * 0.35, x, 0.41)
  } else {
    tap(at, g * 0.81, x, 0.47)
    tap(at + 0.009, g * 0.32, x, 0.71)
  }
}
// First reflections off the deck and glass. Different delays and losses
// prevent a single metallic echo from dominating the soft joint sounds.
for (let c = 0; c < 2; c++) {
  for (const [ms, amp, cross] of [
    [7.4, 0.168, 0],
    [18.7, 0.156, 1],
    [24.6, 0.118, 0],
    [37.8, 0.076, 1],
    [64.73, 0.061, 0],
    [93, 0.046, 1],
    [115.63, 0.03, 0],
  ]) {
    const off = Math.round((ms + c * 1.87) * 0.001 * rate)
    const soften = low(2920 - ms * 12)
    const src = dry[c ^ cross],
      room = field[c]
    for (let n = off; n < length; n++) room[n] += amp * soften(src[n - off])
  }
}
const output = process.argv[2]
if (!output?.endsWith('.wav')) throw Error('Use a new .wav filename')
const file = Buffer.alloc(44 + length * 4)
file.write('RIFF', 0)
file.writeUInt32LE(file.length - 8, 4)
file.write('WAVEfmt ', 8)
file.writeUInt32LE(16, 16)
file.writeUInt16LE(1, 20)
file.writeUInt16LE(2, 22)
file.writeUInt32LE(rate, 24)
file.writeUInt32LE(rate * 4, 28)
file.writeUInt16LE(4, 32)
file.writeUInt16LE(16, 34)
file.write('data', 36)
file.writeUInt32LE(length * 4, 40)
let peak = 0
for (let c = 0; c < 2; c++) {
  const body = band(36, 15600)
  for (let j = 0; j < length; j++) {
    const level = body(dry[c][j] + field[c][j])
    const s = 0.67 * Math.tanh(4.848 * level) * envelope(j / rate, duration, 0.084, 0.718)
    if (!Number.isFinite(s)) throw Error('Nonfinite sample')
    peak = Math.max(peak, Math.abs(s))
    file.writeInt16LE(Math.round(32767 * s), 44 + j * 4 + c * 2)
  }
}
writeFileSync(output, file, { flag: 'wx' })
console.log(peak, file.length)
