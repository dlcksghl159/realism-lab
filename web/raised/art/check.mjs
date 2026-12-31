// Usage: node web/raised/art/check.mjs [chrome|chromium|firefox|webkit]
import { readFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { chromium, firefox, webkit } from 'playwright'

const source = await readFile(new URL('./dial.mjs', import.meta.url), 'utf8')
const target = process.argv[2] || 'chrome'
const engine = { chrome: chromium, chromium, firefox, webkit }[target]
assert(engine)
assert(Buffer.byteLength(source) < 90000)
assert(!/^\s*import\b/m.test(source))
const browser = await engine.launch(target === 'chrome' ? {channel: 'chrome'} : {})
try {
  const page = await browser.newPage()
  const requests = []
  page.on('request', request => requests.push(request.url()))
  await page.route(/^https?:/i, route => route.abort())
  await page.addScriptTag({type: 'module', content: source + '\nwindow.dialTest = {render, dialCells}'})
  await page.waitForFunction(() => window.dialTest)
  const result = await page.evaluate(() => {
    const {render, dialCells} = window.dialTest
    const size = 800
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d', {willReadFrequently: true})
    const check = (ok, message) => { if (!ok) throw new Error(message) }
    const close = (a, b) => check(Math.abs(a - b) < 1e-8, 'Expected ' + b + ', got ' + a)
    const rad = Math.PI / 180
    const length = Math.hypot(.52, .64, .72)
    const diffuse = n => (-.52 * n[0] - .64 * n[1] + .72 * n[2]) / length
    const picture = options => {
      render(ctx, {size, ...options})
      return ctx.getImageData(0, 0, size, size).data
    }
    function difference(a, b, maxRadius = 320, minRadius = 0, rotate = false) {
      let count = 0, changed = 0, sum = 0, peak = 0
      let x0 = size, y0 = size, x1 = 0, y1 = 0
      for (let y = 0; y < size; ++y) {
        for (let x = 0; x < size; ++x) {
          const rr = (x + .5 - 400) ** 2 + (y + .5 - 400) ** 2
          if (rr > maxRadius * maxRadius || rr < minRadius * minRadius) continue
          ++count
          const i = 4 * (y * size + x)
          const j = rotate ? b.length - i - 4 : i
          const red = Math.abs(a[i] - b[j])
          const green = Math.abs(a[i+1] - b[j+1])
          const blue = Math.abs(a[i+2] - b[j+2])
          if (red + green + blue) {
            ++changed
            x0 = Math.min(x, x0)
            y0 = Math.min(y, y0)
            x1 = Math.max(x, x1)
            y1 = Math.max(y, y1)
            peak = Math.max(peak, red, green, blue)
            sum += red + green + blue
          }
        }
      }
      return {count, changed, sum, peak, mean: sum / (3 * count), box: changed ? [x0, y0, x1, y1] : null}
    }

    const zero = picture({raised: true})
    const half = picture({angle: 180, raised: false})
    const identical = difference(zero, half)
    check(identical.count === 321696 && identical.changed === 0, 'Neutral inversion check failed')
    const fixed = [60, 120, 180].map(angle => difference(zero, picture({angle, light: 'screen'}), 800))
    check(fixed.every(item => item.mean < .001), 'Screen light moved during a symmetry turn')
    const reverse = difference(zero, picture({angle: 180}), 800, 0, true)
    check(reverse.mean < .001, 'The map lamp slipped')
    const first = picture({cue: true})
    const second = picture({angle: 180, raised: false, cue: true, cueOpposite: true})
    const aligned = difference(first, second)
    const apart = difference(first, picture({angle: 180, raised: false, cue: true}))
    check(aligned.changed > 0 && aligned.changed < apart.changed, 'Step registration failed')
    check(aligned.box[0] > 330 && aligned.box[1] > 400 && aligned.box[2] < 470 && aligned.box[3] < 600,
      'Difference extends beyond the connecting flight')
    const unlit = render(ctx, {size, inspect: true})
    const northwest = unlit.samples.find(p => !p.cell && p.side === 3).bevel
    const southeast = unlit.samples.find(p => !p.cell && p.side === 0).bevel
    check(northwest.dot > .95 && southeast.dot < .001, 'Neutral sign reversed')

    // Reconstruct centers and normals with polar coordinates. Test the actual
    // neutral color at the midpoint of the main bevel on every central side.
    let poses = 0
    for (const angle of [0, 60, 120, 180, -37.5, 313.6]) {
      for (const tilt of [0, 27, 42]) {
        for (const raised of [true, false]) {
          for (const light of ['map', 'screen']) {
            ++poses
            const options = {size, angle, tilt, raised, light, inspect: true}
            const info = render(ctx, options)
            const pixels = ctx.getImageData(0, 0, size, size).data
            const cells = dialCells(options)
            check(cells.length === 7, 'Missing tile')
            const ct = Math.cos(tilt * rad), st = Math.sin(tilt * rad)
            for (let id = 0; id < 7; ++id) {
              const cell = cells[id]
              check(cell.id === id && cell.material === 'neutral', 'Unexpected cell order or coating')
              const polar = (angle + 30 + 60 * (id - 1)) * rad
              const d = id === 0 ? 0 : 208
              const z = (raised === !id ? 1 : -1) * 28
              close(cell.x, 400 + d * Math.cos(polar))
              close(cell.y, 400 + d * Math.sin(polar) * ct - z * st)
              close(cell.u * size, cell.x)
              close(cell.v * size, cell.y)
              close(cell.z, z)
            }
            for (const {cell, side, top, bevel} of info.samples) {
              const center = cells[cell]
              close(top.xy[0], center.x)
              close(top.xy[1], center.y)
              close(top.z, center.z)
              close(Math.hypot(...bevel.normal), 1)
              const a = (30 + 60 * side) * rad
              const h = center.z
              const norm = Math.hypot(h, 30)
              close(bevel.normal[0], h * Math.cos(a) / norm)
              close(bevel.normal[1], h * Math.sin(a) / norm)
              close(bevel.normal[2], 30 / norm)
              const rolled = a + angle * rad
              const nx = h * Math.cos(rolled), ny = h * Math.sin(rolled)
              const cameraNormal = [nx / norm, (ct * ny - st * 30) / norm, (st * ny + ct * 30) / norm]
              const dot = diffuse(light === 'map' ? bevel.normal : cameraNormal)
              close(bevel.dot, dot)
              if (cell) continue
              const x = Math.floor(400 + 82 * Math.cos(rolled))
              const y = Math.floor(400 + 82 * Math.sin(rolled) * ct - h * .5 * st)
              const expected = 192 * (.35 + .80 * Math.max(0, dot))
              check(Math.abs(pixels[(y * size + x) * 4] - expected) < 2,
                'Incorrect facet brightness ' + JSON.stringify({angle, tilt, side, light, raised, expected, red: pixels[(y * size + x) * 4]}))
            }
          }
        }
      }
    }

    const fixedOuter = ['stone', 'ice', 'stone', 'stone', 'ice', 'ice']
    for (const center of ['stone', 'ice']) {
      const expected = [center, ...fixedOuter]
      const mixed = dialCells({material: 'mixed-' + center, size: 375, angle: 119, tilt: 32})
      mixed.forEach((cell, i) => check(cell.material === expected[i], 'Unexpected route'))
    }
    const stone = picture({material: 'mixed-stone'})
    const ice = picture({material: 'mixed-ice'})
    const outside = difference(stone, ice, 800, 122)
    check(outside.changed === 0 && difference(stone, ice, 59).changed > 0, 'Swap escaped the central tile')
    const other = picture({material: 'mixed-ice', seed: 72})
    check(difference(ice, other).changed > 0, 'Texture seed did not vary')
    const again = picture({material: 'mixed-ice', seed: 3})
    check(difference(ice, again, 800).changed === 0, 'Texture did not survive regeneration')
    const turned = difference(ice, picture({material: 'mixed-ice', angle: 180}), 800, 0, true)
    check(turned.mean < .005, 'Paint slid during board turn')
    const alphaChecks = [
      {material: 'mixed-ice', angle: 37.5, tilt: 42, cue: true},
      {material: 'ice', angle: 313, tilt: 33, cue: true, cueOpposite: true, raised: false},
      {material: 'stone', angle: 60, tilt: 0, light: 'screen'},
      {material: 'neutral', angle: 180, tilt: 42, raised: false}
    ]
    for (const options of alphaChecks) {
      const pixels = picture(options)
      const ct = Math.cos(options.tilt * rad)
      for (let y = 0; y < size; ++y) {
        for (let x = 0; x < size; ++x) {
          const dx = x + .5 - 400, dy = y + .5 - 400
          const alpha = pixels[(y * size + x) * 4 + 3]
          if (dx * dx + dy * dy / (ct * ct) < 370 ** 2) check(alpha === 255, 'Gap inside the instrument')
          if (dx * dx + dy * dy > 396 ** 2) check(alpha === 0, 'Stray pixel outside the frame')
        }
      }
    }
    return {poses, northwest, southeast, identical, aligned, apart,
      screenTurns: fixed.map(item => item.changed), mixedOuter: outside.changed, rotatedPaintMean: turned.mean}
  })
  console.log(target, browser.version(), Buffer.byteLength(source), 'bytes')
  console.log(JSON.stringify(result, null, 2))

  // Instrument an isolated copy only for this depth check. At each ray,
  // intersect all front-facing triangles independently of raster span order.
  const entry = 'if (inspect) {'
  assert.equal(source.split(entry).length, 2)
  const debug = source.replace(entry, entry + '\nwindow.dialDepthTest = {mesh, projection, frame}')
  await page.addScriptTag({type: 'module', content: debug + '\nwindow.dialDepthRender = render'})
  await page.waitForFunction(() => window.dialDepthRender)
  const depth = await page.evaluate(() => {
    const size = 384
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    let checked = 0, hidden = 0, largestError = 0
    for (const angle of [18, 126, 212]) {
      for (const raised of [true, false]) {
        const cueOpposite = angle === 126
        window.dialDepthRender(ctx, {size, material: 'mixed-stone', tilt: 42, angle, raised, cue: true, cueOpposite, inspect: true})
        const {mesh, projection, frame} = window.dialDepthTest
        const v = projection.data, faces = mesh.indexes, w = frame.width
        const r = angle * Math.PI / 180
        const offset = cueOpposite ? -104 : 104
        const baseX = w / 2 - w * Math.sin(r) * offset / 800
        const baseY = w / 2 + w * Math.cos(r) * Math.cos(42 * Math.PI / 180) * offset / 800
        for (let j = -5; j <= 5; ++j) {
          for (let i = -5; i <= 5; ++i) {
            const x = Math.floor(baseX + 8.21 * i) + .5
            const y = Math.floor(baseY + 8.37 * j) + .5
            let front = -Infinity, back = Infinity
            for (let k = 0; k < faces.length; k += 3) {
              const a = faces[k] * 9, b = faces[k + 1] * 9, c = faces[k + 2] * 9
              const bx = v[b] - v[a], by = v[b + 1] - v[a + 1]
              const cx = v[c] - v[a], cy = v[c + 1] - v[a + 1]
              const det = bx * cy - by * cx
              if (det <= 1e-9) continue
              const px = x - v[a], py = y - v[a + 1]
              const u = (px * cy - py * cx) / det
              const t = (bx * py - by * px) / det
              if (u < 0 || t < 0 || u + t > 1) continue
              const z = (1 - u - t) * v[a + 2] + u * v[b + 2] + t * v[c + 2]
              front = Math.max(front, z)
              back = Math.min(back, z)
            }
            const depth = frame.depth[Math.floor(y) * w + Math.floor(x)]
            const error = Math.abs(front - depth)
            if (!(error < .0001)) throw Error('Wrong visible depth at ' + x + ', ' + y + ' for heading ' + angle)
            largestError = Math.max(largestError, error)
            ++checked
            if (front - back > .5) ++hidden
          }
        }
      }
    }
    return {checked, hidden, largestError}
  })
  assert(depth.hidden > 0)
  assert.deepEqual(requests, [])
  console.log('Depth samples', depth)

  // This times synchronous drawing calls. Presentation and UI work happen later.
  const timing = await page.evaluate(() => {
    const size = 512
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    const times = []
    for (let i = 0; i < 36; ++i) {
      const start = performance.now()
      window.dialTest.render(ctx, {size, angle: i * 11, tilt: i % 43, material: 'mixed-ice', cue: true, light: 'screen'})
      if (i >= 5) times.push(performance.now() - start)
    }
    times.sort((a, b) => a - b)
    return {size, calls: times.length, median: +times[15].toFixed(2), p90: +times[27].toFixed(2)}
  })
  console.log('Warm render calls in ms', timing)
} finally {
  await browser.close()
}
