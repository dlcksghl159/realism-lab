/** Repeat the same time through different seek histories. Read pixels before the buffer is released. */
import { inspect } from './skin-three.mjs'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export function compare({ w, h, times, options, pair }) {
  const copy = document.createElement('canvas')
  copy.width = w
  copy.height = h
  const ctx = copy.getContext('2d', { willReadFrequently: true })
  const first = new Map()
  function draw(t) {
    const canvas = studio.photo({ ...options, w, h, t })
    ctx.drawImage(canvas, 0, 0)
    return ctx.getImageData(0, 0, w, h).data
  }
  const deltas = [],
    captures = []
  // Establish pipeline state before recording the first example.
  draw(times[0])
  for (const [index, t] of times.entries()) {
    const data = draw(t)
    if (pair?.includes(index)) captures.push(copy.toDataURL('image/png').split(',')[1])
    if (!first.has(t)) {
      first.set(t, data)
      continue
    }
    const a = first.get(t)
    let count = 0,
      max = 0,
      exact = 0
    for (let j = 0; j < data.length; j += 4) {
      const d = Math.max(
        Math.abs(data[j] - a[j]),
        Math.abs(data[j + 1] - a[j + 1]),
        Math.abs(data[j + 2] - a[j + 2]),
      )
      if (d > 0) exact++
      if (d > 4) count++
      max = Math.max(max, d)
    }
    deltas.push([index, t, exact, count, max])
  }
  return { deltas, captures }
}

async function measure(p) {
  const mesh = await p.evaluate(() => studio.read('exchange'))
  const env = await p
    .evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'
    })
    .catch(() => null)
  const cases = { seek: [0, 183, 183, 527, 183, 0, 0, 527, 527], sweep: [] }
  const fresh = [
    86.5, 154.49, 210.75, 439, 469, 495, 497, 522.75, 535, 537.25, 574, 678, 725.75, 737, 754, 766, 778,
    793.75, 794,
  ]
  cases.sweep = [
    ...fresh,
    ...fresh.slice().reverse(),
    ...fresh.map((_, i) => fresh[(3 + i * 7) % fresh.length]),
  ]
  const files = {}
  const w = 782,
    h = 440
  for (const [section, times] of Object.entries(cases)) {
    const values = {}
    for (const [mode, options] of Object.entries({
      late: { sync: false },
      unlit: { sync: false, cast: false },
      noHeight: { sync: false, shade: 0 },
      ready: { sync: true },
    })) {
      const pair = section === 'seek' && ['late', 'ready'].includes(mode) ? [4] : []
      const { deltas, captures } = await p.evaluate(compare, { w, h, options, times, pair })
      values[mode] = deltas
      const count = deltas.filter((v) => v[3]).length
      console.log(section, mode, count, 'of', deltas.length, Math.max(...deltas.map((v) => v[3])))
      if (mode === 'ready') assert.equal(count, 0)
      if (captures.length && process.argv.includes('--frames'))
        await writeFile(
          new URL('../../docs/court/frames/' + mode + '.png', import.meta.url),
          Buffer.from(captures[0], 'base64'),
        )
    }
    files[section] = { times, values }
  }
  if (process.argv.includes('--write')) {
    const browser = p.context().browser().version()
    const output = { w, h, browser, env, mesh, files }
    await writeFile(new URL('skin-light.json', import.meta.url), JSON.stringify(output) + '\n')
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await inspect(measure)
