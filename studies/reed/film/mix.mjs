// A field recording imagined from the same time curve as the pictures.
// The fixed-rate output is deliberate. This does not resample the game mix.
import { writeFileSync } from 'node:fs'
import { breeze, soundBed, voice } from '../../../web/reed/air.mjs'
import { sheet } from './cue-sheet.mjs'
const { rate, duration, events } = sheet()
const size = duration * rate,
  tau = 2 * Math.PI
const [left, right] = breeze(rate, duration, 4)
const direct = [new Float32Array(size), new Float32Array(size)]
const distant = [left, right]
const { random: r } = soundBed(0.1, rate, 459042)
let tag = 21421
const draw = (seconds) => soundBed(seconds, rate, tag++)
const clamp = (a, x, b) => Math.min(b, Math.max(a, x))
function place(at, samples, gain, pan, bus = direct, step = 1) {
  const start = Math.round(at * rate)
  for (let k = 0; k < 2; k++) {
    const side = (k ? 1 : -1) * pan
    const g = gain * Math.sqrt(1 + side * 0.85)
    const delay = Math.round(0.00057 * rate * Math.max(-side, 0))
    const out = bus[k]
    for (let i = 0, t = 0; t < samples.length - 1; i++, t += step) {
      const a = Math.floor(t)
      out[(size + start + i + delay) % size] +=
        g * (samples[a] + (samples[a + 1] - samples[a]) * (t - a))
    }
  }
}
// The diffuse wind bed never follows the time ramp.
for (const ch of distant) {
  for (let i = 0; i < size; i++)
    ch[i] *=
      3.1 *
      (0.94 + 0.18 * Math.cos((2 * tau * i) / size - 0.3) + 0.11 * Math.sin((3 * tau * i) / size + 0.6))
}
// A reed bank. Short filtered breaths inside each gust retain some space.
for (const [time, span, pan, strength] of [
  [0.34, 2.56, 0.69, 0.019],
  [3.58, 1.5, -0.48, 0.018],
  [5.36, 2.79, 0.51, 0.019],
  [7.48, 2.32, -0.64, 0.029],
  [11.51, 0.86, 0.74, 0.013],
  [16.1, 2.3, 0.76, 0.029],
  [18.66, 1.9, -0.6, 0.024],
  [20.86, 3.21, 0.37, 0.023],
]) {
  const g = draw(span)
  g.air(0, span, 1550, 470, 0.15, 0.91, 0.32)
  g.air(0, span, 291, 136, 0.53, 1.08, 0.39)
  for (let i = 0; i < span * 118; i++) {
    const u = r(),
      base = r(420, 3900)
    g.air(
      u * span,
      r(0.012, 0.159),
      base,
      base * r(0.5, 1.4),
      r(0.016, 0.086) * Math.sin(u * Math.PI),
      r(0.9, 3.2),
      r(0.12, 0.41),
    )
  }
  place(time, g.finish(strength), 1, pan, distant)
}
// Far, irregular calls across the water. Synthetic, with no species claim.
function call(at, length, base, end, gain, pan) {
  const g = draw(length),
    p = r(0, tau)
  let phase = 0,
    jitter = 0
  for (let i = 0; i < g.out.length; i++) {
    const u = i / g.out.length
    jitter += (r(-1, 1) - jitter) * 0.05
    const f =
      base + (end - base) * u + 420 * Math.sin(u * 3.26) + 71 * Math.sin(u * 15.8 + p) + 37 * jitter
    phase += (tau * f) / rate
    g.out[i] =
      Math.sin(Math.PI * u) ** 1.74 *
      (Math.sin(phase) + 0.099 * Math.sin(phase * 2 + 0.2) + jitter * 0.15)
  }
  place(at, g.finish(gain), 1, pan, distant)
  for (let j = 0; j < 10; j++)
    place(at + 0.026 + j * 0.013, g.out, 0.087 * (1 - j / 11), r(-0.8, 0.8), distant, r(0.99, 1.01))
}
for (const [time, pan, level] of [
  [0.61, -0.63, 0.012],
  [4.56, 0.49, 0.008],
  [6.23, -0.35, 0.006],
  [17.68, 0.72, 0.0053],
  [22.9, -0.61, 0.009],
]) {
  const k = r(0.86, 1.15) * (time === 4.56 ? 1.37 : time === 22.9 ? 0.82 : 1)
  call(time, 0.185 * k, 2490 * k, 1790 * k, level, pan)
  if (k > 0.94 && time !== 4.56) call(time + 0.27 * k, 0.116 * k, 2220 * k, 2860 * k, 0.66 * level, pan)
  if (time < 2) call(time + 0.47, 0.085, 2720, 2150, 0.57 * level, pan)
}
for (let i = 0; i < 175; i++) {
  const g = draw(0.21),
    f = r(4150, 6760)
  g.air(0, r(0.067, 0.21), f, f * r(0.84, 1.19), 1, r(13, 43), 0.33)
  place(r(0, duration), g.finish(r(0.0005, 0.002)), 1, r(-0.97, 0.97), distant)
}

