/** Offline stereo mix of the game's original one-shots with air, leaves and early echoes. */
import { writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { scenes, length, fps } from './cut.mjs'
import { effectsBank, soundEvent } from '../../web/court/sound.js'
import { Bout } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'

const rate = 48000
const buf = new Float32Array((2 * length * rate) / fps)
const bank = effectsBank(rate)
let seed = 123743
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function place(data, time, level, pan = 0, speed = 1) {
  const p = (pan + 1) * Math.PI * 0.25
  const left = level * Math.cos(p),
    right = level * Math.sin(p)
  for (
    let i = 2 * Math.round(time * rate), x = 0;
    i < buf.length && x < data.length - 1;
    x += speed, i += 2
  ) {
    if (i < 0) continue
    const a = Math.floor(x)
    const v = data[a] + (data[a + 1] - data[a]) * (x - a)
    buf[i] += left * v
    buf[i + 1] += right * v
  }
}
// A gust through each side of the court. High passing wind by subtracting a slower average.
for (let channel = 0; channel < 2; channel++) {
  let slow = 0,
    low = 0,
    mid = 0,
    fast = 0,
    gust = 0
  for (let i = channel; i < buf.length; i += 2) {
    const n = 2 * rand() - 1
    gust += (n - gust) * 0.00016
    slow += (n - slow) * 0.009
    low += (n - low) * 0.033
    mid += (n - mid) * 0.118
    fast += (n - fast) * 0.51
    const t = i / (2 * rate)
    const amount =
      0.71 + 0.34 * Math.sin(0.99 * t + 0.44 * channel) + 0.23 * Math.sin(3.14 * t + channel) ** 2
    buf[i] +=
      (0.64 * (low - slow) + 0.065 * (mid - low) + 0.009 * (fast - mid)) *
      amount *
      (0.19 + 4 * Math.abs(gust))
  }
}
for (let j = 0; j < 235; j++) {
  const dur = 0.09 + rand() ** 2 * 0.71
  const leaf = new Float32Array(Math.floor(rate * dur))
  let slow = 0,
    high = 0
  for (let i = 0; i < leaf.length; i++) {
    const n = rand() - 0.5
    const u = i / leaf.length
    slow += 0.29 * (n - slow)
    high += 0.602 * (n - high)
    leaf[i] = (high - slow) * Math.sin(3.14159 * u) ** 2 * (0.3 + 0.7 * Math.sin(i * 0.0023) ** 4)
  }
  place(leaf, (rand() * length) / fps, 0.009 + 0.068 * rand() ** 2, 2 * rand() - 1, 0.63 + rand())
}

const g = new Bout({ target: 'inset', grasp: true, bend: true, resist: 'firm' })
const events = []
for (let t = 0; t < 972; t++) {
  g.step(demonstrate(g))
  events.push(...g.events.filter((e) => e.wall === g.clock.wall))
}
assert.equal(events.filter((e) => e.key === 'score').length, 3)
let cursor = 0
for (const { id, count, from, to, pair } of scenes) {
  const start = cursor / fps
  const seconds = count / fps
  cursor += count
  if (pair) {
    place(bank.draw, start - 0.045, 0.18, -0.5, 0.64)
    if (id === 'early') {
      place(bank.rush, start + 0.02, 0.25, -0.32, 0.77)
      place(bank.deflect, start + (seconds * 5) / 17, 0.45, 0.58, 0.72)
    }
    if (id === 'fold') place(bank.foot, start + 0.24, 0.11, 0.68, 0.46)
    if (id === 'pole') place(bank.dodge, start + 1.16, 0.22, 0.57, 0.5)
    continue
  }
  const v = (to - from) / seconds
  const screen = id === 'game'
  const speed = screen ? 1 : Math.min(1, 0.59 + (0.41 * v) / 95)
  for (const e of events) {
    if (e.wall < from || e.wall >= to) continue
    const when = start + (e.wall - from) / v
    soundEvent(e, (name, level, pan = 0, pitch = 1, delay = 0) => {
      const scale = screen ? 0.8 : 0.88
      place(bank[name], when + delay, level * scale, pan, pitch * speed)
      if (name === 'hit' || name === 'clash') {
        place(bank[name], when + delay + 0.027, level * 0.21, pan - 0.22, pitch * speed * 0.72)
        place(bank[name], when + delay + 0.167, level * 0.09, 0.73, pitch * speed * 0.87)
        place(bank.foot, when + 0.012, level * 0.347, -0.05, 0.53)
      }
    })
  }
}
assert.equal(cursor, length)
// Short, diffuse returns. Keep the opening attack dry enough to localise.
const direct = buf.slice()
for (let i = 0; i < 27; i++) {
  const delay = Math.round((0.071 + i * 0.0101 + rand() * 0.012) * rate) * 2
  const echo = (i % 2 ? -1 : 1) * 0.037 * Math.exp(-i * 0.067)
  const offset = i % 3 === 0 ? 1 : 0
  for (let j = delay; j < buf.length; j++) buf[j] += echo * direct[(j - delay) ^ offset]
}
let peak = 0
for (let i = 0; i < buf.length; i++) {
  const fade = Math.min(1, i / (rate * 0.241), (buf.length - i) / (rate * 1.8))
  buf[i] = Math.tanh(1.58 * buf[i]) * fade
  peak = Math.max(peak, Math.abs(buf[i]))
}
assert(peak > 0 && peak <= 1)
console.log('Duration', buf.length / 2 / rate, 's, peak', peak)
await writeFile(new URL('../../.local/court/reel/mix.f32', import.meta.url), Buffer.from(buf.buffer))
