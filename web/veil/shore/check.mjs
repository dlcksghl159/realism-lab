// Development check only. The renderer itself has no imports or network requests.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { rail, transmission, decodeSRGB, encodeSRGB, blend } from '../../../studies/veil/bands.mjs'

const name = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'chrome'
const engines = { chrome: chromium, chromium, firefox, webkit }
assert.ok(Object.hasOwn(engines, name), 'Choose chrome, chromium, firefox or webkit')
const source = await readFile(new URL('./side.mjs', import.meta.url), 'utf8')
assert.doesNotMatch(source, /^\s*import\b/m)
const modes = ['clear', 'uniform', 'depth', 'permuted']
const air = [134, 158, 165]
const expected = {}
for (const mode of modes) {
  expected[mode] = {}
  for (const z of rail.depths) {
    const t = transmission(mode, z)
    expected[mode][z] = air.map(channel => Array.from({length: 256}, (_, i) =>
      encodeSRGB(blend(decodeSRGB(i), t, decodeSRGB(channel)))))
  }
}
const reference = {
  modes, depths: rail.depths, tables: modes.map(m => rail.depths.map(z => transmission(m, z))),
  air, expected,
  time: process.argv.includes('--time')
}

const browser = await engines[name].launch(name === 'chrome' ? {channel: 'chrome'} : {})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => errors.push(request.url()))
  await page.route('**/*', route => route.abort())
  await page.addScriptTag({type: 'module', content: source + '\nwindow.shoreTest = createShore'})
  await page.waitForFunction(() => window.shoreTest !== undefined)
  const result = await page.evaluate(verify, reference)
  assert.deepEqual(errors, [])
  console.log(name, result)
} finally {
  await browser.close()
}

