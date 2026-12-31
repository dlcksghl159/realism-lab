/** Exercise the PCM, time axis and cancellation paths without a live audio device. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { makeClip, createPlayer } from './sound.mjs'

const rates = [44100, 48000, 96000]
const signals = ['workshop', 'tone']
const conditions = ['silent', 'steady', 'short', 'gap']
const snap = x => Math.floor(x + .50000001)

function samples() {
  const reject = [
    { duration: 1 }, { rate: 0 }, { rate: 44100.25 }, { level: NaN }, { level: -1 },
    { offset: -.376 }, { offset: .376 }, { offset: Infinity }, { span: 0 }, { span: .401 },
    { ramp: 0 }, { span: .01, ramp: .005 }, { edge: 'middle' },
    { signal: 'unknown' }, { condition: 'both' },
  ]
  for (const options of reject) assert.throws(() => makeClip(options), RangeError)
  assert.throws(() => createPlayer({ lead: NaN }), RangeError)
  assert.throws(() => createPlayer({ timeout: -1 }), RangeError)
  assert.throws(() => createPlayer({ makeContext: false }), TypeError)
  let windows = 0, inspected = 0
  for (const rate of rates) for (const duration of [1.6, 2]) for (const signal of signals) {
    const base = { rate, duration, signal }
    const steady = makeClip({ ...base, condition: 'steady' })
    const again = makeClip({ ...base, condition: 'steady', offset: .375, edge: 'second' })
    assert.deepEqual(again.samples, steady.samples)
    assert.deepEqual(makeClip(base).samples, new Float32Array(rate * duration))
    assert.equal(steady.meta.changed, null)
    assert.equal(steady.meta.resumed, null)
    assert.equal(steady.samples[0], 0)
    assert.equal(steady.samples.at(-1), 0)
    const zero = makeClip({ ...base, level: 0, condition: 'gap' })
    assert.equal(zero.meta.peak, 0)
    assert.equal(zero.meta.changed, null)
    const air = steady.samples
    for (const edge of ['first', 'second']) for (const offset of [-.375, -.25, 0, .25, .375]) {
      const span = offset === -.375 ? .4 : offset === .375 ? .053 : .1
      const ramp = offset === .375 ? .004 : .002
      const opts = { ...base, edge, offset, span, ramp }
      const { samples: gap, meta } = makeClip({ ...opts, condition: 'gap' })
      const half = makeClip({ ...opts, condition: 'gap', level: .06 }).samples
      const short = makeClip({ ...opts, condition: 'short' })
      const brief = short.samples
      const target = snap((duration / 2 + offset) * rate)
      const a = target - (edge === 'second' ? snap(span * rate) : 0)
      const b = a + snap(span * rate), r = snap(ramp * rate)
      for (const m of [meta, short.meta]) {
        assert.equal(m.targetSample, target)
        assert.equal(m.firstSample, a)
        assert.equal(m.secondSample, b)
        assert.equal(m.rampSamples, r)
        assert.equal(m.plateauSample, a + r)
        assert.equal(m.returnSample, b - r)
        assert.equal(m.changed, a)
        assert.equal(m.resumed, b)
        assert.ok(Math.abs(m.first * rate - a) <= 1.000001)
        assert.ok(Math.abs(m.second * rate - b) <= 1.000001)
        assert.equal(m.length, rate * duration)
      }
      let square = 0, peak = 0
      for (let i = 0; i < air.length; i++) {
        if (!Number.isFinite(brief[i]) || Math.abs(brief[i]) > .12) throw Error('Tap bound')
        if (!Number.isFinite(gap[i]) || Math.abs(gap[i]) > .12) throw Error('Gap bound')
        if (gap[i] !== 2 * half[i]) throw Error('Air changed with level')
        if (i < a || i >= b) {
          if (air[i] !== gap[i] || brief[i] !== 0) throw Error('Changed outside interval')
        } else {
          const step = Math.min(i - a + 1, b - i, r + 1)
          const gate = Math.sin(Math.PI * step / (2 * (r + 1))) ** 2
          if (Math.abs(air[i] * (1 - gate) - gap[i]) > 1e-8) throw Error('Cut ramp')
          if (step === r + 1 && !Object.is(gap[i], 0)) throw Error('Nonzero plateau')
          if (signal === 'tone' && Math.abs(brief[i] + gap[i] - air[i]) > 1e-8)
            throw Error('Complementary control gates')
        }
        square += gap[i] ** 2
        peak = Math.max(peak, Math.abs(gap[i]))
      }
      assert.equal(Math.sqrt(square / air.length), meta.rms)
      assert.equal(peak, meta.peak)
      assert.notEqual(gap[a], air[a])
      assert.notEqual(gap[b - 1], air[b - 1])
      assert.notEqual(gap[b - r], 0)
      if (signal === 'workshop') {
        const ms = 1000 * (short.meta.peakSample - a) / rate
        assert.ok(ms > .5 && ms < 12)
      }
      windows++
      inspected += air.length
    }
  }
  for (const rate of rates) {
    const base = { condition: 'short', signal: 'workshop', rate }
    const tap = edge => {
      const { samples, meta } = makeClip({ ...base, edge })
      return samples.subarray(meta.firstSample, meta.secondSample)
    }
    assert.deepEqual(tap('first'), tap('second'))
  }
  console.log(windows, 'change windows,', inspected, 'sample positions')
}

async function table(print) {
  const doc = await readFile(new URL('README.md', import.meta.url), 'utf8')
  const clips = []
  for (const signal of signals) for (const condition of ['steady', 'gap', 'short'])
    clips.push(makeClip({ rate: 48000, signal, condition }))
  const render = (n, digits = 7) => n.toFixed(digits)
  for (const { meta: m } of clips) {
    assert.ok(doc.includes('| ' + render(m.peak) + ' | ' + render(m.rms) + ' |'))
    if (print) console.log(m.signal, m.condition, 'peak', render(m.peak), 'RMS', render(m.rms))
  }
  if (print) console.log('sample | air | gap | tap | tone | gap | short')
  for (const i of [38399, 38400, 38447, 38495, 38496, 38508, 40800, 43103, 43104, 43152, 43199, 43200]) {
    const line = [i, ...clips.map(c => render(c.samples[i], 8))].join(' | ')
    assert.ok(doc.includes('| ' + line + ' |'), 'Waveform sample ' + i)
    if (print) console.log(line)
  }
}

// This entire function also runs as written inside each browser. A stalled
// resume receives no help from a platform clock, so cancellation must settle it.
async function transport(api = globalThis.audioUnderTest) {
  const { createPlayer, makeClip } = api
  const assert = (ok, why) => { if (!ok) throw Error(why) }
  const close = (x, y) => Math.abs(x - y) < 1e-9
  const nextTask = () => new Promise(resolve => setTimeout(resolve, 0))
  const within = async promise => {
    let timer
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('Unsettled request')), 400)
      })])
    } finally { clearTimeout(timer) }
  }
  function device(state = 'running') {
    const events = [], starts = [], fades = [], resumes = []
    const ctx = {
      currentTime: 1, sampleRate: 44100, state,
      destination: {}, baseLatency: .01, outputLatency: .022,
      events, starts, fades, resumes,
      getOutputTimestamp() { return { contextTime: ctx.currentTime - .022, performanceTime: 810 } },
      update(name) { ctx.state = name; ctx.onstatechange?.() },
      resume() { return new Promise((resolve, reject) => resumes.push({ resolve, reject })) },
      close() { events.push('close'); ctx.update('closed') },
      createBuffer(n, count, rate) {
        assert(n === 1 && rate === ctx.sampleRate, 'Use native clock')
        const samples = new Float32Array(count)
        return { getChannelData: () => samples }
      },
      createBufferSource() {
        return {
          connect() { events.push('connect') },
          start(at) { starts.push({ at, buffer: this.buffer, source: this }) },
          stop(when) { events.push(['stop', when]) },
          disconnect() { events.push('disconnect') },
        }
      },
      createGain() {
        return {
          connect() {}, disconnect() {},
          gain: {
            cancelScheduledValues() {},
            setValueAtTime(v, t) { fades.push([v, t]) },
            linearRampToValueAtTime(v, t) { fades.push([v, t]) },
          },
        }
      },
    }
    return ctx
  }

  const opts = { signal: 'workshop', condition: 'gap', rate: 96000 }
  const stalled = device('suspended')
  let opens = 0
  const player = createPlayer({ makeContext() { opens++; return stalled } })
  assert(player.view().status === 'idle' && !opens, 'Lazy audio device')
  const pending = player.play(opts)
  assert(player.view().status === 'pending' && opens === 1, 'Gesture')
  player.stop()
  assert((await within(pending)).status === 'stopped', 'Stop stalled attempt')
  stalled.update('running')
  stalled.resumes[0].resolve()
  await nextTask()
  assert(!stalled.starts.length, 'Stale start after stop')
  stalled.update('suspended')
  const old = player.play(opts)
  const latest = player.play(opts)
  const replaced = await within(old)
  assert(replaced.status === 'stopped' && replaced.reason === 'replaced', 'Replace pending')
  stalled.update('running')
  stalled.resumes[1].reject(Error('Old attempt'))
  stalled.resumes[2].resolve()
  const ready = await within(latest)
  assert(ready.status === 'scheduled' && ready.id === replaced.id + 1, 'New attempt')
  assert(ready.meta.rate === 44100 && ready.meta.length === 70560, 'Hardware sample rate')
  assert(ready.raw < 0 && ready.time === 0 && close(ready.start, 1.08), 'Lead')
  assert(stalled.starts.length === 1, 'Only current attempt')
  const input = stalled.starts[0].buffer.getChannelData(0)
  const reference = makeClip({ ...opts, rate: 44100 }).samples
  assert(input.every((x, i) => x === reference[i]), 'Signal copied to buffer')
  assert(player.stop().status === 'stopped' && !stalled.fades.length, 'Cancel future source')
  assert(stalled.events.includes('disconnect'), 'Disconnect future source')
  const scheduled = await player.play(opts)
  stalled.currentTime = scheduled.start + .675
  const frame = player.view()
  assert(frame.status === 'playing' && close(frame.time, .675), 'Contact time')
  assert(close(frame.output.raw, .653) && frame.baseLatency === .01, 'Separate output stamp')
  const before = stalled.currentTime
  const stopped = player.stop()
  assert(stopped.status === 'stopped' && close(stopped.raw, .675), 'Stop clock')
  assert(stalled.fades.length === 2 && stalled.fades[0][0] === 1 && stalled.fades[1][0] === 0
    && close(stalled.fades[1][1], before + .004), 'Four millisecond release')
  const later = await player.play(opts)
  stalled.starts[1].source.onended?.()
  assert(player.view().id === later.id && player.view().status === 'scheduled', 'Late ended callback')
  stalled.currentTime = later.start + .07
  stalled.update('suspended')
  const interrupted = player.view()
  assert(interrupted.status === 'interrupted' && interrupted.reason === 'suspended', 'Suspension')
  stalled.update('running')
  stalled.currentTime += 1
  assert(close(player.view().time, .07), 'Suspended clock remains parked')
  await player.play(opts)
  stalled.update('interrupted')
  assert(player.view().status === 'interrupted', 'Device interruption')
  stalled.update('running')
  const last = await player.play({ ...opts, duration: 2 })
  stalled.currentTime = last.start + 2.1
  assert(player.view().time === 2 && player.view().status === 'ended', 'Natural end')
  stalled.update('suspended')
  const never = player.play(opts)
  const release = player.release()
  assert((await within(never)).status === 'closed', 'Close pending')
  await within(release)
  assert((await player.play(opts)).status === 'closed', 'Terminal close')
  await player.release()
  assert(stalled.events.filter(e => e === 'close').length === 1, 'Idempotent close')

  const waiting = device('suspended')
  const retry = createPlayer({ timeout: 15, makeContext: () => waiting })
  const refused = retry.play(opts)
  waiting.resumes[0].reject(Error('Permission'))
  assert((await within(refused)).reason === 'resume', 'Resume rejected')
  const timeout = await within(retry.play(opts))
  assert(timeout.status === 'blocked' && timeout.reason === 'resume-timeout', 'Resume timed out')
  waiting.update('running')
  waiting.resumes[1].resolve()
  await nextTask()
  assert(!waiting.starts.length, 'Timeout must prevent a late start')
  assert((await retry.play({ ramp: 0 })).reason === 'signal', 'Invalid clip')
  waiting.createBuffer = () => { throw Error('Unavailable') }
  assert((await retry.play()).reason === 'schedule', 'Scheduling failure')
  await retry.release()
  const missing = createPlayer({ makeContext: () => { throw Error('Unavailable') } })
  assert((await missing.play()).reason === 'context', 'No Web Audio support')
  await missing.release()
  return 'Gesture, lead, interruptions, stalled resume, cancellation, error and release checks'
}

async function browserChecks() {
  const source = await readFile(new URL('sound.mjs', import.meta.url))
  const { openBrowser, engine } = await import('../../../tests/engines.mjs')
  const browser = await openBrowser({ channel: 'chromium' })
  try {
    const p = await browser.newPage({ offline: true })
    const errors = []
    p.on('pageerror', error => errors.push(error.message))
    p.on('request', r => { if (!r.url().startsWith('data:')) errors.push(r.url()) })
    const native = await p.evaluate(async code => {
      // Mask both live constructors before importing the module.
      for (const name of ['AudioContext', 'webkitAudioContext'])
        Object.defineProperty(globalThis, name, { value: undefined })
      globalThis.audioUnderTest = await import('data:text/javascript;base64,' + code)
      const missing = audioUnderTest.createPlayer()
      const view = await missing.play()
      if (view.status !== 'blocked' || view.reason !== 'context') throw Error('Unsupported device')
      await missing.release()
      return !!(globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext)
    }, source.toString('base64'))
    console.log(engine, await p.evaluate(transport))
    let clips = 0, frames = 0
    for (const rate of rates) for (const signal of signals) for (const condition of conditions) {
      const settings = { rate, signal, condition }
      const { samples, meta } = makeClip(settings)
      const bytes = Buffer.from(samples.buffer).toString('base64')
      const result = await p.evaluate(async ({ bytes, settings }) => {
        const { makeClip, createPlayer } = globalThis.audioUnderTest
        const expected = new Float32Array(Uint8Array.from(atob(bytes), c => c.charCodeAt(0)).buffer)
        const { samples, meta } = makeClip(settings)
        const first = samples.findIndex((x, i) => !Object.is(x, expected[i]))
        if (first >= 0) throw Error('Node/browser PCM at ' + first + ' ' + JSON.stringify(settings))
        const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext
        if (!Offline) return { count: 0, changed: meta.changed, resumed: meta.resumed }
        const pad = Math.round(.08 * meta.rate)
        const context = new Offline(1, pad + meta.length + 256, meta.rate)
        const wrapped = {
          sampleRate: context.sampleRate, state: 'running', destination: context.destination,
          get currentTime() { return context.currentTime },
          createBuffer: (...args) => context.createBuffer(...args),
          createBufferSource: () => context.createBufferSource(),
          createGain: () => context.createGain(),
        }
        const player = createPlayer({ makeContext: () => wrapped })
        const ready = await player.play(settings)
        if (ready.status !== 'scheduled' || Math.round(ready.start * meta.rate) !== pad)
          throw Error('Offline schedule')
        const rendered = (await context.startRendering()).getChannelData(0)
        const bad = rendered.findIndex((x, i) => x !== (expected[i - pad] || 0))
        if (bad >= 0) throw Error('Offline buffer mismatch at ' + bad + ' ' + JSON.stringify(settings))
        if (player.view().status !== 'ended') throw Error('Offline end')
        await player.release()
        return { count: rendered.length, changed: meta.changed, resumed: meta.resumed }
      }, { bytes, settings })
      assert.equal(result.changed, meta.changed)
      assert.equal(result.resumed, meta.resumed)
      frames += result.count
      clips++
    }
    if (native) {
      const stops = await p.evaluate(async rates => {
        const { makeClip, createPlayer } = globalThis.audioUnderTest
        const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext
        let before = 0, during = 0, worst = 0
        for (const rate of rates) {
          const options = { rate, condition: 'steady' }
          const { samples } = makeClip(options)
          for (const active of [false, true]) {
            const ctx = new Offline(1, 2 * rate, rate)
            if (active && (!ctx.suspend || !ctx.resume)) continue
            const player = createPlayer({ makeContext: () => ({
              state: 'running', sampleRate: rate, destination: ctx.destination,
              get currentTime() { return ctx.currentTime },
              createBuffer: (...args) => ctx.createBuffer(...args),
              createBufferSource: () => ctx.createBufferSource(),
              createGain: () => ctx.createGain(),
            }) })
            const ready = await player.play(options)
            const pad = Math.round(ready.start * rate)
            if (!active) {
              player.stop()
              const out = await ctx.startRendering()
              if (out.getChannelData(0).some(x => x !== 0)) throw Error('Future cancellation')
              before++
            } else {
              // Pause offline rendering between quanta. The wrapper still
              // represents a running device stopped by the listener.
              const held = ctx.suspend(.382)
              const rendering = ctx.startRendering()
              await held
              const cut = Math.round(ctx.currentTime * rate)
              player.stop()
              await ctx.resume()
              const out = (await rendering).getChannelData(0)
              for (let i = 0; i < out.length; i++) {
                const release = Math.max(0, Math.min(1, 1 - (i - cut) / (.004 * rate)))
                worst = Math.max(worst, Math.abs(out[i] - release * (samples[i - pad] || 0)))
              }
              during++
            }
            await player.release()
          }
        }
        return { before, during, worst }
      }, rates)
      assert.equal(stops.before, rates.length)
      assert.ok(stops.worst < 1e-6)
      console.log(engine, 'offline cancellations', stops)
    }
    assert.deepEqual(errors, [])
    console.log(engine, clips, 'Node/browser PCM pairs,', native ? frames + ' offline samples' :
      'OfflineAudioContext unavailable, mock transport only')
  } finally { await browser.close() }
}

samples()
console.log(await transport({ makeClip, createPlayer }))
await table(process.argv.includes('--table'))
if (process.argv.includes('--browser')) await browserChecks()
