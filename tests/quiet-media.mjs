/** Does each uninterrupted film display moving pictures on the way to Replay? */
import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'
const base = new URL('quiet/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
const b = await openBrowser({ channel: 'chromium' })
const errors = []
try {
  const p = await b.newPage({ viewport: { width: 1000, height: 820 } })
  p.setDefaultTimeout(30000)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(base.href + '#en.A', { waitUntil: 'domcontentloaded' })
  await p.locator('#commit').click()
  const numbers = []
  for (const [view, width] of [
    ['bench', 1280],
    ['side', 128],
  ]) {
    await p.locator('[data-lens="' + view + '"][data-s]').click()
    for (const k of 'ABCDE') {
      await p.locator('#key' + k).click()
      const filename = 'quiet-' + k + '-' + view + '.mp4'
      await p.waitForFunction((name) => {
        const v = document.querySelector('video')
        return v.currentSrc.endsWith(name) && v.readyState >= 1 && !v.seeking
      }, filename)
      await p.evaluate(() => {
        const v = document.querySelector('video')
        const canvas = document.createElement('canvas')
        canvas.width = 96
        canvas.height = 54
        const c = canvas.getContext('2d', { willReadFrequently: true })
        const bins = new Set(),
          colors = new Set()
        let shown = 0
        function sample() {
          if (v.readyState >= 2 && !v.seeking && !v.paused) {
            c.drawImage(v, 0, 0, 96, 54)
            const pixels = c.getImageData(0, 0, 96, 54).data
            let sum = 0
            for (let i = 0; i < pixels.length; i += 4)
              sum += pixels[i] + pixels[i + 1] * 2 + pixels[i + 2]
            if (sum > 0) {
              shown++
              bins.add(Math.min(6, Math.floor(v.currentTime)))
              colors.add(sum)
            }
          }
          if (!v.ended) requestAnimationFrame(sample)
        }
        v.addEventListener('playing', () => requestAnimationFrame(sample), { once: true })
        window.summary = () => ({
          shown,
          seconds: [...bins],
          colors: colors.size,
          src: v.currentSrc.split('/').pop(),
          width: v.videoWidth,
          client: [v.clientWidth, v.clientHeight],
          height: v.videoHeight,
          duration: v.duration,
          problem: v.error?.message,
        })
      })
      await p.locator('#play').click()
      await p.waitForFunction(
        () =>
          document.querySelector('video').ended && document.getElementById('play').title === 'Replay',
      )
      const snap = await p.evaluate(() => window.summary())
      assert.equal(snap.src, filename)
      // The Windows WebKit media bridge can report the CSS video box
      // instead of the coded dimensions. ffprobe checks the bitstream.
      const coded = [width, (width * 9) / 16]
      const shown = [snap.width, snap.height]
      if (engine === 'webkit' && snap.width !== width) {
        assert.deepEqual(shown, snap.client)
        assert.ok(Math.abs(snap.height - (snap.width * 9) / 16) < 1)
      } else assert.deepEqual(shown, coded)
      assert.equal(snap.duration, 7)
      assert.equal(snap.problem, undefined)
      assert.deepEqual(snap.seconds, [0, 1, 2, 3, 4, 5, 6], filename + JSON.stringify(snap))
      assert.ok(snap.colors >= 12, filename + JSON.stringify(snap))
      numbers.push(snap.colors)
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    engine,
    numbers.length,
    'films sampled in all seven seconds. Distinct color sums',
    numbers.join(' '),
  )
} finally {
  await b.close()
}
