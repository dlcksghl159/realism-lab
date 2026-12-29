/** Match every WebGL2 sample to a ray into the same small set, with both draw orders. */
import { width, height, layers, states, focal, rays } from './set.mjs'
import { makePass } from './pass.mjs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import assert from 'node:assert/strict'
const browser = await openBrowser({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
try {
  const p = await browser.newPage()
  const stage = { width, height, layers, focal }
  await p.addScriptTag({ content: 'window.makePass=' + makePass.toString() })
  const renderer = await p.evaluate((stage) => {
    const c = document.createElement('canvas')
    c.width = stage.width
    c.height = stage.height
    window.pass = window.makePass(c, stage)
    const g = c.getContext('webgl2')
    const k = g.getExtension('WEBGL_debug_renderer_info')
    return g.getParameter(k ? k.UNMASKED_RENDERER_WEBGL : g.RENDERER)
  }, stage)
  const poses = new Map()
  for (const s of states) for (const p of [s.now, s.prior]) poses.set([p.x, p.y].join(','), p)
  let frames = 0,
    count = 0
  for (const cam of poses.values()) {
    const strips = await p.evaluate(
      ({ width, height, cam }) => {
        const packed = []
        for (const scale of [1, 2])
          for (const flip of [false, true]) {
            const r = window.pass.capture(width / scale, height / scale, cam, flip)
            const out = []
            let last = null,
              n = 0
            for (const current of r) {
              if (last !== current && last !== null) {
                out.push(last, n)
                n = 0
              }
              last = current
              n++
            }
            out.push(last, n)
            packed.push(out)
          }
        return packed
      },
      { ...stage, cam },
    )
    for (const scale of [1, 2]) {
      const w = width / scale,
        h = height / scale
      const ref = rays(w, h, cam)
      for (const order of [0, 1]) {
        const row = strips.shift()
        let cursor = 0
        for (let j = 0; j < row.length; j += 2) {
          for (let k = 0; k < row[j + 1]; k++, cursor++) {
            if (ref[cursor] !== row[j])
              throw Error(
                JSON.stringify({
                  cam,
                  w,
                  order,
                  x: cursor % w,
                  y: Math.floor(cursor / w),
                  expected: ref[cursor],
                  observed: row[j],
                }),
              )
          }
        }
        assert.equal(cursor, w * h)
        count += cursor
        frames++
      }
    }
  }
  await p.evaluate(() => window.pass.release())
  console.log(engine, renderer, poses.size, 'poses', frames, 'renders', count, 'samples matched')
} finally {
  await browser.close()
}
