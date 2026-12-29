// Short noise transients. All sound comes from the local audio graph.
export function foley() {
  let context,
    master,
    buffer,
    enabled = false,
    previous = null
  async function toggle(on) {
    if (on) {
      if (!context) {
        context = new AudioContext()
        master = context.createGain()
        master.connect(context.destination)
        buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
        const channel = buffer.getChannelData(0)
        let seed = 86915
        for (let i = 0; i < channel.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
          channel[i] = seed / 2147483648 - 1
        }
      }
      await context.resume()
    }
    if (context) master.gain.setTargetAtTime(on ? 0.41 : 0, context.currentTime, 0.012)
    enabled = on
    previous = null
  }
  function noise(when, length, pitch, end, gain, attack = 0.01) {
    const s = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      amp = context.createGain()
    const t = context.currentTime + when
    s.buffer = buffer
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(pitch, t)
    filter.frequency.exponentialRampToValueAtTime(end, t + length)
    filter.Q.value = 1.4
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.linearRampToValueAtTime(gain, t + attack)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length)
    s.connect(filter).connect(amp).connect(master)
    s.start(t, ((pitch * 0.071) % 1) * 0.36)
    s.stop(t + length)
  }
  function click() {
    if (!enabled) return
    for (const [t, len, x, y, g] of [
      [0, 0.052, 2850, 720, 0.86],
      [0.006, 0.091, 540, 460, 0.81],
      [0.011, 0.021, 4100, 3100, 0.41],
      [0.059, 0.061, 1750, 530, 0.64],
      [0.067, 0.054, 3510, 1810, 0.37],
    ]) {
      noise(t, len, x, y, g, 0.0013)
    }
  }
  function motion(state, still) {
    const prev = previous
    previous = still ? null : state
    if (!enabled || !prev || prev.clock > state.clock || state.clock - prev.clock > 0.15) return
    if (state.spread >= 0.6 && Math.floor(prev.pulse) !== Math.floor(state.pulse)) {
      noise(0, 0.082, 760, 334, 0.125)
      noise(0.007, 0.052, 2423, 860, 0.038)
    }
    for (const time of [0.164, 0.349]) {
      if (prev.t < time && time <= state.t) {
        noise(0, 0.36, 3210, 570, 0.32, 0.026)
        noise(0.005, 0.42, 480, 315, 0.29, 0.024)
        for (let i = 0; i < 9; i++)
          noise(0.015 + 0.022 * i, 0.061, 2500 + 187 * i, 1558, 0.125 - 0.009 * i, 0.006)
      }
    }
  }
  return {
    click,
    toggle,
    motion,
    reset() {
      previous = null
    },
    get enabled() {
      return enabled
    },
  }
}
