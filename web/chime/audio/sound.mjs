/** Non-musical effects for the lacquer table. All intervals use seconds.
 * No AudioContext is created until play() is called. No assets or imports.
 */
const pcm = Math.fround
const tau = 2 * Math.PI
const roomRate = 24000
const rim = .012
const releaseTime = .004

function range(x, lo, hi, name) {
  if (!Number.isFinite(x) || x < lo || x > hi) throw RangeError(name)
  return x
}

function plan({
  duration = 1.6, offset = 0, edge = 'first', span = .1, ramp = .002,
  condition = 'silent', signal = 'workshop', level = .12, rate = 48000,
} = {}) {
  if (duration !== 1.6 && duration !== 2) throw RangeError('duration')
  if (!['silent', 'steady', 'short', 'gap'].includes(condition)) throw RangeError('condition')
  if (signal !== 'workshop' && signal !== 'tone') throw RangeError('signal')
  if (edge !== 'first' && edge !== 'second') throw RangeError('edge')
  range(offset, -.375, .375, 'offset')
  range(span, .005, .4, 'span')
  range(ramp, .0001, .02, 'ramp')
  range(level, 0, 1, 'level')
  range(rate, 32000, 192000, 'rate')
  if (!Number.isInteger(rate)) throw RangeError('rate')
  // Round the selected edge exactly once. Half-sample ties go later.
  const snap = seconds => Math.floor(seconds * rate + .5 + 1e-8)
  const target = duration / 2 + offset
  const at = snap(target), width = snap(span), steps = snap(ramp)
  if (steps * 2 >= width) throw RangeError('The two ramps need room for a plateau')
  const first = target - (edge === 'second' ? span : 0)
  const second = target + (edge === 'first' ? span : 0)
  const a = at - (edge === 'second' ? width : 0), b = a + width
  return {
    duration, offset, edge, span, ramp, condition, signal, level, rate, length: snap(duration),
    target, first, second, targetSample: at, firstSample: a, secondSample: b,
    rampSamples: steps, plateauSample: a + steps, returnSample: b - steps,
    rimSamples: snap(rim),
  }
}

function noise(seed) {
  let x = seed
  return () => {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    return (x >>> 0) / 2147483648 - 1
  }
}

// One fixed bed at 24 kHz. Warm up a pressure band, a duct resonance and
// a finer surface hiss, with independent, slow fluctuations in flow.
let air
function workshop() {
  if (air) return air
  const wind = noise(0x173fb21b), draft = noise(0x57ed6c87)
  const strip = new Float32Array(roomRate * 2 + 4)
  let dc = 0, low = 0, middle = 0, high = 0, flow = 0, flutter = 0
  let duct = 0, last = 0
  for (let i = -roomRate; i < strip.length; i++) {
    const w = wind(), a = draft()
    dc += .009 * (w - dc)
    low += .036 * (w - low)
    middle += .17 * (w - middle)
    high += .62 * (w - high)
    flow += .00021 * (a - flow)
    flutter += .00165 * (a - flutter)
    const y = 1.9856 * duct - .9864 * last + .00028 * w
    last = duct
    duct = y
    const bass = 2.25 * (low - dc) + .68 * duct
    const breath = .94 * (middle - low) + .19 * (high - middle)
    const v = (bass + breath * (1 + 2.1 * flutter)) * (1 + 4.2 * flow)
    if (i >= 0) strip[i] = v / (1 + Math.abs(v))
  }
  air = strip
  return strip
}

function roomSample(source, phase) {
  const i = Math.floor(phase)
  const t = phase - i, a = 1 - t
  // Cubic B-spline reconstruction. Use one clock for the entire bed,
  // including the samples later hidden by a cut.
  return (a*a*a * source[i] + (4 - 6*t*t + 3*t*t*t) * source[i+1]
    + (4 - 6*a*a + 3*a*a*a) * source[i+2] + t*t*t * source[i+3]) / 6
}

// Frequency, relative amplitude, decay time in ms and phase in radians.
// The first two modes are the wood. The upper, inharmonic modes ring briefly.
const modes = [
  [374, .21, 5.1, 0], [828, .19, 7.3, .45],
  [1768, .29, 15.4, .17], [2561, .36, 21.5, -.21],
  [2952, .20, 12.2, .71], [4302, .16, 10.4, -.33],
  [6023, .11, 6.3, .82], [8109, .083, 3.8, 1.1], [10870, .052, 2.7, .36],
]

