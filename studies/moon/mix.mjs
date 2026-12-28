/** Offline stereo mechanical effects. One tick is exactly 400 frames at 48 kHz. */
import { Night } from '../../web/moon/night.js'
import { soundData, voices } from '../../web/moon/foley.js'
import { pilot, paths } from './crossings.mjs'

export function mixdown(prefix, duration) {
  const audio = new Float32Array(duration * 400 * 2)
  const buffers = new Map()
  function mix(t, id, gain, pan = 0) {
    if (!buffers.has(id)) buffers.set(id, soundData(id, 48000))
    const mono = buffers.get(id)
    const p = ((pan + 1) * Math.PI) / 4
    const l = Math.cos(p) * gain,
      r = Math.sin(p) * gain
    const k = t * 400 * 2
    for (let j = 0; j < mono.length && k + 2 * j < audio.length; j++) {
      audio[k + 2 * j] += l * mono[j]
      audio[k + 2 * j + 1] += r * mono[j]
    }
  }
  const game = new Night()
  const step = pilot(game, paths.west)
  while (!game.finish && game.clock < 4000) {
    const t = game.clock
    const events = game.step({ ...step(), bell: t === 90 })
    voices(game, events, (id, gain, pan) => mix(prefix + t, id, gain, pan))
  }
  if (game.clock !== 3290 || game.finish !== 'won') throw Error('Check the route')
  if (prefix) {
    // The moving title mechanism and sky clock get a low ticking bed in the edit.
    for (let t = 12; t < duration; t += 60) {
      const on = t < prefix || t >= prefix + game.clock
      const alternate = t % 120 === 12
      mix(t, alternate ? 'tap' : 'turn', on ? 0.062 : 0.013, alternate ? -0.113 : 0.105)
    }
    mix(218, 'lever', 0.141, 0.32)
    mix(288, 'turn', 0.093, 0.28)
    mix(346, 'latch', 0.18, 0.21)
    mix(prefix + game.clock + 77, 'lever', 0.148, -0.13)
  }
  let peak = 0
  for (const x of audio) peak = Math.max(peak, Math.abs(x))
  if (!peak || !Number.isFinite(peak)) throw Error('Invalid mix')
  for (let i = 0; i < audio.length; i++)
    audio[i] *= (0.79 / peak) * Math.min(1, (audio.length - i) / 14400)
  return Buffer.from(audio.buffer)
}
