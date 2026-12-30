import { tau, xyz, clamp } from './space.mjs'
import { sites, links } from './motion.mjs'

const amber = '#ffb04c',
  mint = '#87f7e2',
  paper = '#fff9de',
  ink = '#092027'
const surround = '#082027d6'
const size = 9.5
export function drawGuide(surface, scene, cam, guide, exportWidth) {
  const g = surface.getContext('2d')
  const ratio = surface.width / (exportWidth || surface.clientWidth)
  const { body, trial, marker, driven } = scene
  const w = surface.width / ratio,
    h = surface.height / ratio
  const xy = (point) => {
    const pos = cam.project(point)
    return [(pos[0] * w) / cam.w, (pos[1] * h) / cam.h]
  }
  const local = (p) => xy(xyz(body, p))
  const hot = sites.map(local)
  g.setTransform(ratio, 0, 0, ratio, 0, 0)
  if (!exportWidth) g.clearRect(0, 0, w, h)
  if (!guide && trial !== 'marker') return []
  g.lineJoin = 'round'
  g.lineCap = 'round'
  function stroke(color, width) {
    g.strokeStyle = surround
    g.lineWidth = width + 2.75
    g.stroke()
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  function line(points, color, width = 1.75, dashes = []) {
    g.setLineDash(dashes)
    g.beginPath()
    points.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)))
    stroke(color, width)
    g.setLineDash([])
  }
  function dot([x, y], color, r = 4, style = 0) {
    g.beginPath()
    if (style) g.arc(x, y, r, 0, tau)
    else g.rect(x - r, y - r, r * 2, r * 2)
    stroke(color, 1.7)
    g.fillStyle = ink
    g.fill()
  }
  function tag([x, y], txt, color, direction = 0) {
    const r = 11
    x = clamp(x + direction * 19, 14, w - 14)
    y = clamp(y, 14, h - 14)
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.fillStyle = ink
    g.fill()
    stroke(color, 1.4)
    g.font = 'bold 12px Arial, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = color
    g.fillText(txt, x, y + 0.8)
  }
  function paired(a, b) {
    dot(a, amber)
    dot(b, mint, 4, 1)
    const arr = [a, b]
    if (Math.abs(a[0] - b[0]) < 50 && Math.abs(a[1] - b[1]) < 29) {
      if (a[0] < 36 || b[0] < 36) arr[0] = [a[0], a[1] + 28]
      if (a[0] > w - 36 || b[0] > w - 36) arr[1] = [b[0], b[1] - 28]
    }
    const side = a[0] <= b[0] ? -1 : 1
    tag(arr[0], 'A', amber, side)
    tag(arr[1], 'B', mint, -side)
  }
  function target([x, y]) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5
      const p = (f) => [x + f * Math.cos(a), y + f * Math.sin(a)]
      line([p(2), p(7)], paper, 1.4)
    }
  }
  if (trial === 'water') {
    const a = xy(scene.other.p),
      b = xy(scene.pose.p)
    const dx = clamp(0.19 * w, 55, 161)
    // Height scale follows the projection of the central probe only.
    line([a, b], paper, 1.8)
    line([[a[0] - dx, a[1]], a], amber, 2, [4, 4])
    line([b, [b[0] + dx, b[1]]], mint, 2)
    tag([a[0] - dx, a[1]], 'A', amber)
    tag([b[0] + dx, b[1]], 'B', mint)
    dot(a, amber)
    dot(b, mint, 4, 1)
  }
  if (trial === 'cloth') {
    const { base, current, fine } = scene.ribbons
    line(base.map(xy), amber, 2, [5, 4])
    line(current.map(xy), mint, 1.9)
    paired(xy(base[links]), xy(current[links]))
    target(xy(fine[links]))
  }
  if (trial === 'camera') {
    const tick = (x) => xy([x, 0.515, 0])
    const a = tick(driven.a),
      b = tick(driven.b),
      r = tick(driven.ref)
    const pivot = tick(driven.x)
    line([r, pivot], paper, 1.5, [3, 6])
    line([a, b], amber, 2)
    paired(a, b)
    target(r)
    dot(pivot, paper, 5, 1)
  }
  if (trial === 'marker') {
    const loc = local(marker.p),
      tip = hot[marker.id]
    if (guide) {
      line([local(marker.start), tip], paper, 1.5, [4, 6])
      line([loc, local(marker.foot)], scene.fixed ? mint : amber, 2)
      paired(local(scene.m1.p), local(scene.m2.p))
    }
    hot.forEach((p, i) => {
      const selected = i === marker.id
      tag(p, i + 1, selected ? paper : '#d9efed')
      if (selected) {
        g.beginPath()
        g.arc(p[0], p[1], 16, 0, tau)
        stroke(paper, 2)
      }
    })
    const [x, y] = loc
    const s = 21,
      color = scene.fixed ? mint : amber
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        line(
          [
            [x + sx * (s - size), y + sy * s],
            [x + sx * s, y + sy * s],
            [x + sx * s, y + sy * (s - size)],
          ],
          color,
          2.3,
        )
      }
    return hot
  }
  return []
}

export function chart(deck) {
  const ceiling = Math.max(...deck.maxima, 0.0005) * 1.06
  const x = (t) => (360 * t) / 8
  const y = (e) => 57 - (e * 53) / ceiling
  const path = (j) =>
    deck.plot.map(([t, e], i) => (i ? 'L' : 'M') + x(t).toFixed(3) + ' ' + y(e[j]).toFixed(3)).join(' ')
  return { a: path(0), b: path(1), cx: x(deck.at), cy: y(deck.maxima[0]) }
}
