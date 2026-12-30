// Two synchronized views from the real scene. Only the lens and annotations
// change for this print. The viewer and film share the measurement code.
import { sites } from '../../../web/wake/motion.mjs'
import { renderer } from '../../../web/wake/renderer.mjs'
import { drawSection } from '../../../web/wake/section.mjs'
import { drawGuide } from '../../../web/wake/overlay.mjs'
import { xyz } from '../../../web/wake/space.mjs'
import {
  scores,
  cue,
  width as W,
  height as H,
  pane,
  cuts,
  frames,
  hold,
  probes,
  shutter,
} from './timeline.mjs'
import { typography, annotate } from './titles.mjs'

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export async function stage(
  fonts,
  samples = 3,
  scale = 1,
  backing = 0,
  legacy = false,
  chroma = 100,
  tone = false,
) {
  await typography(fonts)
  const table = scores()
  const source = canvas(W * scale, H * scale)
  const eye = renderer(source, 1, legacy ? 'void main(){}' : undefined)
  const section = canvas((W / 2) * scale, pane * scale)
  const image = canvas(W, H)
  const print = canvas(W, H)
  const g = image.getContext('2d', { alpha: false })
  const p = print.getContext('2d', { alpha: false, willReadFrequently: true })
  g.imageSmoothingQuality = 'high'
  const half = W / 2
  let cached
  function reset(width, height) {
    const w = Math.round(width * scale)
    const h = Math.round(height * scale)
    if (source.width !== w) source.width = w
    if (source.height !== h) source.height = h
  }
  const shot = (scene, lens) => {
    const cam = eye.draw(scene, lens)
    if (!cam || eye.gl.isContextLost() || eye.gl.getError()) throw Error('WebGL draw failed')
    return cam
  }
  function render(frame) {
    const q = cue(frame, table)
    const stable = !q.title && (q.local >= hold || q.name === 'camera')
    const count = stable ? 1 : samples
    const signature =
      q.i +
      '-' +
      Number(q.local >= hold) +
      '-' +
      (q.name === 'camera' ? Math.round(q.time * 12) : q.time)
    const repeat = stable && cached?.signature === signature
    if (repeat) return { ...cached, q, repeat }
    if (q.title) reset(W, H)
    else if (q.type === '3d') reset(half, pane)
    const base = cuts[q.i],
      end = cuts[q.i + 1] ?? frames
    const views = []
    if (!q.title) {
      g.fillStyle = '#0b1e24'
      g.fillRect(0, 0, W, H)
    }
    for (let j = 0; j < count; j++) {
      const f = shutter(frame, j, count, base, end)
      const take = cue(f, table)
      g.globalAlpha = 1 / (j + 1)
      if (q.title) {
        shot(table[0].deck.frame(take.time, true), take.lens)
        g.drawImage(source, 0, 0, W, H)
        continue
      }
      for (let side = 0; side < 2; side++) {
        const scene = q.deck.frame(take.time, side === 1)
        const flat = q.type === '2d'
        const cam = flat ? drawSection(section, scene) : shot(scene, q.lens)
        if (j === Math.floor(count / 2)) views.push({ scene, cam })
        g.drawImage(flat ? section : source, half * side, 0, half, pane)
      }
    }
    g.globalAlpha = 1
    function wash(amount) {
      if (!amount) return
      g.save()
      g.globalCompositeOperation = 'saturation'
      g.fillStyle = 'rgb(128,128,128)'
      g.globalAlpha = amount
      g.fillRect(0, 0, W, pane)
      g.restore()
    }
    if (q.name === 'marker') wash(1 - Math.max(0, chroma) / 100)
    if (q.name === 'marker' && tone) {
      // Tint a gray print with two inks. Component values interpolate
      // between a deep blue-black and warm ivory in canvas color space.
      g.save()
      g.globalCompositeOperation = 'multiply'
      g.fillStyle = 'rgb(244,218,185)'
      g.fillRect(0, 0, W, pane)
      g.globalCompositeOperation = 'lighter'
      g.fillStyle = 'rgb(10,32,43)'
      g.fillRect(0, 0, W, pane)
      g.restore()
    }
    for (const [side, { scene, cam }] of views.entries()) {
      const focus = q.name === 'marker'
      if (focus) {
        if (backing) {
          const [x, y] = cam.project(probes(scene)[0])
          g.fillStyle = 'rgba(6,28,35,' + backing + ')'
          g.beginPath()
          g.arc(side * half + (x * half) / cam.w, (y * pane) / cam.h, 59, 0, Math.PI * 2)
          g.fill()
        }
        const guide = canvas(half, pane)
        drawGuide(guide, scene, cam, false, half / 1.5)
        g.drawImage(guide, side * half, 0)
      }
      g.save()
      g.translate(half * side, 0)
      g.beginPath()
      g.rect(0, 0, half, pane)
      g.clip()
      const local = (pt) => {
        const [x, y] = cam.project(pt)
        return [(x * half) / cam.w, (y * pane) / cam.h]
      }
      const pair = probes(scene).map(local)
      views[side].pair = pair
      const pos = pair.flatMap((v) => v)
      if (!pos.every(Number.isFinite)) throw Error('Invalid projection')
      if (!focus || q.local >= hold) guideMarks(g, q, pair, side, scene, local)
      g.restore()
    }
    if (q.name === 'marker' && chroma < 0) wash(-chroma / 100)
    return (cached = { signature, q, repeat, views })
  }
  function edition(frame, lang, plate = '') {
    p.drawImage(image, 0, 0)
    p.save()
    annotate(p, frame.q, lang, plate, frame.views)
    p.restore()
    return print
  }
  return {
    render,
    edition,
    gl: eye.gl,
    stats: table.map((q) => [q.name, q.deck.at, q.deck.rate, ...q.deck.rms]),
  }
}

