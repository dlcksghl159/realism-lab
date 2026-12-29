import { liveCues } from './beats.mjs'
import { breeze, effect, voice } from './air.mjs'

export function bank(context) {
  const buffers = new Map()
  for (const name of [
    'entry',
    'exit',
    'perch',
    'shutter',
    'wing0',
    'wing1',
    'wing2',
    'wing3',
    'wing4',
    'wing5',
    'wing6',
  ]) {
    const flap = name.startsWith('wing')
    const samples = voice(flap ? 'wing' : name, context.sampleRate, flap ? Number(name.slice(4)) : 0)
    const buffer = context.createBuffer(1, samples.length, context.sampleRate)
    buffer.getChannelData(0).set(samples)
    buffers.set(name, buffer)
  }
  return (id) => buffers.get(id)
}

export function foley() {
  let context,
    master,
    clip,
    ambient,
    wind,
    enabled = false
  const playing = new Set()
  let revision = 0
  async function toggle(on) {
    const step = ++revision
    if (on) {
      if (!context) {
        context = new AudioContext()
        master = context.createGain()
        master.gain.value = 0
        master.connect(context.destination)
        clip = bank(context)
        const samples = breeze()
        wind = context.createBuffer(2, samples[0].length, 22050)
        samples.forEach((chan, i) => wind.getChannelData(i).set(chan))
      }
      await context.resume()
      if (step !== revision) return
    }
    if (context) master.gain.setTargetAtTime(on ? 0.55 : 0, context.currentTime, 0.004)
    enabled = on
    if (!on) reset()
  }
  function start(id, at) {
    if (!enabled) return
    const fx = effect(id, at)
    const source = context.createBufferSource()
    source.buffer = clip(fx.kind === 'wing' ? 'wing' + fx.salt : fx.kind)
    const gain = context.createGain()
    gain.gain.value = fx.gain
    source.connect(gain).connect(master)
    const item = { source, gain }
    playing.add(item)
    source.onended = () => {
      playing.delete(item)
      source.disconnect()
      gain.disconnect()
    }
    source.start()
  }
  function air() {
    if (ambient) return
    const source = context.createBufferSource()
    source.buffer = wind
    source.loop = true
    const gain = context.createGain()
    gain.gain.value = 0
    gain.gain.setTargetAtTime(1, context.currentTime, 0.22)
    source.connect(gain).connect(master)
    ambient = { source, gain }
    playing.add(ambient)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
    }
    source.start()
  }
  function reset() {
    for (const { source, gain } of playing) {
      gain.gain.setTargetAtTime(0, context.currentTime, 0.003)
      source.stop(context.currentTime + 0.021)
    }
    playing.clear()
    ambient = null
  }
  return {
    toggle,
    reset,
    click() {
      start('shutter')
    },
    motion(from, to) {
      if (!enabled || to <= from || to - from > 0.15) return
      air()
      for (const e of liveCues(from, to)) start(e.id, e.at)
    },
    get enabled() {
      return enabled
    },
  }
}
