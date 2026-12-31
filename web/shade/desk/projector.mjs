import { createRoom, diagramSpan } from '../room/index.mjs'
import { areas, top } from '../profile.mjs'
import { drawing } from './drawing.mjs'
import { curve, limit } from './model.mjs'
import { cuts, count } from '../score.mjs'

/** One three.js room per page. The output is copied to a persistent canvas.
 * Some WebKit compositors lose a resized GL layer even when its contents
 * remain intact. Keep the same visible surface for drawing during an outage.
 */
export function projector(glass, sheet, changed) {
  const print = sheet.getContext('2d')
  let room, sketch, lost = false, retiring = false
  let gl, previous = ''
  try {
    // A paused comparison can sit unchanged for minutes. Some WebKit
    // compositors discard the last picture if the buffer is not retained.
    gl = glass.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true })
    if (gl && !gl.isContextLost()) room = createRoom(glass)
  } catch { /* The ink drawing can also work when allocation fails. */ }
  const full = () => !!room && !lost
  function swap() {
    previous = ''
    glass.hidden = true
    sheet.hidden = false
  }
  function redraw() {
    if (retiring) return
    swap()
    changed()
  }
  glass.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    lost = true
    redraw()
  })
  glass.addEventListener('webglcontextrestored', () => {
    if (!room || gl.isContextLost()) return
    lost = false
    redraw()
  })
  swap()

  function paint(opts, field, cssWidth, budget = 1600) {
    const scale = Math.min(3, window.devicePixelRatio || 1)
    const cap = full() ? budget : Math.min(budget, 800)
    const width = 16 * Math.round(limit(cssWidth * scale, 480, cap) / 16)
    const args = { ...opts, width, height: width * 9 / 16 }
    const id = JSON.stringify(args)
    if (previous === id) return
    if (full()) {
      try {
        room.draw(args)
        if (!gl.isContextLost()) {
          if (sheet.width !== width || sheet.height !== args.height) {
            sheet.width = width
            sheet.height = args.height
          }
          print.drawImage(glass, 0, 0)
          previous = id
          return
        }
      } catch { /* Preserve the shot and any pending measurements. */ }
      lost = true
      swap()
    }
    sketch ??= drawing(sheet)
    sketch.draw(args, field)
    previous = id
  }
  function close() {
    retiring = true
    room?.dispose()
  }
  return { paint, close, full, lost: () => lost }
}

const line = (n) => Math.round(n * 10) / 10
export const heightAt = (frame, height = curve[frame]) => 7 + (height - 140) * 34 / 140

/** One data point per real frame, in chronological order. Keep the scale
 * fixed so switching takes never stretches the small movements.
 */
export function timeline(path, ticks) {
  path.setAttribute('d', 'M' + curve.map((_, i) => i + ' ' + line(heightAt(i))).join('L'))
  ticks.setAttribute('d', cuts.slice(1, -1).map((n) => 'M' + n + ' 2V46').join(''))
}

export function triangle(svg, field) {
  const [a, b, c] = field.rings
  const point = (q) => [line(91 + (q.r - a.r) * 5), line(64 + ((a.y + c.y) / 2 - q.y) * 5)]
  const [p, q, r] = [a, b, c].map(point)
  const [dashed, ink, ...nodes] = svg.children
  dashed.setAttribute('d', 'M' + p + 'L' + r)
  ink.setAttribute('d', 'M' + p + 'L' + q + 'L' + r)
  for (const [i, node] of nodes.entries()) {
    const [x, y] = [p, q, r][i]
    node.setAttribute('cx', x)
    node.setAttribute('cy', y)
  }
}

/** On the side camera, viewer-right is -Z in profile.mjs. The limiting
 * ray starts at the TOP of the lit patch at the screen's closest depth.
 * The rim, sheet and the deepest allowed paper plane share a single scale.
 */
export function beam(svg, field, opts) {
  const show = opts.camera === 'diagram' && opts.screen && opts.yaw === 90 && opts.pitch === 0
  svg.style.display = show ? '' : 'none'
  if (!show) return
  const scale = 960 / diagramSpan(960, 540, opts.zoom)
  const y = 270 - areas.height * scale / 2
  const x = 480 - (areas.distance + opts.screen.standOff - opts.screen.bow) * scale
  const target = x + field.gap * scale
  const rim = 270 - field.bottom * scale
  const lowest = 270 + top * scale
  const yHit = rim + field.now.clearance * scale
  const end = yHit < 512 ? 1 : (512 - y) / (yHit - y)
  const through = line(x + Math.min(1, end) * (target - x))
  const hit = line(y + Math.min(1, end) * (yHit - y))
  const [throwLine, guides, now, rest, cut, spot, edge] = svg.children
  throwLine.setAttribute('d', 'M' + line(x) + ' ' + line(y) + 'L' + through + ' ' + hit)
  guides.setAttribute('d', 'M' + line(target) + ' 29V516M' + line(x) + ' 29V' + line(y) +
    'M' + line(x) + ' 35H' + line(target))
  now.setAttribute('d', 'M' + line(target - 15) + ' ' + line(rim) + 'H' + line(960 - target + 20))
  rest.setAttribute('d', 'M' + line(target - 15) + ' ' + line(lowest) + 'H' + line(960 - target + 20))
  cut.setAttribute('d', 'M' + line(target + 10) + ' ' + hit + 'H' + line(target + 17) +
    'V' + line(rim) + 'h-7')
  cut.style.display = spot.style.display = end === 1 ? '' : 'none'
  for (const [el, cx, cy] of [[spot, through, hit], [edge, x, y]]) {
    el.setAttribute('cx', line(cx))
    el.setAttribute('cy', line(cy))
  }
}
