import { movie } from './camera.mjs'
import { error } from '../pictures.mjs'
import { take, point } from './timeline.mjs'
window.testFilm = ({ images = false, frames = [486, 821, 1008], w = 960, h = 528 } = {}) => {
  const m = movie(w, h)
  const rows = [],
    pairs = []
  for (const frame of frames) {
    const shot = take(frame)
    for (const degrees of [45, 135]) {
      const common = { degrees, grade: 0, gem: 0 }
      const image = (name, n, ticks, order = 'separate', turn = 0) => {
        m.render(frame, { ...common, n, ticks, order, turn })
        if (images)
          pairs.push([shot.name + '-' + degrees + '-' + name, m.renderer.domElement.toDataURL()])
        return m.read()
      }
      const ref = image('ref', 1536, 192)
      const start = point(shot, frame, -degrees / 720).time
      const end = point(shot, frame, degrees / 720).time
      for (const [name, n, ticks, order, turn] of [
        ['rotation', 1536, 192, 'separate', 0.247],
        ['still', 192, 1],
        ['six', 192, 6],
        ['sorted', 192, 24, 'ordered'],
        ['mix', 192, 24],
        ['many', 192, 96],
        ['fast', 72, 24],
        ['more', 384, 48],
      ]) {
        const diff = error(ref, image(name, n, ticks, order, turn), w, h)
        rows.push({
          frame,
          shot: shot.name,
          degrees,
          ms: +(1000 * (end - start)).toFixed(6),
          name,
          n,
          ticks,
          ...diff,
        })
      }
    }
  }
  return { rows, pairs }
}
