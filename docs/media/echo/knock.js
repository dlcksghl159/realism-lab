/** A short dry impact. Generate a mono buffer at the context rate. */
export function knock(context) {
  const rate = context.sampleRate
  const out = context.createBuffer(1, Math.floor(rate * 0.19), rate)
  const samples = out.getChannelData(0)
  let seed = 195195
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  // Excite a few lossy wood resonances with a short noise burst.
  let peak = 0,
    slow = 0,
    fast = 0
  const modes = [
    [253, 37, 0.64],
    [583, 61, 0.27],
    [1315, 122, 0.19],
    [3541, 219, 0.08],
  ].map(([f, damping, amount]) => {
    const decay = Math.exp(-damping / rate)
    const a = 2 * decay * Math.cos((2 * Math.PI * f) / rate)
    const b = decay * decay
    let x = 0,
      y = 0
    return (input) => {
      const s = input + a * x - b * y
      y = x
      x = s
      return (amount * s * f) / rate
    }
  })
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const click = 0.7 * Math.exp(-t * 1250) + (t >= 0.011 ? 0.23 * Math.exp(-1600 * (t - 0.011)) : 0)
    const tap = (noise() + 0.52) * click
    fast += (tap - fast) * 0.66
    slow += (fast - slow) * 0.12
    let x = (fast - slow) * 0.83
    for (const mode of modes) x += mode(tap)
    samples[i] = x * Math.min(1, (samples.length - i) / (0.025 * rate))
    peak = Math.max(peak, Math.abs(samples[i]))
  }
  for (let i = 0; i < samples.length; i++) samples[i] *= 0.89 / peak
  return out
}
