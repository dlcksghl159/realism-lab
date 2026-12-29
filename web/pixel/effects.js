/** Original type and mechanical, non-musical effects. */
export function badge(el) {
  const rows = {
    R: [30, 19, 19, 30, 28, 22, 19],
    O: [14, 19, 19, 19, 19, 19, 14],
    F: [31, 24, 24, 30, 24, 24, 24],
    T: [63, 12, 12, 12, 12, 12, 12],
    P: [30, 19, 19, 19, 30, 24, 24],
    S: [15, 24, 24, 14, 3, 3, 30],
  }
  let x = 0,
    d = ''
  for (const ch of el.textContent.toUpperCase()) {
    if (ch === ' ') {
      x += 3
      continue
    }
    const w = ch === 'T' ? 6 : 5
    for (const [j, bits] of rows[ch].entries()) {
      for (let i = 0; i < w; i++)
        if (bits & (1 << (w - i - 1))) d += 'M' + (x + i) + ' ' + j + 'h1v1h-1z'
    }
    x += w + 1
  }
  el.setAttribute('aria-label', el.textContent)
  el.innerHTML = `<svg viewBox="0 0 ${x - 1} 7" role="img" aria-label="Rooftop Post" shape-rendering="crispEdges"><path fill="currentColor" d="${d}"/></svg>`
}
export function effects() {
  let enabled = false,
    ctx,
    noise,
    master
  function toggle() {
    if (!ctx) {
      try {
        ctx = new AudioContext()
        master = ctx.createGain()
        master.gain.value = 0.54
        master.connect(ctx.destination)
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.4), ctx.sampleRate)
        const pcm = noise.getChannelData(0)
        let rand = 942685
        for (let i = 0; i < pcm.length; i++) {
          rand = (Math.imul(1664525, rand) + 1013904223) >>> 0
          pcm[i] = rand / 2147483648 - 1
        }
      } catch {
        return false
      }
    }
    enabled = !enabled
    ctx.resume().catch(() => {})
    master.gain.setTargetAtTime(enabled ? 0.54 : 0, ctx.currentTime, 0.008)
    if (enabled) play('letter')
    return enabled
  }
  function play(type) {
    if (!enabled || !ctx) return
    const t = ctx.currentTime
    function rub(delay, from, to, duration, level, q) {
      const air = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      air.buffer = noise
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(from, t + delay)
      filter.frequency.exponentialRampToValueAtTime(to, t + delay + duration)
      filter.Q.value = q
      gain.gain.setValueAtTime(0, t + delay)
      gain.gain.linearRampToValueAtTime(level, t + delay + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + duration)
      air.connect(filter).connect(gain).connect(master)
      air.start(t + delay)
      air.stop(t + delay + duration + 0.005)
    }
    if (type === 'jump') rub(0, 520, 3400, 0.196, 0.46, 2.7)
    if (type === 'land') {
      rub(0, 450, 130, 0.143, 0.69, 1)
      rub(0.024, 1800, 1200, 0.092, 0.135, 1.1)
    }
    if (type === 'letter' || type === 'finish') {
      rub(0, 4500, 1630, 0.155, 0.22, 2.4)
      rub(0.097, 2400, 5800, 0.197, 0.23, 2.9)
      rub(0.24, 780, 180, 0.154, 0.67, 1.8)
    }
    if (type === 'miss') rub(0, 920, 104, 0.34, 0.54, 2.3)
  }
  return { play, toggle }
}
