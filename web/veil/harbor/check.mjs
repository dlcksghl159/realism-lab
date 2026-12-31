// Development check only. The renderer itself has no imports or network requests.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { rail, transmission, decodeSRGB } from '../../../studies/veil/bands.mjs'

const name = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'chrome'
const engines = { chrome: chromium, chromium, firefox, webkit }
assert.ok(Object.hasOwn(engines, name), 'Choose chrome, chromium, firefox or webkit')
const source = await readFile(new URL('./road.mjs', import.meta.url), 'utf8')
assert.doesNotMatch(source, /^\s*import\b/m)
const modes = ['clear', 'uniform', 'depth', 'permuted']
const reference = {
  modes, depths: rail.depths, tables: modes.map(m => rail.depths.map(z => transmission(m, z))),
  decoded: Array.from({length: 256}, (_, n) => decodeSRGB(n)),
  time: process.argv.includes('--time')
}

const browser = await engines[name].launch(name === 'chrome' ? {channel: 'chrome'} : {})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => errors.push(request.url()))
  await page.route('**/*', route => route.abort())
  await page.addScriptTag({type: 'module', content: source + '\nwindow.harborTest = createHarbor'})
  await page.waitForFunction(() => window.harborTest !== undefined)
  const result = await page.evaluate(verify, reference)
  assert.deepEqual(errors, [])
  console.log(name, result)
} finally {
  await browser.close()
}

