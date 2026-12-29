/** An original mechanical effects track. No recorded material or music.
 * Emit steam from the unwrapped crank, even when the wheels reverse.
 */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { markerTrack } from '../../skills/realism-lab/scripts/playhead.mjs'
import { driveAngle, soften } from '../../web/line/drive.mjs'
import { Dispatch } from '../../web/line/dispatch.mjs'
import { edits, duration, fps, lens } from './film-cut.mjs'
const rate = 48000,
  tau = 2 * Math.PI,
  end = duration / fps
const count = Math.round(rate * end)
const mix = new Float32Array(count * 2)
let seed = 1926782
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const noise = () => 2 * random() - 1
const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x))
const sec = (name) => edits.find((s) => s.name === name).start / fps
const game = sec('game')
function add(time, dur, gain, pan, source) {
  const index = Math.round(rate * time) * 2
  const span = Math.ceil(dur * rate)
  const angle = ((1 + clamp(pan, -1, 1)) * tau) / 8
  const l = Math.cos(angle) * gain,
    r = Math.sin(angle) * gain
  for (let i = 0; i < span; i++) {
    const k = index + 2 * i
    if (k >= mix.length) break
    const x = source(i / rate, i / span)
    if (k < 0) continue
    mix[k] += l * x
    mix[k + 1] += r * x
  }
}
function band(low, high) {
  const a = 1 - Math.exp((-tau * low) / rate),
    b = 1 - Math.exp((-tau * high) / rate)
  let u = 0,
    v = 0,
    w = 0
  return (n = noise()) => {
    u += a * (n - u)
    v += b * (n - v)
    w += b * (v - u - w)
    return w
  }
}
const burst = (at, span, lo, hi, level, pan, attack = 0.003, decay = 4.2) => {
  const filter = band(lo, hi)
  add(
    at,
    span,
    level,
    pan,
    (t, u) => filter() * soften(t / attack) * Math.exp(-decay * u) * soften((1 - u) * 8),
  )
}
function ring(
  at,
  base,
  duration,
  gain,
  pan,
  modes = [
    [1, 1, 1],
    [2.435, 0.43, 0.55],
    [3.641, 0.31, 0.7],
    [5.003, 0.24, 0.42],
  ],
) {
  for (const [ratio, amp, length] of modes) {
    const f = base * ratio,
      t0 = random() * 0.43
    add(
      at,
      duration * length,
      amp * gain,
      pan,
      (t, u) =>
        Math.sin(tau * t * f + t0) * Math.exp(-5.15 * u) * soften(t * 1100) * soften((1 - u) * 5),
    )
  }
}
function bell(at, pan, gain) {
  burst(at, 0.109, 716, 7841, 0.136 * gain, pan)
  ring(at, 846, 1.32, 0.085 * gain, pan, [
    [1, 0.85, 1],
    [2.436, 0.32, 0.48],
    [3.16, 0.21, 0.41],
    [4.99, 0.25, 0.42],
  ])
  ring(at + 0.004, 852, 0.76, 0.047 * gain, pan, [
    [1, 1, 1],
    [2.358, 0.38, 0.47],
  ])
  ring(at + 0.009, 492, 1.36, 0.042 * gain, pan, [
    [1, 1, 1],
    [2.229, 0.61, 0.57],
  ])
}
function click(at, level = 0.79, pan = 0) {
  burst(at, 0.113, 228, 1182, level * 0.632, pan)
  burst(at + 0.021, 0.076, 918, 4587, level * 0.219, pan)
  ring(at + 0.004, 587, 0.128, 0.046 * level, pan)
}
function linkage(at, gain, pan) {
  burst(at, 0.243, 62, 388, gain * 1.1, pan, 0.004)
  burst(at + 0.014, 0.162, 350, 2705, gain * 0.67, pan, 0.002)
  ring(at + 0.017, 832, 0.37, gain * 0.069, pan)
  burst(at + 0.076, 0.23, 145, 1812, gain * 0.82, pan)
  ring(at + 0.079, 1532, 0.146, gain * 0.062, pan)
}
function puff(at, span, gain, pan) {
  const low = band(81, 456),
    mid = band(601, 1671),
    high = band(2142, 5617)
  const breath = band(0, 24)
  add(at, span, gain, pan, (t, u) => {
    const n = noise(),
      s = smoothPeak(u)
    return s * (1 + breath() * 3.7) * (0.746 * low(n) + 0.256 * mid(n) + 0.091 * high(n))
  })
  function smoothPeak(u) {
    return soften(u * 11) * Math.exp(-3.68 * u) * soften((1 - u) * 3)
  }
}
const day = (t) => 0.45 + 0.55 * soften((game - t) * 3) + 0.55 * soften((t - game - 9) * 3)
const water = (t) =>
  0.25 +
  0.84 *
    (soften((4.63 - t) * 0.74) +
      soften((t - sec('current') + 0.47) * 2) * soften((sec('room') + 0.24 - t) * 1.4) +
      soften((t - sec('mill') + 0.43) * 2) * soften((sec('station') + 0.41 - t) * 1.34) +
      soften((t - sec('title') + 0.57) * 1.7))
