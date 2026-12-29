/** Cross-check frame links against an independent decode of the two MP4s. */
import { engine, openBrowser } from './engines.mjs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const base = new URL('reed/transfer.html', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const browser = await openBrowser({ channel: 'chromium' })
const full = 120 * 48
const problems = []
try {
  const p = await browser.newPage()
  p.on('pageerror', (e) => problems.push(e.message))
  await p.addInitScript(() => {
    const paint = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (this.canvas.isConnected && source instanceof Image) {
        this.canvas.paint = [source.src, ...args].join('|')
      }
      return paint.call(this, source, ...args)
    }
  })
  await p.goto(base.href)
  for (const [name, n] of [
    ['clock', 144],
    ['light', 120],
  ]) {
    const file = fileURLToPath(new URL('../docs/reed/flight-' + name + '.mp4', import.meta.url))
    const y = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-i',
        file,
        '-vf',
        'extractplanes=y,scale=120:48:flags=area',
        '-pix_fmt',
        'gray',
        '-f',
        'rawvideo',
        'pipe:1',
      ],
      { maxBuffer: full * n + 5000 },
    )
    assert.equal(y.length, n * full)
    const frames = await p.evaluate(
      async ({ name, n }) => {
        document.getElementById('tab-' + name).click()
        const root = document.getElementById(name)
        const v = root.querySelector('video')
        const slider = document.getElementById('scrub')
        const contexts = [...root.querySelectorAll('canvas')].map((c) => c.getContext('2d'))
        function read(index, plate) {
          ctx.drawImage(reference, 0, 768 * (plate % 4), 1920, 768, 0, 0, 1920, 768)
          const halves = contexts.map((surface, side) => {
            const expected = ctx.getImageData(side * 960, 0, 960, 768)
            if (index === mark)
              ctx.drawImage(bitmaps[side], side * 960, 0, 960, 768, side * 960, 0, 960, 768)
            const got =
              index === mark
                ? ctx.getImageData(side * 960, 0, 960, 768)
                : surface.getImageData(0, 0, 960, 768)
            const expectedCrop = [
              reference.src,
              side * 960,
              768 * (plate % 4),
              960,
              768,
              0,
              0,
              960,
              768,
            ].join('|')
            if (index !== mark && surface.canvas.paint !== expectedCrop)
              throw Error(name + ' ' + index + ' crop ' + surface.canvas.paint)
            if (index === mark && bitmaps[side].src !== reference.src) throw Error(name + ' poster')
            // A GPU canvas and a CPU canvas can differ when converting WebP
            // into RGB. Require the exact address above and bound all channels.
            const a = got.data,
              b = expected.data
            for (let i = 0; i < a.length; i++)
              if (Math.abs(a[i] - b[i]) > 2)
                throw Error(
                  name +
                    ' ' +
                    index +
                    ' byte ' +
                    i +
                    ' on side ' +
                    side +
                    ' ' +
                    a[i] +
                    ' vs ' +
                    b[i],
                )
            return got.data
          })
          const out = new Uint8Array(120 * 48)
          for (const [side, pixels] of halves.entries()) {
            for (let row = 0; row < 48; row++) {
              for (let col = 0; col < 60; col++) {
                let r = 0,
                  g = 0,
                  b = 0
                for (let dy = 0; dy < 16; dy++) {
                  let pos = 4 * ((row * 16 + dy) * 960 + col * 16)
                  for (let dx = 0; dx < 16; dx++, pos += 4) {
                    r += pixels[pos]
                    g += pixels[pos + 1]
                    b += pixels[pos + 2]
                  }
                }
                const luma = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 256
                out[120 * row + side * 60 + col] = Math.round(16 + (luma * 219) / 255)
              }
            }
          }
          return btoa(String.fromCharCode(...out))
        }
        const frames = []
        const mark = +root.dataset.mark - 1
        const reference = new Image()
        const composite = document.createElement('canvas')
        composite.width = 1920
        composite.height = 768
        const ctx = composite.getContext('2d', { willReadFrequently: true })
        const bitmaps = [...root.querySelectorAll('.take img')]
        await Promise.all(bitmaps.map((img) => img.decode()))
        // 31 is coprime with both durations. Include jumps across keyframes
        // and backward seeks and avoid letting playback fill in skipped frames.
        for (let k = 0; k < n; k++) {
          const i = (k * 31 + 5) % n
          // Derive the sheet from the motion independently of the page's formula.
          const plate =
            i === mark ? 0 : n === 144 ? i : i <= 30 ? 30 + i : i <= 90 ? 90 - i : i - 90
          const src =
            i === mark
              ? 'stills/flight-' + name + '.webp'
              : 'frames/' + name + '-' + Math.floor(plate / 4) + '.webp'
          reference.src = src
          slider.value = String(1 + i)
          slider.dispatchEvent(new Event('input', { bubbles: true }))
          await reference.decode()
          const at = performance.now()
          while (root.dataset.still !== String(i + 1)) {
            if (performance.now() - at > 10000)
              throw Error(name + ' ' + i + ' timed out on ' + root.dataset.still)
            await new Promise((r) => requestAnimationFrame(r))
          }
          if (
            slider.value != 1 + i ||
            root.classList.contains('painted') === (i === mark) ||
            !v.paused
          )
            throw Error(name + ' ' + i + ' UI state')
          frames[i] = read(i, plate)
        }
        return frames
      },
      { name, n },
    )
    const data = Buffer.concat(frames.map((s) => Buffer.from(s, 'base64')))
    assert.equal(data.length, n * full)
    // Remove the constant offset at each cell to reduce color-conversion bias.
    const bias = new Float64Array(full)
    for (let i = 0; i < y.length; i++) bias[i % full] += (data[i] - y[i]) / n
    let correct = 0,
      error = 0,
      peak = 0
    const wrong = []
    for (let i = 0; i < n; i++) {
      let best = Infinity,
        which = -1
      for (let j = 0; j < n; j++) {
        let sum = 0
        for (let cell = 0; cell < full; cell++) {
          const diff = data[i * full + cell] - y[j * full + cell] - bias[cell]
          sum += diff * diff
        }
        if (sum < best) {
          best = sum
          which = j
        }
        if (i === j) {
          error += sum
          peak = Math.max(peak, Math.sqrt(sum / full))
        }
      }
      if (which === i) correct++
      else wrong.push([i + 1, which + 1])
    }
    // At a reversal several MP4 frames differ by one luma level at a handful
    // of pixels. The exact print comparison above still covers every address.
    console.log(
      engine,
      name,
      n,
      'addresses and both panels checked. MP4 luma RMS',
      Math.sqrt(error / data.length).toFixed(4),
      'peak RMS',
      peak.toFixed(4),
      'nearest MP4 index',
      correct,
      '/',
      n,
    )
    if (n === 144 && wrong.length) problems.push(name + ' ' + wrong.length + ' motion mismatches')
    if (peak > 1) problems.push(name + ' high deviation from the MP4')
  }
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