function ceramic(rate) {
  const dust = noise(0xe53b63aa)
  let filtered = 0
  return i => {
    const t = (i + .5) / rate
    let sound = 0
    for (const [hz, gain, decay, phase] of modes) {
      sound += gain * Math.exp(-1000 * t / decay) * Math.sin(tau * hz * t + phase)
    }
    const grain = dust()
    filtered += .28 * (grain - filtered)
    const first = Math.exp(-t / .00135)
    const echo = Math.exp(-Math.abs(t - .0037) / .00038)
    sound += .38 * (grain - filtered) * (first + .39 * echo)
    return sound / (1 + Math.abs(sound) * .55)
  }
}

function smooth(k, count) {
  if (k <= 0) return 0
  if (k >= count) return 1
  return .5 - .5 * Math.cos(Math.PI * k / count)
}

/** Make one mono PCM clip. changed..resumed is the actual half-open range
 * of differences from silence (short) or uninterrupted air/tone (gap).
 */
export function makeClip(options = {}) {
  const meta = plan(options)
  const { rate, length, signal, level, condition, firstSample: a, secondSample: b,
    rampSamples: r, rimSamples } = meta
  const samples = new Float32Array(length)
  const pulse = condition === 'short'
  const cut = condition === 'gap'
  const tone = signal === 'tone'
  const bed = !pulse && !tone && condition !== 'silent' && level ? workshop() : null
  const tap = pulse && !tone ? ceramic(rate) : null
  let peak = 0, peakSample = null, changed = null, resumed = null, square = 0
  if (condition !== 'silent' && level) {
    for (let i = pulse ? a : 0, end = pulse ? b : length; i < end; i++) {
      const inside = i >= a && i < b
      const gate = inside ? smooth(Math.min(i - a + 1, b - i), r + 1) : 0
      const guard = smooth(Math.min(i, length - 1 - i), rimSamples)
      let base
      if (tone) base = .27 * Math.cos(tau * (((i * 1000 + 500) % rate) / rate))
      else if (tap) base = tap(i - a)
      else base = roomSample(bed, i * roomRate / rate)
      const steady = pcm(pcm(base * guard) * level)
      const shaped = cut ? pcm(steady * (1 - gate)) : pulse ? pcm(steady * gate) : steady
      const value = shaped === 0 ? 0 : shaped
      samples[i] = value
      if ((cut && value !== steady) || (pulse && value !== 0)) {
        if (changed === null) changed = i
        resumed = i + 1
      }
      if (Math.abs(value) > peak) {
        peak = Math.abs(value)
        peakSample = i
      }
      square += value * value
    }
  }
  return {
    samples,
    meta: { ...meta, changed, resumed, peak, peakSample, rms: Math.sqrt(square / length) },
  }
}

function nativeContext() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext
  return new Context()
}

const active = run => run.status === 'scheduled' || run.status === 'playing'
const live = run => run.status === 'pending' || active(run)
const nonnegative = x => Number.isFinite(x) && x >= 0 ? x : null

/** Call play directly from a user gesture. Poll view() in the picture loop.
 * lead is seconds. timeout is the maximum wait for resume(), in milliseconds.
 */