for (const side of [-1, 1]) {
  const air = band(53, 276),
    light = band(457, 1522),
    creek = band(996, 3864),
    hum = band(21, 92)
  const slow = band(0, 3)
  add(0, end, 1, side, (t) => {
    const swell =
      0.73 + 0.21 * Math.sin(t * 1.34 + 0.6 * side) + 0.114 * Math.sin(t * 2.147) + slow() * 5.1
    return (
      day(t) * (swell * (0.114 * air() + 0.024 * light() + 0.093 * hum()) + water(t) * 0.019 * creek())
    )
  })
}
for (let i = 0; i < 1340; i++) {
  const at = end * random(),
    span = 0.026 + 0.22 * random(),
    f = 279 + 2044 * random() ** 2
  const pan = 0.83 * noise()
  add(
    at,
    span,
    0.004 * random() * water(at) * day(at),
    pan,
    (t, u) => Math.sin(tau * f * t * (1 + 0.189 * u)) * Math.sin(u * Math.PI) * Math.exp(-4.6 * u),
  )
}
for (let i = 0; i < 156; i++) {
  const at = random() * end
  burst(at, 0.23 + random() * 0.85, 642, 4775, 0.031 * day(at), noise() * 0.93, 0.12, 2.18)
}
for (const [at, pan] of [
  [0.57, 0.68],
  [2.88, -0.57],
  [8.57, 0.38],
  [23.78, -0.62],
  [29.3, 0.63],
  [39.72, -0.74],
  [47.91, 0.52],
  [50.39, -0.29],
]) {
  for (let i = 0; i < 3; i++) {
    const len = 0.09 + 0.045 * random(),
      f = 2271 + noise() * 283
    add(at + i * 0.177, len, 0.0115, pan, (t, u) => {
      const a = tau * f * t * (1 + 0.43 * u - 0.35 * u * u)
      return Math.sin(u * Math.PI) ** 2 * (Math.sin(a) + 0.173 * Math.sin(a * 2.012))
    })
  }
}
const crank = markerTrack(
  Array.from({ length: 4 }, (_, k) => ({ at: (k * tau) / 4, id: String(k) })),
  { period: tau },
)
const joints = markerTrack([{ at: 0, id: 'chair' }], { period: 52 })
const panOf = ({ shot: { motor }, frame }) =>
  0.57 *
  clamp(
    ((motor.x - frame.at[0]) * Math.cos(frame.az) - (motor.z - frame.at[2]) * Math.sin(frame.az)) /
      (frame.width * 0.5),
    -1,
    1,
  )
let puffs = 0,
  clacks = 0
for (const edit of edits) {
  const { name, start, frames, caption } = edit
  if (name === 'game') continue
  if (caption) {
    click((start + frames * 0.278) / fps, 0.43, -0.32)
    click((start + frames * 0.735) / fps, 0.47, 0.32)
  }
  const distance = name === 'valley' ? 0.56 : name === 'shade' ? 0.26 : name === 'mill' ? 0.1 : 1
  const rumble = band(47, 198),
    clatter = band(367, 1291),
    hiss = band(1361, 3420)
  const jolt = band(0, 27)
  let a = lens(edit, 0)
  for (let k = 0; k < frames; k++) {
    const b = lens(edit, k + 1)
    const u = a.shot.motor,
      v = b.shot.motor,
      pan = panOf(a)
    const speed = Math.abs(v.station - u.station) * fps
    const amount = distance * clamp(speed / 43, 0.19, 1.12)
    const frame = (start + k) / fps
    const volume = distance * clamp(2.1 / Math.sqrt(a.frame.width / 42), 0.41, 1.18)
    add(frame, 1 / fps, volume, pan, (t, f) => {
      const fade = soften((k + f) / 8) * soften((frames - k - f) / 9)
      const n = noise()
      const pace = clamp(speed / 45)
      return (
        fade *
        (0.234 * rumble(n) * pace + (0.065 * clatter(n) * pace + 0.027 * hiss(n)) * (1 + jolt() * 4.81))
      )
    })
    for (const { id, fraction } of crank.between(driveAngle(u, 1), driveAngle(v, 1))) {
      const t = frame + fraction / fps
      const gap = (tau * 10.5) / (4 * Math.max(1, speed))
      puff(
        t,
        clamp(gap * 0.96, 0.091, 0.39),
        volume * (id % 2 ? 0.88 : 1.085) * (0.7 + 0.23 * amount),
        pan,
      )
      burst(t + 0.019, 0.098, 524, 2463, 0.117 * volume, pan)
      if (id === '0') ring(t + 0.027, 1196, 0.124, 0.022 * volume, pan)
      puffs++
    }
    for (const e of joints.between(u.station, v.station)) {
      const t = frame + e.fraction / fps
      linkage(t, 0.253 * volume, pan)
      if (speed > 24) {
        burst(t + clamp(10 / speed, 0.047, 0.167), 0.106, 223, 1732, 0.301 * volume, pan)
      }
      clacks++
    }
    a = b
  }
}
// The same game clip, rendered silently for the visual pass.
click(game + 53 / fps, 1.13, 0.32)
click(game + 94 / fps, 0.86, 0.63)
click(game + 139 / fps, 1.14, 0.22)
const desk = new Dispatch()
desk.pick(1)
desk.pick(0)
const { take } = desk.animation
const begin = game + 139 / fps
const phases = []
const carriage = markerTrack(
  [
    { id: 'front', at: 9 },
    { id: 'rear', at: 52 },
  ],
  { period: 172 },
)
const metal = band(277, 1381),
  lowWheel = band(47, 188),
  thin = band(1757, 2721)
