/** Local mechanical sounds. No recordings. A single short noise bed feeds the filters. */
export function foley() {
  let ctx,
    noise,
    bus,
    enabled = true
  function wake() {
    if (!enabled) return
    try {
      if (!ctx) {
        ctx = new AudioContext()
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const data = noise.getChannelData(0)
        let v = 32471
        for (let i = 0; i < data.length; i++) {
          v = (Math.imul(v, 1664525) + 1013904223) >>> 0
          data[i] = v / 2147483648 - 1
        }
        bus = ctx.createGain()
        bus.gain.value = 0.41
        bus.connect(ctx.destination)
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch {}
  }
  function set(on) {
    enabled = on
    if (on) wake()
    if (bus) bus.gain.setTargetAtTime(on ? 0.41 : 0, ctx.currentTime, 0.012)
  }
  function tap(pitch, level, duration, q = 1, delay = 0, stereo = 0) {
    if (!enabled || !bus || ctx.state !== 'running') return
    const sound = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const vol = ctx.createGain()
    const pan = ctx.createStereoPanner()
    const t = ctx.currentTime + delay
    sound.buffer = noise
    filter.type = 'bandpass'
    filter.frequency.value = pitch
    filter.Q.value = q
    pan.pan.value = stereo
    vol.gain.setValueAtTime(0, t)
    vol.gain.linearRampToValueAtTime(level, t + Math.min(0.011, 0.1 * duration))
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    sound.connect(filter).connect(vol).connect(pan).connect(bus)
    sound.start(t, 0.13)
    sound.stop(t + duration + 0.002)
  }
  function strike(f, t, s) {
    // Several short-lived, non-harmonic modes in a brass casting.
    if (!enabled || !bus || ctx.state !== 'running') return
    for (const [a, length, gain] of [
      [1, 0.48, 0.092],
      [2.43, 0.236, 0.027],
      [3.61, 0.314, 0.032],
      [5.212, 0.122, 0.011],
    ]) {
      const o = ctx.createOscillator(),
        v = ctx.createGain()
      const at = ctx.currentTime + t
      o.frequency.value = f * a
      o.connect(v).connect(bus)
      v.gain.setValueAtTime(0, at)
      v.gain.linearRampToValueAtTime(gain * s, at + 0.003)
      v.gain.exponentialRampToValueAtTime(0.0001, at + length)
      o.start(at)
      o.stop(at + length + 0.002)
    }
  }
  function signal(k) {
    if (k === 'blocked') {
      tap(296, 0.63, 0.163, 0.86)
      tap(311, 0.52, 0.16, 0.85, 0.093)
    } else if (k === 'win') {
      tap(787, 0.39, 0.21)
      strike(846, 0.02, 1)
      strike(846, 0.298, 0.87)
    } else if (k === 'couple' || k === 'release') {
      tap(183, 0.79, 0.272, 0.61)
      tap(1627, 0.464, 0.159, 1.57, 0.055)
      strike(1075, 0.042, 0.39)
    } else if (k === 'switch' || k === 'undo' || k === 'redo' || k === 'restart') {
      tap(436, 0.63, 0.176, 0.86)
      tap(754, 0.459, 0.14, 1.23, 0.077)
    } else if (k === 'pick' || k === 'size') {
      tap(972, 0.635, 0.131, 3.13)
      tap(367, 0.63, 0.145, 1.4, 0.019)
    } else {
      tap(540, 0.4, 0.159, 2)
      tap(2137, 0.297, 0.079, 1.22, 0.023)
    }
  }
  let at = 0,
    station = null
  function moving(shot) {
    if (!ctx || !enabled || !shot) {
      station = null
      return
    }
    if (shot.speed < 6) {
      station = null
      return
    }
    const delta = Math.abs(shot.motor.station - station)
    if (ctx.currentTime >= at && (station === null || delta > 26)) {
      station = shot.motor.station
      const x = Math.max(-0.65, Math.min(0.65, shot.motor.x / 734))
      tap(1424, 0.126, 0.188, 0.57, 0, x)
      tap(317, 0.367, 0.132, 1.52, 0.014, x)
      at = ctx.currentTime + 0.086
    }
  }
  function suspend() {
    if (ctx?.state === 'running') ctx.suspend().catch(() => {})
  }
  return { wake, set, signal, moving, suspend }
}
