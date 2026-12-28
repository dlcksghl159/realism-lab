/** Hardware timing for the isolated Web export. No GPU finish or blocking query read. */
import { fixture } from './fixture.mjs'
import assert from 'node:assert/strict'
import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const file = (name) => new URL('../../.local/docks/budget/' + name, import.meta.url)
const pilot = process.argv.includes('--pilot')
const sizes = [
  [390, 844],
  [844, 390],
  [1280, 720],
  [1920, 1080],
]
assert(process.env.LAB_GPU === '1')
const data = {}
for (const name of ['cross.pck', 'cross.wasm']) {
  data[name] = createHash('sha256')
    .update(await readFile(file('web/' + name)))
    .digest('hex')
}

function meter({ session, pilot }) {
  window.cost_session = session
  const raf = requestAnimationFrame.bind(window),
    old = HTMLCanvasElement.prototype.getContext
  let gl,
    ext,
    info,
    started = false,
    draws = 0,
    last = -1
  const pending = [],
    samples = []
  function fail(msg) {
    if (!window.failure) window.failure = msg
  }
  HTMLCanvasElement.prototype.getContext = function (...args) {
    const ctx = old.apply(this, args)
    if (!gl && args[0] === 'webgl2' && ctx && this.id === 'canvas') {
      gl = ctx
      ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      if (!ext || !debug) {
        fail('WebGL timing extension or renderer unavailable')
        return ctx
      }
      info = {
        renderer: gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        bits: gl.getQuery(ext.TIME_ELAPSED_EXT, ext.QUERY_COUNTER_BITS_EXT),
      }
      if (!info.bits || /SwiftShader|llvmpipe|WARP/i.test(info.renderer)) fail('hardware required')
      for (const name of [
        'drawElements',
        'drawArrays',
        'drawArraysInstanced',
        'drawElementsInstanced',
        'drawRangeElements',
      ]) {
        const fn = gl[name]
        gl[name] = function (...argv) {
          draws++
          return fn.apply(this, argv)
        }
      }
    }
    return ctx
  }
  function poll() {
    if (gl.isContextLost()) {
      fail('context lost')
      return
    }
    while (pending.length && gl.getQueryParameter(pending[0].q, gl.QUERY_RESULT_AVAILABLE)) {
      const { q, id, n } = pending.shift()
      const ns = gl.getQueryParameter(q, gl.QUERY_RESULT)
      if (!Number.isSafeInteger(ns) || ns <= 0) fail('invalid duration ' + id)
      gl.deleteQuery(q)
      samples.push([id, n, ns])
    }
    if (gl.getParameter(ext.GPU_DISJOINT_EXT) && started) fail('disjoint GPU clock')
    if ((window.cost_done || (pilot && samples.length >= 144)) && !pending.length) {
      window.timings = { info, samples }
    }
  }
  window.requestAnimationFrame = (fn) =>
    raf((t) => {
      if (!gl || !ext || window.failure || window.timings || window.cost_id === undefined) return fn(t)
      poll()
      if (window.cost_done || window.timings) return fn(t)
      if (gl.getQuery(ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY)) {
        fail('nested timer')
        return fn(t)
      }
      const q = gl.createQuery()
      window.cost_id = -1
      draws = 0
      gl.beginQuery(ext.TIME_ELAPSED_EXT, q)
      fn(t)
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      const id = window.cost_id
      if (id < 0) {
        gl.deleteQuery(q)
        return
      }
      started = true
      if (!draws || id !== ++last) fail('missing draw or sample ' + id + ' after ' + last)
      if (!info.width) {
        info.width = gl.drawingBufferWidth
        info.height = gl.drawingBufferHeight
      }
      if (info.width !== gl.drawingBufferWidth || info.height !== gl.drawingBufferHeight)
        fail('buffer resized')
      pending.push({ q, id, n: draws })
    })
}

async function measure(session, index) {
  const [width, height] = sizes[index]
  let result
  await fixture(
    file,
    async (page, url) => {
      await page.addInitScript(meter, { session, pilot })
      await page.goto(url)
      await page.waitForFunction(() => window.failure || window.timings, null, {
        polling: 250,
        timeout: 180000,
      })
      const { failure, run, readings } = await page.evaluate(() => ({
        failure: window.failure,
        run: window.cost_done && JSON.parse(window.cost_done),
        readings: window.timings,
      }))
      assert(!failure, failure)
      const { info, samples } = readings
      assert.deepEqual([info.width, info.height], [width, height])
      assert(samples.every(([id, n, ns], k) => id === k && n > 0 && ns > 0))
      console.log(
        index,
        session,
        info.renderer,
        info.bits,
        width,
        height,
        samples.length,
        'draw range',
        Math.min(...samples.map((s) => s[1])),
        Math.max(...samples.map((s) => s[1])),
      )
      if (pilot) return
      assert.deepEqual(run.slice(0, 3), [3, 0, 0])
      const rows = run[3]
      assert.equal(rows.length, 84)
      assert.equal(samples.length, 2016)
      for (const [i, row] of rows.entries()) {
        const v = Math.floor(i / 12),
          block = Math.floor(i / 6) % 2
        const arm = ([0, 1, 5, 2, 4, 3][i % 6] + 2 * session + block + v) % 6
        assert.deepEqual(row.slice(0, 7), [
          v,
          [1, 80, 127, 220, 328, 434, 435][v],
          [0, 0, 1, 1, 2, 3, 3][v],
          [0, -1, 1, 2, -1, 3, 3][v],
          block,
          i % 6,
          arm,
        ])
        assert.deepEqual(row.slice(9), rows[v * 12].slice(9))
      }
      result = {
        ...data,
        browser: page.context().browser().version(),
        session,
        index,
        info,
        rows,
        samples,
      }
    },
    { viewport: { width, height }, deviceScaleFactor: 1 },
  )
  return result
}

await mkdir(file('trials/'), { recursive: true })
if (pilot) {
  await measure(0, 2)
} else {
  const first = Number(process.env.LAB_FIRST || 0)
  const end = Number(process.env.LAB_END || 12)
  for (let trial = first; trial < end; trial++) {
    const session = Math.floor(trial / 4),
      index = (trial + session) % 4
    try {
      const sample = await measure(session, index)
      await writeFile(file('trials/' + trial + '.json'), JSON.stringify(sample) + '\n', { flag: 'wx' })
    } catch (e) {
      await appendFile(
        file('rejections.log'),
        trial + ' ' + e.message.slice(0, 160).replace(/\s+/g, ' ') + '\n',
      )
      throw e
    }
  }
}