let phase = 0
for (let f = 0; desk.animation; f++) {
  const shot = desk.frame()
  const now = begin + f / fps,
    pan = clamp(shot.motor.x / 822, -0.59, 0.59)
  const crossed = []
  desk.tick(1 / fps, crossed)
  for (const { id, at } of crossed) {
    if (id === 'couple' || id === 'release') linkage(begin + at, 0.804, pan)
    if (id === 'switch') click(begin + at, 1.01, pan)
    phases.push([id, at])
  }
  const future = desk.frame()
  const a = shot.motor.station,
    b = future.motor.station
  for (const e of carriage.between(a, b)) {
    const when = now + e.fraction / fps,
      k = e.id === 'front' ? 1 : 0.68
    burst(when, 0.112, 138, 711, 0.353 * k, pan)
    burst(when + 0.012, 0.081, 651, 2181, 0.244 * k, pan)
    ring(when, 437, 0.092, 0.016 * k, pan)
  }
  add(now, 1 / fps, 1, pan, (time, u) => {
    const v = clamp((shot.speed + u * (future.speed - shot.speed)) / 875)
    const station = a + u * (b - a)
    phase += (tau * (113 + 183 * v)) / rate
    const engine = Math.sin(phase) + 0.251 * Math.sin(3.026 * phase) + 0.169 * Math.sin(7.41 * phase)
    const rattle = 0.64 + 0.36 * Math.cos(station * 0.37)
    const n = noise()
    return v * (0.0081 * engine + 0.238 * lowWheel(n) + rattle * (0.205 * metal(n) + 0.079 * thin(n)))
  })
}
assert.equal(phases.length, 6)
bell(begin + take.duration, 0, 1)
bell(begin + take.duration + 0.283, 0.13, 0.78)
for (const [at, pan] of [
  [0.038, -0.24],
  [0.55, -0.18],
  [sec('title') + 0.722, 0.19],
  [sec('title') + 1.19, 0.17],
])
  bell(at, pan, 0.757)
for (const [at, gain, pan] of [
  [0.14, 0.39, -0.21],
  [sec('room') + 0.68, 0.312, -0.33],
  [sec('station') + 0.23, 0.304, -0.08],
  [end - 2.67, 0.442, 0.26],
]) {
  burst(at, 1.42, 141, 1521, gain, pan, 0.154, 2.11)
  burst(at + 0.088, 1.17, 1383, 4751, 0.231 * gain, pan, 0.13, 2.19)
}
for (let i = 0; i < 13; i++) {
  const t = sec('mill') - 0.41 + i * 0.267
  puff(t, 0.59, 0.274, -0.4)
  burst(t + 0.128, 0.457, 731, 3472, 0.109, -0.54, 0.103, 2.11)
}
const direct = mix.slice()
for (let i = 0; i < 31; i++) {
  const n = Math.round((0.022 + random() * 0.009 + 0.011 * i) * rate) * 2
  const scale = (i % 2 ? 1 : -1) * 0.067 * Math.exp(-0.088 * i)
  for (let j = n; j < mix.length; j++) mix[j] += scale * direct[(j - n) ^ i % 2]
}
let peak = 0,
  rms = 0
for (let i = 0; i < mix.length; i++) {
  const t = i / (2 * rate)
  const fade = soften(t / 0.125) * soften((end - t) / 1.17)
  mix[i] = 0.815 * fade * Math.tanh(8.17 * mix[i])
  peak = Math.max(peak, Math.abs(mix[i]))
  rms += mix[i] * mix[i]
}
assert.ok(peak > 0.1 && peak < 1)
const output = new URL('../../.local/line/film/', import.meta.url)
await mkdir(output, { recursive: true })
await writeFile(new URL('mix.f32', output), Buffer.from(mix.buffer))
console.log(
  count,
  'frames per channel',
  puffs,
  'puffs',
  clacks,
  'rail joints. Peak',
  peak,
  'dB RMS',
  10 * Math.log10(rms / mix.length),
)
