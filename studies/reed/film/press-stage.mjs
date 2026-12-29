import { movie } from './camera.mjs'
import { point, take } from './timeline.mjs'
import { error } from '../pictures.mjs'
let lab
window.compareFrame = (frame) => {
  const w = 1920,
    h = 1080
  const m = (lab ??= movie(w, h, 'fine'))
  const shot = take(frame),
    { degrees } = point(shot, frame)
  const rows = []
  function expose(n, ticks, order = 'separate', turn = 0) {
    m.render(frame, { n, ticks, order, turn, diameter: 0.3, gem: 3.15, grade: 2 })
    return m.read()
  }
  const ref = expose(1536, 192),
    second = expose(1536, 192, 'separate', 0.247)
  function row(name, n, ticks, reference, base, rgb) {
    rows.push({
      frame,
      shot: shot.name,
      degrees: +degrees.toFixed(5),
      name,
      n,
      ticks,
      reference,
      ...error(base, rgb, w, h),
    })
  }
  row('rotation', 1536, 192, 1, ref, second)
  for (const [name, n, ticks] of [
    ['still', 384, 1],
    ['mix', 192, 24],
    ['sorted', 384, 48],
    ['film', 384, 48],
  ]) {
    const rgb = expose(n, ticks, name === 'sorted' ? 'ordered' : 'separate')
    row(name, n, ticks, 1, ref, rgb)
    row(name, n, ticks, 2, second, rgb)
  }
  return rows
}