export function createPlayer({ lead = .08, timeout = 2500, makeContext = nativeContext } = {}) {
  range(lead, 0, 1, 'lead')
  range(timeout, 1, 60000, 'timeout')
  if (typeof makeContext !== 'function') throw TypeError('makeContext')

  let ctx = null, closing = null
  const voices = new Set()
  const attempt = (id, status) => ({
    id, status, start: null, raw: 0, reason: null, meta: null,
    source: null, gain: null, settle: null, alarm: null, cleanup: null,
  })
  let run = attempt(0, 'idle')

  function read(item) {
    const { id, status, start, reason, meta } = item
    const raw = active(item) ? ctx.currentTime - start : item.raw
    const time = status === 'ended' ? meta.duration : Math.min(meta?.duration || 0, Math.max(0, raw))
    let output = null
    if (start !== null && ctx?.state === 'running') {
      try {
        const stamp = ctx.getOutputTimestamp?.()
        if (stamp?.performanceTime > 0 && nonnegative(stamp.contextTime) !== null) {
          output = { contextTime: stamp.contextTime, performanceTime: stamp.performanceTime,
            raw: stamp.contextTime - start }
        }
      } catch { /* optional clock */ }
    }
    return {
      id, status, time, raw, start, contextState: ctx?.state || 'none',
      reason, meta, output, baseLatency: nonnegative(ctx?.baseLatency),
      outputLatency: nonnegative(ctx?.outputLatency),
    }
  }

  function settle(item) {
    clearTimeout(item.alarm)
    const resolve = item.settle
    item.settle = null
    if (resolve) resolve(read(item))
  }

  function disconnect(item) {
    clearTimeout(item.cleanup)
    if (item.source) item.source.onended = null
    try { item.source?.disconnect() } catch {}
    try { item.gain?.disconnect() } catch {}
    item.source = item.gain = null
    voices.delete(item)
  }

  function hush(item, fade) {
    if (!item.source) return
    const now = ctx.currentTime
    if (fade && ctx.state === 'running' && item.start !== null && now >= item.start) {
      try {
        const g = item.gain.gain
        g.cancelScheduledValues(now)
        g.setValueAtTime(1, now)
        g.linearRampToValueAtTime(0, now + releaseTime)
        item.cleanup = setTimeout(() => disconnect(item), 120)
        item.source.stop(now + releaseTime)
        return
      } catch { /* fall through to immediate disconnection */ }
    }
    try { item.source.stop() } catch {}
    disconnect(item)
  }

  function finish(item, status, reason, fade = false) {
    if (!live(item)) return
    if (item.start !== null) item.raw = ctx.currentTime - item.start
    item.status = status
    item.reason = reason
    if (status === 'ended') disconnect(item)
    else hush(item, fade)
    settle(item)
  }

  function observe() {
    if (active(run)) {
      if (ctx.state !== 'running') finish(run, 'interrupted', ctx.state)
      else if (ctx.currentTime >= run.start + run.meta.length / run.meta.rate)
        finish(run, 'ended', null)
      else run.status = ctx.currentTime < run.start ? 'scheduled' : 'playing'
    } else if (run.status === 'pending' && (ctx?.state === 'closed' || ctx?.state === 'interrupted')) {
      finish(run, 'blocked', ctx.state)
    }
    // A suspended device must never replay part of a canceled release.
    if (ctx?.state !== 'running') for (const voice of voices) hush(voice, false)
  }

  function listen(on) {
    if (!ctx) return
    if (ctx.addEventListener && ctx.removeEventListener) {
      if (on) ctx.addEventListener('statechange', observe)
      else ctx.removeEventListener('statechange', observe)
    } else ctx.onstatechange = on ? observe : null
  }

  function begin(item, options) {
    if (run !== item || item.status !== 'pending') return
    if (ctx.state !== 'running') return finish(item, 'blocked', ctx.state)
    let clip
    try { clip = makeClip({ ...options, rate: ctx.sampleRate }) }
    catch { return finish(item, 'blocked', 'signal') }
    const { samples, meta } = clip
    item.meta = meta
    try {
      const buffer = ctx.createBuffer(1, samples.length, meta.rate)
      buffer.getChannelData(0).set(samples)
      const source = item.source = ctx.createBufferSource()
      voices.add(item)
      source.buffer = buffer
      item.gain = ctx.createGain()
      source.connect(item.gain)
      item.gain.connect(ctx.destination)
      source.onended = () => {
        disconnect(item)
        if (run === item) observe()
      }
      // Place the start after buffer construction on an integral context sample.
      item.start = Math.ceil((ctx.currentTime + lead) * meta.rate) / meta.rate
      source.start(item.start)
      item.status = 'scheduled'
      observe()
      settle(item)
    } catch { finish(item, 'blocked', 'schedule') }
  }

  function play(options = {}) {
    if (closing) return Promise.resolve(read(run))
    finish(run, 'stopped', 'replaced', lead >= releaseTime)
    const item = run = attempt(run.id + 1, 'pending')
    const settings = { ...options }
    return new Promise(resolve => {
      item.settle = resolve
      if (!ctx || ctx.state === 'closed') {
        listen(false)
        try {
          ctx = makeContext()
          if (!ctx) throw Error('Context unavailable')
          listen(true)
        } catch { return finish(item, 'blocked', 'context') }
      }
      if (ctx.state === 'running') return begin(item, settings)
      // This promise resolves independently of resume(), even if the device
      // never answers. Guard both callbacks against late or superseded starts.
      item.alarm = setTimeout(() => finish(item, 'blocked', 'resume-timeout'), timeout)
      try {
        Promise.resolve(ctx.resume()).then(
          () => begin(item, settings),
          () => finish(item, 'blocked', 'resume'),
        )
      } catch { finish(item, 'blocked', 'resume') }
    })
  }

  function view() {
    observe()
    return read(run)
  }
  function stop() {
    finish(run, 'stopped', 'stopped', true)
    return read(run)
  }
  function release() {
    if (closing) return closing
    finish(run, 'closed', 'released', true)
    run.status = 'closed'
    run.reason = 'released'
    closing = Promise.resolve().then(async () => {
      if (voices.size) await new Promise(resolve => setTimeout(resolve, 24))
      for (const voice of voices) hush(voice, false)
      listen(false)
      try { await ctx?.close() } catch {}
    })
    return closing
  }

  return Object.freeze({ play, view, stop, release })
}
