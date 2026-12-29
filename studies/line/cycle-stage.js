/** Two adjacent laps. Deliberately do not modulo the clock in the renderer. */
import { miniature } from '../../web/line/miniature.js'
import { exhibit, stops } from '../../web/line/tour.mjs'
const target = document.querySelector('canvas')
const scratch = document.createElement('canvas')
const width = (scratch.width = innerWidth),
  height = (scratch.height = innerHeight)
const ctx = scratch.getContext('2d', { willReadFrequently: true })
let stage
const setup = async (small) => {
  stage?.dispose()
  stage = await miniature(target, small)
}
function measure(which, cycle, all, images = false, laps = 1, precision = false) {
  const scene = (t) => exhibit(which, t, width / height)
  const totals = { marked: 0, sum: 0, max: 0, count: 0, peak: 0 }
  const details = []
  const slide = []
  function expose(t, modelTime, save) {
    stage.draw(width, height, { ...scene(modelTime), time: t, cycle })
    ctx.drawImage(target, 0, 0)
    if (save) slide.push(scratch.toDataURL())
    return ctx.getImageData(0, 0, width, height).data
  }
  function diff(a, b) {
    let n = 0,
      peak = 0,
      sum = 0
    for (let i = 0; i < a.length; i += 4) {
      const p = Math.max(
        Math.abs(a[i] - b[i]),
        Math.abs(a[i + 1] - b[i + 1]),
        Math.abs(a[i + 2] - b[i + 2]),
      )
      if (p >= 8) n++
      peak = Math.max(p, peak)
      sum += p
    }
    return { marked: n, sum, peak }
  }
  const offsets = precision
    ? [-1 / 90, -1 / 24, 0.008, 1.5, 3.4, 7.011, 11.999, 18.737]
    : [-2, -1, -0.31, 0, 0.71, 1]
  let zero, cross, normal, last, previous
  for (const offset of offsets) {
    const t = precision ? offset : offset / 60
    const low = expose(t, t, false)
    const high = expose(t + 24 * laps, all ? t + 24 * laps : t, images && offset === -1)
    const score = diff(low, high)
    details.push(score.marked)
    totals.sum += score.sum
    totals.marked += score.marked
    totals.max = Math.max(totals.max, score.marked)
    totals.peak = Math.max(totals.peak, score.peak)
    totals.count += width * height
    if (offset === -1) {
      last = high
      previous = low
    }
    if (offset === 0) {
      zero = low
      cross = diff(last, zero)
      normal = diff(previous, zero)
    }
  }
  zero ??= expose(0, 0, false)
  const again = expose(0, 0, images)
  const repeat = diff(zero, again)
  // Hold all movement at t=0 including the water wheel and the particle sources.
  const still = scene(0)
  const fixed = (t) => {
    stage.draw(width, height, { ...still, time: t, cycle, steam: 0 })
    ctx.drawImage(target, 0, 0)
    return ctx.getImageData(0, 0, width, height).data
  }
  const material = diff(fixed(0), fixed(2))
  return { key: stops[which][0], ...totals, details, cross, normal, repeat, material, slide }
}
window.run = { measure, setup }
