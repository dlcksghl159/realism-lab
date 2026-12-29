import { miniature } from '../../web/line/miniature.js'
import { edits, lens, change } from './film-cut.mjs'

const canvas = document.querySelector('canvas'),
  paper = document.createElement('canvas')
const ctx = paper.getContext('2d', { alpha: false })
const w = (paper.width = innerWidth),
  h = (paper.height = innerHeight)
const divisor = (n) => {
  for (let k = Math.floor(0.404 * n); k > 1; k--) {
    let a = k,
      b = n
    while (b) {
      const v = b
      b = a % b
      a = v
    }
    if (a === 1) return k
  }
  return 1
}
async function setup() {
  const stage = await miniature(canvas)
  function expose(edit, f, on, samples, shutter) {
    const step = divisor(samples)
    for (let index = 0; index < samples; index++) {
      const df = ((((index * step) % samples) + 0.5) / samples - 0.5) * shutter
      const view = lens(edit, f + df, on)
      if (edit.name === 'title' && !on) {
        Object.assign(view, {
          contact: 0,
          assembly: 0,
          shadow: 0,
          wear: 0,
          ao: 0,
          leaf: 0,
          mirror: 0,
          environment: 0,
        })
      }
      if (edit.name === 'mill' && !on) view.assembly = 0
      view.pass = { index, last: index === samples - 1 }
      stage.draw(w, h, view)
    }
  }
  const cache = new Map()
  let cachedName = ''
  function image(edit, f, on, n, shutter) {
    if (edit.name !== cachedName) {
      cache.clear()
      cachedName = edit.name
    }
    const held = edit.caption && f >= 0.27 * edit.frames + shutter && f <= 0.73 * edit.frames - shutter
    const key = [on, n, shutter].join(':')
    if (held && cache.has(key)) return cache.get(key)
    expose(edit, f, on, n, shutter)
    if (!held) return canvas
    const still = document.createElement('canvas')
    still.width = w
    still.height = h
    still.getContext('2d', { alpha: false }).drawImage(canvas, 0, 0)
    cache.set(key, still)
    return still
  }
  function photo({ name, f, on, samples, shutter = 0.46 }) {
    const edit = edits.find((e) => e.name === name)
    const n = samples ?? edit.samples
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    const strip = edit.caption && on === undefined
    const x = strip ? Math.round(w * change(f, edit.frames)) : on === false ? -1 : w + 1
    if (x < w) {
      ctx.drawImage(image(edit, f, false, n, shutter), 0, 0)
    }
    if (x > 0) {
      ctx.drawImage(image(edit, f, true, n, shutter), 0, 0, Math.min(x, w), h, 0, 0, Math.min(x, w), h)
    }
    if (strip && x >= 0 && x <= w) {
      ctx.fillStyle = '#251b10a6'
      ctx.fillRect(x - 2, 0, 4, h)
      ctx.fillStyle = '#ffeab5'
      ctx.fillRect(x - 1, 0, 2, h)
    }
    return paper.toDataURL()
  }
  window.photo = photo
  window.clearFrames = () => cache.clear()
}
setup().catch((e) => {
  window.failure = e.stack ?? String(e)
})
