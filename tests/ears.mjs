/** Measure the rendered channel samples. Uses OfflineAudioContext only. */
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const browser = await openBrowser()
const results = []
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  // A static local origin for the three published modules.
  await page.goto(new URL('sight.html', base).href)
  const supported = await page.evaluate(() => typeof OfflineAudioContext === 'function')
  if (!supported) {
    throw new Error(
      'This browser build lacks OfflineAudioContext. Use a build with Web Audio to test samples.',
    )
  }
  for (const rate of [44100, 48000]) {
    const result = await page.evaluate(async (rate) => {
      const { knock } = await import('./media/echo/knock.js')
      const { direction, hearingFloor } = await import('./media/echo/hearing.js')
      const { playMono } = await import('./media/echo/pan.js')
      const count = 24 * 8
      const stride = Math.ceil((rate * 0.22) / 128) * 128
      const offset = 1024
      const sectors = [
        'ahead',
        'ahead-right',
        'right',
        'behind-right',
        'behind',
        'behind-left',
        'left',
        'ahead-left',
      ]
      const unit = (a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]
      const receiver = hearingFloor([-2e6, -2e6, 2e6, 2e6], []).listen([0, 0])
      let captionErrors = 0,
        missing = 0,
        ratioError = 0,
        energyError = 0,
        panError = 0,
        missingCues = 0
      let quietPeak = 0,
        peak = 0,
        pairs = 0,
        equalText = 0,
        equalPcm = 0,
        pairPeak = 0,
        cueChecks = 0
      for (const mode of ['stereo', 'center', 'off']) {
        const ctx = new OfflineAudioContext(2, offset + stride * count, rate)
        const sample = knock(ctx)
        const reference = sample.getChannelData(0)
        const gain = 0.25
        const energy = reference.reduce((n, x) => n + x * x, 0) * gain * gain
        const cases = []
        for (let i = 0; i < count; i++) {
          const orientation = Math.floor(i / 24) * 45
          const angle = (i % 24) * 15
          const rel = (angle - orientation + 360) % 360
          const point = unit(angle).map((x) => Math.round(1e6 * x))
          const cue = receiver.hear(point, 1100000)
          const distant = receiver.hear(point, 900000)
          if (!cue || !cue.direct || distant !== null) missingCues++
          cueChecks += 2
          const { pan, sector } = direction([0, 0], unit(orientation), cue.point)
          const expected = Math.sin((rel * Math.PI) / 180)
          panError = Math.max(panError, Math.abs(pan - expected))
          if (sectors[Math.round(rel / 45) % 8] !== sector) captionErrors++
          const start = offset + i * stride
          cases.push({ start, sector, rel, angle, orientation, expected })
          playMono(ctx, sample, {
            pan,
            at: start / rate,
            centered: mode === 'center',
            gain: mode === 'off' ? 0 : gain,
          })
        }
        const mix = await ctx.startRendering()
        if (mix.sampleRate !== rate || mix.numberOfChannels !== 2)
          throw Error('Unexpected channel format')
        const wave = [mix.getChannelData(0), mix.getChannelData(1)]
        for (const { start, expected, rel, orientation, sector } of cases) {
          let combined = 0
          const a = (((mode === 'center' ? 0 : expected) + 1) * Math.PI) / 4
          for (let c = 0; c < 2; c++) {
            const channel = wave[c]
            let ss = 0
            for (let i = 0; i < stride; i++) {
              const v = channel[start + i]
              if (!Number.isFinite(v)) throw Error('Invalid sample')
              if (i >= sample.length || mode === 'off') quietPeak = Math.max(quietPeak, Math.abs(v))
              else {
                ss += v * v
                peak = Math.max(peak, Math.abs(v))
              }
            }
            if (mode !== 'off') {
              const ratio = ss / energy
              combined += ratio
              ratioError = Math.max(
                ratioError,
                Math.abs(Math.sqrt(ratio) - (c === 0 ? Math.cos(a) : Math.sin(a))),
              )
            }
          }
          if (mode !== 'off') {
            energyError = Math.max(energyError, Math.abs(1 - combined))
            if (combined < 0.001) missing++
          }
          if (mode !== 'stereo') continue
          const back = (540 - rel) % 360
          if (back <= rel) continue
          const other = cases.find((k) => k.orientation === orientation && k.rel === back)
          let diff = 0
          for (const channel of wave)
            for (let j = 0; j < sample.length; j++)
              diff = Math.max(diff, Math.abs(channel[start + j] - channel[other.start + j]))
          pairPeak = Math.max(pairPeak, diff)
          pairs++
          if (diff < 1e-5) equalPcm++
          if (sector === other.sector) equalText++
        }
      }
      return {
        rate,
        count,
        captionErrors,
        missing,
        ratioError,
        energyError,
        panError,
        cueChecks,
        missingCues,
        quietPeak,
        peak,
        pairs,
        equalText,
        equalPcm,
        pairPeak,
      }
    }, rate)
    console.log(engine, rate, JSON.stringify(result))
    results.push(result)
  }
  if (process.argv.includes('--record')) {
    assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Record local sources only')
    await writeFile(
      new URL('../studies/echo/' + engine + '.json', import.meta.url),
      JSON.stringify(
        { engine, platform: process.platform, version: browser.version(), results },
        null,
        2,
      ) + '\n',
    )
  }
  for (const r of results) {
    assert.equal(r.pairs, 88)
    assert.equal(r.quietPeak, 0)
    assert.equal(r.captionErrors + r.missingCues + r.missing, 0)
    assert(r.panError < 1e-6)
    assert(r.peak > 0 && r.peak < 1)
    assert(r.ratioError < 0.001 && r.energyError < 0.002)
  }
} finally {
  await browser.close()
}