function wet(hit) {
  const entry = hit.id === 'entry',
    time = hit.sample / rate,
    pan = entry ? -0.085 : -0.25
  place(time, voice(hit.id, rate), entry ? 0.211 : 0.19, pan, direct, entry ? 0.91 : 0.843)
  for (let j = 0; j < 3; j++) {
    const g = draw(1.34 + 0.29 * j)
    g.air(0.041, 1.34, 372, 142, 0.62, 0.817, 0.116)
    g.air(0.087, 1.12, 1750, 510, 0.23, 0.98, 0.131)
    g.air(0.11, 1.46, 4404, 1830, 0.086, 1.12, 0.13)
    for (let i = 0; i < 164; i++) {
      const t = 0.11 + (entry ? 0.613 : 0.89) * r() ** 1.9
      const f = r(220, 1776)
      g.bubble(t, f, r(0.028, 0.13) * (0.89 - t), r(0.0019, 0.009), r(0.084, 0.361))
      g.air(t, r(0.012, 0.12), f * 2, f, 0.08 * (1 - t), 1.6, 0.135)
    }
    place(time + j * 0.01, g.finish(j === 0 ? 0.093 : 0.058), 1, [pan, -0.64, 0.64][j])
  }
}
// Find a plane strike for every falling droplet. Keep a subset by radius.
// The radius controls sound design, it is not a submerged bubble radius.
let admitted = 0
for (const hit of events) {
  const t = hit.sample / rate
  if (hit.id.startsWith('drop')) {
    if (hit.radius < 0.81) continue
    admitted++
    const g = draw(0.106),
      f = clamp(780, (2200 * r(0.78, 1.66)) / hit.radius, 3970)
    g.bubble(0, f, 0.2, 0.0014 + 3.7 / f, r(0.083, 0.245))
    g.air(0, 0.046, f * 1.3, f, 0.34, 1.8, 0.108)
    g.bubble(r(0.003, 0.03), r(1800, 4300), 0.038, r(0.001, 0.004))
    const pan = clamp(-0.88, (hit.x + 404) / 383 + r(-0.15, 0.15), 0.88)
    place(t, g.finish(0.0128 * hit.radius ** 1.28), 1, pan)
  } else if (hit.id === 'entry' || hit.id === 'exit') wet(hit)
  else if (hit.id === 'perch') {
    place(t, voice('perch', rate), 0.28, 0.05, direct, 0.81)
    const bark = draw(0.38)
    bark.air(0, 0.34, 191, 183, 0.81, 2.4, 0.07)
    bark.air(0.006, 0.21, 316, 284, 0.5, 3.55, 0.19)
    place(t, bark.finish(0.04), 1, 0.07)
  } else {
    const launch = hit.id === 'wing-34'
    const side = t < 15 ? -0.13 : t < 18 ? (t - 16.6) * 0.51 : (19.7 - t) * 0.258
    const level = launch ? 0.062 : t < 15 ? 0.053 : t < 18 ? 0.034 : t > 21 ? 0.024 : 0.045
    const g = draw(0.427),
      k = r(0.8, 1.24)
    g.air(0, 0.378, k * 515, 217, 0.44, 0.75, 0.286, 2.16)
    g.air(0.02, 0.337, k * 2040, 518, 0.13, 1.29, 0.285)
    g.air(0.026, 0.4, k * 236, 134, 0.34, 1.18, 0.28)
    g.air(0.04, 0.17, 4140, 1080, 0.047, 1.23, 0.34)
    for (let j = 0; j < 22; j++)
      g.air(r(0.052, 0.242), r(0.016, 0.084), r(2800, 4300), 1330, r(0.007, 0.019), 1.47, 0.31)
    place(t, g.finish(level), 1, side)
    place(t + 0.081, voice('wing', rate, tag % 7), level * 1.69, -side, direct, 0.72)
  }
}
// Open air and a few early reflections. Keep the early arrival intact.
const mix = distant.map((x) => x.slice())
for (let c = 0; c < 2; c++) {
  for (let i = 0; i < size; i++) mix[c][i] += direct[c][i]
  for (let j = 0; j < 22; j++) {
    const from = direct[j < 4 ? c : (j + c) % 2]
    const dt = Math.floor(rate * (0.012 + 0.0135 * j + r(0, 0.011)))
    const k = (j === 0 ? 0.131 : 0.078 * r(0.52, 1)) * Math.exp(-j * 0.142)
    let y = 0
    for (let i = 0; i < size; i++) {
      y += 0.47 * (from[i] - y)
      mix[c][(i + dt) % size] += y * k
    }
  }
}
function wav(path, channels, gain) {
  const buf = Buffer.alloc(44 + size * 4)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(buf.length - 8, 4)
  buf.write('WAVEfmt ', 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(2, 22)
  buf.writeUInt32LE(rate, 24)
  buf.writeUInt32LE(rate * 4, 28)
  buf.writeUInt16LE(4, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(size * 4, 40)
  let peak = 0
  for (let j = 0; j < 2; j++) {
    const ch = channels[j]
    for (let i = 0; i < size; i++) {
      const x = ch[i] * gain
      const a =
        Math.abs(x) < 0.46 ? x : Math.sign(x) * (0.46 + 0.293 * Math.tanh((Math.abs(x) - 0.46) / 0.293))
      if (!Number.isFinite(a) || Math.abs(a) > 1) throw Error('Check gain or samples')
      peak = Math.max(peak, Math.abs(a))
      buf.writeInt16LE(Math.round(a * 32767), 44 + i * 4 + j * 2)
    }
  }
  writeFileSync(path, buf, { flag: 'wx' })
  console.log(path, admitted, 'drops', 'peak', peak.toFixed(5))
}
// The stems are each printed separately, before nonlinear summing.
const path = process.argv[2]
if (!path?.endsWith('.wav')) throw Error('Choose a new .wav file')
wav(path, mix, 4.72)
if (process.argv.includes('--layers')) {
  wav(path.slice(0, -4) + '-air.wav', distant, 4.72)
  wav(path.slice(0, -4) + '-near.wav', direct, 4.72)
}