function verify({modes, depths, tables, decoded, time}) {
  const canvas = document.createElement('canvas')
  const {draw, model} = window.harborTest(canvas)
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

  const {width, height, focal, horizon, eye, postPitch, postX, postPhase, cycle} = model
  check(width === 960 && height === 540 && focal === 480 && horizon === 232 && eye === 1.6, 'Camera')
  check(postPitch === 8 && postX === 1.79 && postPhase === 3.5 && cycle === 96, 'Scale')
  check(Object.isFrozen(model) && Object.isFrozen(model.fog), 'Model is read only')
  check(model.fog.join(',') === '134,158,165', 'Mist colour')
  close(model.transmission('permuted', -0), 0)
  for (const [i, mode] of modes.entries()) {
    for (const [j, z] of depths.entries()) close(model.transmission(mode, z), tables[i][j])
  }
  for (const z of [2.5, 5.8, 12.3, 24, 130]) {
    close(model.transmission('permuted', z), model.transmission('depth', 64 / z))
    for (const x of [-1.79, 0, .7, 1.79]) {
      // Independently recover a point from its pixel ray and check radial motion.
      const [u, v] = model.project(x, 0, z)
      close(480 * 1.6 / (v - 232), z, 1e-10)
      close((u - 480) * z / 480, x)
      for (const travel of [-.2, .5 / 60, 4 / 60, 12 / 60]) {
        const [u2, v2] = model.project(x, 0, z - travel)
        close(u2 - u, (u - 480) * travel / (z - travel))
        close(v2 - v, (v - 232) * travel / (z - travel))
      }
    }
  }
  for (const [z, expected] of [[80, 1], [96, 1], [120, .5], [144, 0], [160, 0]]) {
    close(model.entrance(z), expected)
  }
  for (const [z, expected] of [[4, 1], [8, 1], [12, .5], [16, 0], [80, 0]]) {
    close(model.nearWeight(z), expected)
  }
  close(model.positionOf(-.125), 95.875)
  close(model.positionOf(192.1234563), .123456)
  for (const fn of [
    () => draw({distance: NaN}), () => draw({distance: Infinity}), () => draw({mode: 'unknown'}),
    () => model.project(1, 2, 0), () => model.transmission('depth', -1)
  ]) rejects(fn)

  let frames = 0, checkedPixels = 0, checkedChannels = 0, measuredMarkers = 0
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
    checkedPixels += a.length / 4
  }
  resize(960)
  const first = frame()
  equal(first, frame({distance: 0, mode: 'depth', posts: true, near: true}), 'Defaults')
  equal(first, frame({distance: cycle}), 'Repeated readbacks')
  for (let i = 3; i < first.length; i += 4) check(first[i] === 255, 'Incomplete frame')

  // Compare one and two signed laps after interleaving settings and size changes.
  for (const w of [960, 640, 320, 1280]) {
    resize(w)
    for (const [i, mode] of modes.entries()) {
      for (const [j, d] of [0, -3.6875, 15.438972, 95.9999].entries()) {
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

  // Read the centre of the deck, safely inside the rail profiles. The clear
  // frame is the filtered input. Independently convert the expected result.
  const encode = v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))
  const air = model.fog.map(v => decoded[v])
  for (const near of [true, false]) {
    const options = {distance: -9.25, posts: false, near}
    const clear = frame({...options, mode: 'clear'})
    for (const mode of ['uniform', 'depth', 'permuted']) {
      const image = frame({...options, mode})
      for (let y = 0; y < 540; y++) {
        const dy = y + .5 - 232
        const z = 768 / dy
        const t = mode === 'uniform' ? tables[1][0] : Math.exp(-.08 * (mode === 'depth' ? z : 64 / z))
        const q = Math.round(t * 255) / 255
        for (let x = 0; x < 960; x++) {
          const k = 4 * (y * 960 + x)
          const side = Math.abs(x + .5 - 480)
          if (dy <= 0 || side > 1.98 * dy / 1.6 + 2) {
            for (let j = 0; j < 3; j++) check(image[k+j] === clear[k+j], 'Fog leaked beyond deck')
            ++checkedPixels
          } else if (dy >= 9 && side <= .43 * dy / 1.6) {
            for (let j = 0; j < 3; j++) {
              const target = encode(q * decoded[clear[k+j]] + (1 - q) * air[j])
              check(image[k+j] === target, 'Linear fog mismatch')
              ++checkedChannels
            }
          }
        }
      }
    }
  }
  const noPosts = {mode: 'clear', posts: false}
  const smoothA = frame({...noPosts, near: false})
  const smoothB = frame({...noPosts, near: false, distance: .375})
  equal(smoothA.subarray(328 * 960 * 4), smoothB.subarray(328 * 960 * 4), 'Quiet deck inside 8 m')
  const full = frame(noPosts)
  let mobile = 0
  for (let y = 241; y < 540; y++) {
    for (let x = 0; x < 960; x++) {
      const j = 4 * (y * 960 + x)
      const outer = Math.abs(x + .5 - 480) > 1.98 * (y + .5 - 232) / 1.6 + 2
      if (outer && Math.abs(full[j] - smoothA[j]) > 5) ++mobile
      if (!outer && y < 280 && Math.abs(x + .5 - 480) < (y + .5 - 232)) {
        check(full[j] === smoothA[j], 'Quiet control altered distant deck')
      }
    }
  }
  check(mobile > 500, 'Missing near water')

  // Locate the actual painted brass glints, including two adjacent poses at
  // 4 m/s. Check the warmer cross ties and the cooler spaces between them.
  for (const d of [-.375, 0, 4 / 60, .25, .5, .75]) {
    const image = frame({distance: d, mode: 'clear'})
    for (const side of [-1, 1]) {
      const z = 3.5 - .112 - d
      const x = 480 + side * 480 * 1.79 / z, y = 232 + 480 * (1.6 - .705) / z
      const r = .03 * 480 / z
      let count = 0, u = 0, v = 0
      for (let j = Math.floor(y - r); j <= y + r; j++) {
        for (let i = Math.floor(x - r); i <= x + r; i++) {
          const k = 4 * (j * 960 + i)
          if (image[k] > 243 && image[k+1] > 218 && image[k+2] > 132) {
            count++
            u += i + .5
            v += j + .5
          }
        }
      }
      check(count > 2, 'Missing cap glint')
      close(x, u / count, .65)
      close(y, v / count, .65)
      ++measuredMarkers
    }
    for (const n of [4, 5, 6]) {
      for (const gap of [false, true]) {
        const z = .38 + n * .75 + (gap ? .375 : 0) - d
        const x = Math.floor(480 + 480 * .21 / z), y = Math.floor(232 + 768 / z)
        let warmth = 0
        for (let j = y - 1; j <= y + 1; j++) {
          for (let i = x - 8; i <= x + 8; i++) {
            const k = 4 * (j * 960 + i)
            warmth += image[k] - image[k+2]
          }
        }
        check(gap ? warmth < 0 : warmth > 51 * 10, 'Projected cross tie')
      }
    }
  }

  function difference(a, b) {
    let sum = 0
    for (let i = 0; i < a.length; i += 4) {
      sum += Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i+1] - b[i+1]), Math.abs(a[i+2] - b[i+2]))
    }
    return sum / (a.length / 4)
  }
  // A seam diagnostic. A tiny step across a boundary should change far less
  // of the image than a normal forward step. Quantisation still changes edges.
  let largestRatio = 0
  for (const mode of ['clear', 'permuted']) {
    for (const distance of [0, 2.1, 3.5, 7.5, 11, 39.723, 87]) {
      const at = offset => frame({distance: distance + offset, mode})
      const a = at(-.0001), b = at(.0001), c = at(.0001 + 4 / 60)
      const ratio = difference(a, b) / difference(b, c)
      check(ratio < .08, 'Jump at a loop or clipping boundary')
      largestRatio = Math.max(largestRatio, ratio)
    }
  }
  const timing = []
  if (time) {
    for (const w of [960, 640]) {
      const target = document.createElement('canvas')
      target.width = w
      target.height = w * 9 / 16
      document.body.append(target)
      const scene = window.harborTest(target)
      for (let i = 0; i < 16; i++) scene.draw({distance: i / 15})
      const elapsed = []
      const begin = performance.now()
      for (let i = 0; i < 120; i++) {
        const start = performance.now()
        scene.draw({distance: i / 15})
        elapsed.push(performance.now() - start)
      }
      target.getContext('2d').getImageData(0, 0, 1, 1)
      const average = (performance.now() - begin) / 120
      elapsed.sort((a, b) => a - b)
      timing.push({w, medianMs: +elapsed[60].toFixed(2), p95Ms: +elapsed[113].toFixed(2),
        averageWithOneReadMs: +average.toFixed(2)})
    }
  }
  return {frames, checkedPixels, checkedChannels, measuredMarkers,
    largestRatio: +largestRatio.toFixed(4), ...(time ? {timing} : {})}
}