function verify({modes, depths, tables, air, expected, time}) {
  const canvas = document.createElement('canvas')
  const {draw, model} = window.shoreTest(canvas)
  const ctx = canvas.getContext('2d')
  function check(ok, why) {
    if (!ok) throw new Error(why)
  }
  function close(a, b, epsilon = 1e-12) {
    check(Math.abs(a - b) <= epsilon, a + ' differs from ' + b)
  }
  function rejects(call) {
    try { call() } catch (error) { if (error instanceof RangeError) return }
    throw new Error('Expected a range error')
  }


  const {width, height, focal, cycle, postX, postPitch} = model
  check(width === 960 && height === 540 && focal === 480 && cycle === 96, 'Camera or loop')
  check(postX === 841 && postPitch === 8, 'Marker spacing')
  check(model.fog.join() === air.join(), 'Atmosphere colour')
  check([model, model.depths, model.fog, model.modes].every(Object.isFrozen), 'Model mutability')
  for (const [i, mode] of modes.entries()) {
    for (const [j, z] of depths.entries()) {
      close(model.transmission(mode, z), tables[i][j])
      close(model.leftPx(1, z), [120, 60, 30][j])
      close(model.leftPx(4 / 60, z), [8, 4, 2][j])
      close(model.leftPx(-2, z), [-240, -120, -60][j])
    }
  }
  close(model.positionOf(-.125), 95.875)
  close(model.positionOf(192.0000041), .000004)
  for (const call of [
    () => draw({mode:'missing'}), () => draw({distance: Infinity}),
    () => draw({distance: NaN}), () => model.transmission('permuted', 12),
    () => model.transmission('other', 4), () => model.leftPx(0, 0)
  ]) rejects(call)

  let frames = 0, exactFrames = 0, colourChecks = 0, shiftedPixels = 0, edgeChecks = 0
  function resize(w) {
    canvas.width = w
    canvas.height = w * 9 / 16
  }
  function frame(options) {
    draw(options)
    ++frames
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data
  }
  function equal(a, b, why) {
    check(a.length === b.length, 'Size changed')
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) throw new Error(why + ' at byte ' + i + ' (' + a[i] + ', ' + b[i] + ')')
    }
    ++exactFrames
  }

  resize(960)
  const first = frame()
  equal(first, frame({mode: 'depth', distance: 0, near: true, posts: true}), 'Defaults')
  equal(first, frame({distance: -.000001}), 'One micrometre before the seam')
  equal(first, frame({distance: .000001}), 'One micrometre after the seam')
  for (let i = 3; i < first.length; i += 4) check(first[i] === 255, 'Incomplete frame')

  // Independent floating-point area or centre weights. The renderer rounds
  // phase and colour to integers at each axis, so allow two output levels.
  function footprint(i, src, dst) {
    if (dst >= src) {
      const t = Math.min(src - 1, Math.max(0, (i + .5) * src / dst - .5))
      const k = Math.min(src - 2, Math.floor(t))
      return [[k, 1 - (t - k)], [k + 1, t - k]]
    }
    const a = i * src / dst, b = (i + 1) * src / dst, taps = []
    for (let k = Math.floor(a); k < b; k++) {
      taps.push([k, (Math.min(b, k + 1) - Math.max(a, k)) / (b - a)])
    }
    return taps
  }
  let scaledSamples = 0
  for (const w of [320, 640, 747, 1280]) {
    resize(w)
    const scaled = frame(), h = canvas.height
    for (let y = h - 1; y >= 0; y -= 13) {
      const ys = footprint(y, 540, h)
      for (let x = w - 1; x >= 0; x -= 11) {
        const xs = footprint(x, 960, w)
        for (let c = 0; c < 3; c++) {
          let value = 0
          for (const [u, wx] of xs) for (const [v, wy] of ys) {
            value += wx * wy * first[4 * (960 * v + u) + c]
          }
          close(scaled[4 * (w * y + x) + c], value, 2.1)
          ++scaledSamples
        }
      }
    }
  }

  for (const w of [960, 640, 320, 1280]) {
    resize(w)
    for (const [i, mode] of modes.entries()) {
      for (const [j, d] of [0, -7.875, 23.969125, 95.9999].entries()) {
        const options = {mode, posts: j % 2 === 0, near: j < 2, distance: d}
        const a = frame(options)
        draw({mode: modes[(i + 1) % 4], distance: d - .4, near: !options.near, posts: !options.posts})
        equal(a, frame({...options, distance: d + cycle}), 'One loop ' + w + ' ' + mode)
        equal(a, frame({...options, distance: d - 2 * cycle}), 'Reverse loop ' + w + ' ' + mode)
      }
    }
  }
  resize(0)
  draw()
  draw()
  resize(960)
  equal(first, frame(), 'After resizing')

  // Opaque paint below the windows of the ferry and village, on the platform
  // and the dispatcher's coat, and on the marker and mooring. Edges excluded.
  const patches = [
    [16, 532, 258, 699, 279], [16, 155, 236, 190, 254],
    [8, 245, 421, 705, 438], [8, 534, 344, 544, 363],
    [4, 824, 454, 858, 531], [4, 340, 489, 364, 534]
  ]
  const at = (x, y) => 4 * (y * width + x)
  const inspect = (area, fn) => {
    const [z, x0, y0, x1, y1] = area
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) fn(z, x, y, at(x, y))
    }
  }
  const clear = frame({mode: 'clear'})
  for (const mode of modes) {
    const base = frame({mode})
    for (const region of patches) {
      inspect(region, (z, x, y, i) => {
        for (let k = 0; k < 3; k++) {
          const tint = expected[mode][z][k][clear[i + k]]
          if (base[i + k] !== tint) throw new Error('Fog mismatch at ' + [mode, z, x, y, k])
          ++colourChecks
        }
      })
    }
    for (const distance of [-1, -.5, -1/30, 1/30, 4/60, .5, 1]) {
      const next = frame({mode, distance})
      for (const region of patches) {
        let different = false
        inspect(region, (z, x, y, i) => {
          const j = at((width + x - Math.round(480 * distance / z)) % width, y)
          for (let k = 0; k < 3; k++) {
            if (base[i+k] !== next[j+k]) throw new Error('Scroll mismatch at ' + [mode, distance, z, x, y])
            if (base[i+k] !== next[i+k]) different = true
          }
          ++shiftedPixels
        })
        check(different, 'The brush patch needs visible texture')
      }
    }
    // Half a reference pixel on each layer, interpolated after fog.
    for (const depth of depths) {
      const next = frame({mode, distance: depth / 960})
      for (const region of patches.filter(r => r[0] === depth)) {
        inspect(region, (z, x, y, i) => {
          for (let c = 0; c < 3; c++) {
            const expected = Math.round((base[i+c] + base[i+4+c]) * .5)
            if (next[i+c] !== expected) throw new Error('Half pixel at ' + [mode, z, x, y, c])
          }
          ++shiftedPixels
        })
      }
    }
    // The marker's iron foot has hard edges at x = 815 and x = 867.
    // Predict the mixed boundary over moving water and timber, independently
    // reading the background and the fully covered, fogged foot.
    for (const q of [1, 17, 64, 127, 128, 193, 255]) {
      const opts = {distance: q / (256 * 120), mode}
      const bottom = frame({...opts, posts: false})
      const image = frame(opts)
      for (const [x, source, w] of [[814, 815, q], [866, 866, 256 - q]]) {
        const alpha = Math.round(255 * w / 256)
        const keep = 255 - alpha
        for (let y = 536; y < 540; y++) for (let c = 0; c < 3; c++) {
          const k = at(x, y) + c
          const foreground = Math.round(base[at(source, y) + c] * w / 256)
          const background = Math.round(bottom[k] * (keep + (keep >> 7)) / 256)
          check(image[k] === foreground + background, 'Edge composition')
          ++edgeChecks
        }
      }
    }
  }

  // Check the fixed sky, the opaque tram interior and the two independent
  // foreground switches. Include a marker split across the two frame edges.
  let markerPoses = 0
  for (const distance of [0, .5, 2, 4, 6, 841 / 120, 7.05, 8, 12, 35, 67, 88]) {
    const mode = modes[markerPoses % 4]
    const image = frame({distance, mode})
    const quiet = frame({distance, mode, near: false})
    const off = frame({distance, mode, posts: false})
    let changedByBank = 0, changedByPost = 0
    const centre = 841 - 120 * distance
    for (let y = 0; y < 540; y++) for (let x = 0; x < 960; x++) {
      const j = at(x, y)
      const dx = Math.abs(((x + .5 - centre + 1440) % width) - 480)
      const anchor = y < 113 || (x >= 125 && x <= 375 && y >= 321 && y <= 378)
      for (let c = 0; c < 3; c++) {
        if (anchor) check(image[j+c] === clear[j+c], 'Moving anchor')
        if (image[j+c] !== quiet[j+c]) {
          check(y >= 422 && !(y >= 454 && y < 532 && dx < 17), 'Bank above marker')
          ++changedByBank
        }
        if (image[j+c] !== off[j+c]) {
          check(y >= 424 && dx < 30, 'Marker out of place')
          ++changedByPost
        }
      }
    }
    check(changedByBank > 1000 && changedByPost > 1000, 'Missing foreground')
    ++markerPoses
  }
  const timing = []
  if (time) {
    for (const w of [960, 640]) {
      const target = document.createElement('canvas')
      target.width = w
      target.height = w * 9 / 16
      document.body.append(target)
      const scene = window.shoreTest(target)
      for (let i = 0; i < 16; i++) scene.draw({distance: i * .0652})
      const elapsed = []
      const begin = performance.now()
      for (let i = 0; i < 120; i++) {
        const start = performance.now()
        scene.draw({distance: i * .0652})
        elapsed.push(performance.now() - start)
      }
      target.getContext('2d').getImageData(0, 0, 1, 1)
      const average = (performance.now() - begin) / 120
      elapsed.sort((a, b) => a - b)
      timing.push({w, medianMs: +elapsed[60].toFixed(2), p95Ms: +elapsed[113].toFixed(2),
        averageWithOneReadMs: +average.toFixed(2)})
    }
  }
  return {frames, exactFrames, shiftedPixels, colourChecks, edgeChecks, markerPoses, scaledSamples,
    ...(time ? {timing} : {})}
}
