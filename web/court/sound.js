/** Original sound effects. Strike a small bank of damped modes with a noise transient.
 * Bake the short one-shots once. No media requests, music or microphone.
 */
const tau = Math.PI * 2
export function effectsBank(sampleRate) {
  const bake = (time, write) => {
    const data = new Float32Array(Math.ceil(sampleRate * time))
    let seed = 904123,
      low = 0,
      mid = 0
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const white = seed / 2147483648 - 1
      low += (white - low) * (1 - Math.exp((-tau * 294) / sampleRate))
      mid += (white - mid) * (1 - Math.exp((-tau * 1920) / sampleRate))
      const s = write(i / sampleRate, white, low, mid)
      data[i] =
        Math.min(1, (i / sampleRate) * 4000, ((data.length - i) / sampleRate) * 187) * Math.tanh(s)
    }
    return data
  }
  const metal = (ring, base) => {
    const modes = [
      [1, 0.33, 8],
      [1.612, 0.47, 14],
      [2.811, 0.31, 21],
      [3.234, 0.22, 12],
      [4.741, 0.16, 13],
      [5.006, 0.19, 29],
      [6.01, 0.28, 45],
      [8.337, 0.19, 38],
    ]
    return bake(0.11 + ring * 0.68, (t, n, l, m) => {
      const pop = (n + 0.62 * m) * Math.exp(-t * 192)
      let s = pop + 1.13 * Math.sin(tau * t * (156 - t * 431)) * Math.exp(-t * 39)
      for (const [ratio, a, f] of modes) {
        const u = tau * base * t * ratio
        s += a * (Math.sin(u) + 0.33 * Math.sin(u * 1.0051)) * Math.exp((-t * f) / ring)
      }
      return s
    })
  }
  const gust = (k, length) =>
    bake(length, (t, n, l, m) => {
      const u = t / length
      const e = Math.sin(Math.PI * u) ** 3
      return (
        e * (l * 1.82 + (m - l) * 0.69 + n * 0.082 + k * 0.073 * Math.sin(tau * t * (632 - 299 * u)))
      )
    })
  const wood = (f, length = 0.2) =>
    bake(length, (t, n, l, m) => {
      const e = Math.exp(-t * 34)
      return (
        (m + 0.34 * n) * Math.exp(-t * 286) +
        e *
          (0.65 * l +
            0.38 * Math.sin(tau * f * t * (1.08 - 0.78 * t)) +
            0.46 * Math.sin(tau * f * t * 1.713) * Math.exp(-t * 51))
      )
    })
  return {
    clash: metal(1.2, 849),
    deflect: metal(0.533, 593),
    ring: metal(0.31, 1260),
    hit: bake(
      0.42,
      (t, n, l, m) =>
        0.98 * (m - l + n * 0.318) * Math.exp(-t * 56) +
        4 * l * Math.exp(-t * 21) +
        0.81 * Math.sin(tau * t * (144 - 328 * t)) * Math.exp(-t * 31),
    ),
    rush: gust(1, 0.245),
    dodge: gust(0, 0.316),
    draw: gust(1, 0.123),
    foot: bake(
      0.25,
      (t, n, l, m) =>
        2.5 * l * Math.exp(-t * 28) +
        0.25 * n * Math.exp(-t * 92) +
        0.55 * Math.sin(tau * t * (117 - 329 * t)) * Math.exp(-t * 37) +
        m * Math.exp(-Math.abs(t - 0.035) * 56),
    ),
    knock: wood(389),
    close: wood(924, 0.128),
    low: wood(218, 0.18),
  }
}

export function soundEvent(e, play) {
  const rate = 0.95 + ((e.id * 97) % 17) * 0.0069
  if (e.key === 'foot') play('foot', e.npc ? 0.215 : 0.258, e.npc ? -0.48 : 0.44, rate)
  if (e.key === 'windup') play('draw', 0.224, -0.52, e.kind === 'high' ? 0.78 : 1.3)
  if (e.key === 'command') {
    if (e.cmd === 'ward') play('ring', 0.18, 0.32, 0.78)
    else play(e.cmd === 'slip' ? 'dodge' : 'rush', 0.66, 0.34, rate)
  }
  if (e.key === 'commit') play('rush', 0.5, -0.37, rate)
  if (e.key === 'parry') {
    play('clash', 0.79, -0.08, rate)
    play('clash', 0.108, 0.42, 0.98, 0.076)
  }
  if (e.key === 'blocked') play('deflect', 0.571, -0.25, 0.862)
  if (e.key === 'hit') {
    play('hit', 0.8, 0.32, 0.82)
    play('deflect', 0.42, 0.32, 0.75, 0.014)
  }
  if (e.key === 'score') {
    play('hit', 0.65, -0.32, 1.21)
    play('ring', 0.61, -0.32, 1, 0.011)
  }
}

export function sound(options) {
  let ctx, bus, clips
  const voices = new Set()
  function unlock() {
    if (!options.sound || !window.AudioContext) return
    if (!ctx) {
      try {
        ctx = new AudioContext({ latencyHint: 'interactive' })
        bus = ctx.createGain()
        bus.gain.value = 0.52
        bus.connect(ctx.destination)
        clips = Object.fromEntries(
          Object.entries(effectsBank(ctx.sampleRate)).map(([k, v]) => {
            const b = ctx.createBuffer(1, v.length, ctx.sampleRate)
            b.copyToChannel(v, 0)
            return [k, b]
          }),
        )
      } catch {
        ctx = null
        return
      }
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
  }
  function clear() {
    if (!ctx) return
    for (const [player, level] of voices) {
      const now = ctx.currentTime
      level.gain.setTargetAtTime(0, now, 0.008)
      player.stop(now + 0.045)
    }
    voices.clear()
  }
  function play(k, v = 1, pan = 0, rate = 1, delay = 0) {
    if (!ctx || !options.sound || !clips[k] || voices.size >= 36) return
    const s = ctx.createBufferSource()
    s.buffer = clips[k]
    s.playbackRate.value = rate
    const level = ctx.createGain()
    level.gain.value = v
    const p = ctx.createStereoPanner()
    p.pan.value = pan
    s.connect(level).connect(p).connect(bus)
    const entry = [s, level]
    voices.add(entry)
    s.onended = () => voices.delete(entry)
    s.start(ctx.currentTime + delay)
  }
  const event = (e) => soundEvent(e, play)
  function signal(k) {
    if (!options.guide) return
    if (k === 'ward') play('knock', 0.77)
    else if (k === 'slip') {
      play('low', 0.84)
      play('low', 0.84, 0, 0.987, 0.092)
    } else if (k === 'slash') play('ring', 0.58, 0, 1.214)
  }
  return {
    unlock,
    clear,
    play,
    event,
    signal,
    active: () => ctx?.state === 'running',
    count: () => voices.size,
  }
}