function guideMarks(g, q, points, side, scene, local) {
  const [[x, y], [u, v]] = points
  const color = side ? '#8ffce1' : '#ffb558'
  const shadow = '#06202a'
  const stroke = (c, w = 3) => {
    g.strokeStyle = shadow
    g.lineWidth = w + 5
    g.stroke()
    g.strokeStyle = c
    g.lineWidth = w
    g.stroke()
  }
  const line = (a, b, c, w) => {
    g.beginPath()
    g.moveTo(...a)
    g.lineTo(...b)
    stroke(c, w)
  }
  const target = (x, y, extent = 20) => {
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      line([x + dx * 7, y + dy * 7], [x + dx * extent, y + dy * extent], '#fffee7', 3)
  }
  g.lineCap = 'round'
  g.lineJoin = 'round'
  if (q.name === 'water') {
    g.setLineDash([9, 8])
    line([x - 168, y], [x, y], color, 3)
    g.setLineDash([])
    line([u, v], [u + 168, v], '#fffbe1', 3)
  }
  if (q.name === 'camera') {
    g.setLineDash([5, 8])
    line([u, v - 106], [u, v + 106], '#fffbe1', 2)
    g.setLineDash([])
  }
  if (q.name === 'marker') {
    const a = local(xyz(scene.body, scene.marker.start)),
      b = local(xyz(scene.body, sites[scene.marker.id]))
    g.setLineDash([6, 10])
    line(a, b, '#fffee7', 1.8)
    g.setLineDash([])
  }
  line([x, y], [u, v], color, 4)
  target(u, v)
  if (q.name !== 'marker') {
    g.fillStyle = color
    g.beginPath()
    if (side) g.arc(x, y, 5, 0, Math.PI * 2)
    else g.rect(x - 5, y - 5, 10, 10)
    g.lineWidth = 3
    g.strokeStyle = shadow
    g.stroke()
    g.fill()
  }
}
