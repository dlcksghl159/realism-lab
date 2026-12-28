import { aim, v2, probe } from './replay.js'
import { root, tip, blade } from './stroke.js'

const mint = '#76f6dc',
  sand = '#ffd18b',
  white = '#fffdf3',
  accent = '#ff8457',
  red = '#ff5472'
export function ink(canvas) {
  const c = canvas.getContext('2d')
  function line(a, b, col, w = 1, dash = []) {
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...b)
    stroke(col, w, dash)
  }
  function stroke(col, w, dash = []) {
    c.setLineDash(dash)
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
  }
  function ring(p, r, color, inner = false, w = 1, sy = 1) {
    c.beginPath()
    c.ellipse(p[0], p[1], Math.max(0.15, r), Math.max(0.15, r * sy), 0, 0, Math.PI * 2)
    if (inner) {
      c.fillStyle = color
      c.fill()
    } else stroke(color, w)
  }
  function label(txt, p, col, align = 'left', size = 11) {
    c.font = '650 ' + size + 'px Instrument, sans-serif'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.strokeStyle = '#041617'
    c.lineWidth = 3.5
    c.strokeText(txt, ...p)
    c.fillStyle = col
    c.fillText(txt, ...p)
  }
  return function draw(e, fr, view, fallback) {
    const { project: screen, width: w, height: h, phase, s, cos } = fr
    const dp = Math.min(2, devicePixelRatio || 1)
    if (canvas.width !== Math.round(w * dp) || canvas.height !== Math.round(h * dp)) {
      canvas.width = Math.max(1, Math.round(w * dp))
      canvas.height = Math.max(1, Math.round(h * dp))
    }
    c.setTransform(dp, 0, 0, dp, 0, 0)
    c.clearRect(0, 0, w, h)
    const info = probe(e, phase)
    const at = (t, len = tip, y = 0) => screen(v2(len, aim(t)), y)
    const small = w < 540
    const origin = at(phase, 0),
      goal = screen(e.goal)
    const edge0 = at(phase, root),
      edge1 = at(phase)
    const r = e.row.radius * s
    const raised = e.row.y > 0.18
    const high = screen(e.goal, e.row.y + 0.18 + e.row.radius)
    const bottom = screen(e.goal, e.row.y - 0.18)
    function arc(len, col, width, dash = [], from = 0, to = 1) {
      c.beginPath()
      c.ellipse(...origin, len * s, len * s * cos, 0, aim(from) - Math.PI / 2, aim(to) - Math.PI / 2)
      stroke(col, width, dash)
    }
    if (fallback) {
      c.fillStyle = '#0a2122'
      c.fillRect(0, 0, w, h)
      for (let n = 0; n < 7; n++) arc(root + n * 0.15, '#487375', 0.8)
      c.lineCap = 'round'
      line(at(phase, -0.22), edge0, '#b49658', 0.057 * s)
      line(edge0, edge1, '#dee7e0', 0.032 * s)
      ring(origin, 0.075 * s, '#b8964e', true, 2, cos)
      ring(origin, 0.061 * s, '#0a3332', true, 2, cos)
      line(high, bottom, accent, r * 2)
      ring(high, r, '#f25c3d', true)
      c.lineCap = 'butt'
    }
    if (!view.paths) return info
    // The floor carries decorative engraving. All measurements live at blade height.
    const pointSize = Math.max(2.4, Math.min(7, blade * s * 0.66))
    const materialWidth = 2 * blade * s
    const type = e.test
    const tested = type === 'pose' ? at(phase === 1 ? 1 : info.frame.from) : null
    const pad = info.pad
    arc(tip + blade, '#83ecd47a', 1.2)
    arc(root - blade, '#83ecd47a', 1)
    for (let tick of [0, 1])
      line(at(tick, root - blade), at(tick, tip + blade), '#80faec85', 1.1, [5, 4])
    for (const t of e.times) {
      const p = at(t, tip + 0.025),
        q = at(t, tip + 0.047)
      line(p, q, '#b88652dc', 1)
    }
    if (e.window && e.window[1] > e.window[0]) {
      arc(tip + 0.009, mint, 3, [], ...e.window)
      for (const t of e.window) line(at(t, tip), at(t, tip + 0.035), mint, 1.5)
    }
    const isChord = type !== 'turn' && type !== 'pose'
    if (isChord) {
      for (let j = type === 'tip' ? 6 : 0; j < 7; j++) {
        const len = root + 0.15 * j
        c.beginPath()
        e.times.forEach((t, k) => {
          if (k === 0) c.moveTo(...at(t, len))
          else c.lineTo(...at(t, len))
        })
        const near = Math.abs(e.row.d - len) < 0.16
        stroke(near ? '#ffcd809c' : '#e7bb705b', near ? 1.2 : 0.88, [4.5, 4])
        for (const t of e.times) {
          if (e.times.length <= 18 || near) ring(at(t, len), near ? 1.65 : 1.3, '#ffe4afd7', true)
        }
        const l = at(info.frame.from, len),
          q = at(info.frame.to, len)
        c.lineCap = 'round'
        line(l, q, pad ? '#ffc46616' : '#ffb75126', 2 * (blade + pad) * s)
        line(l, q, sand, near ? 1.6 : 1.2)
        c.lineCap = 'butt'
      }
    } else if (type === 'pose') {
      for (const t of e.times) line(at(t, root), at(t), '#fac78257', 1.1, [3, 3])
      c.lineCap = 'round'
      line(at(phase === 1 ? 1 : info.frame.from, root), tested, '#ffbf5669', materialWidth)
      line(at(phase === 1 ? 1 : info.frame.from, root), tested, sand, 1.8, [5, 3])
      c.lineCap = 'butt'
    } else {
      const n = Math.max(root, Math.min(tip, e.row.d))
      arc(n, '#ffca8270', 1.6, [3, 4])
    }
    c.lineCap = 'round'
    line(edge0, edge1, '#76f6dc2a', materialWidth)
    line(edge0, edge1, '#a2ffed', 1.35)
    c.lineCap = 'butt'
    for (const len of [root, tip]) ring(at(phase, len), materialWidth * 0.5, mint, false, 1.5, cos)
    if (view.tilt) {
      line(goal, high, '#fff9dc9c', 1, [2.5, 3])
      ring(high, r + 2, white, false, 1.2, cos)
      if (raised) {
        ring(bottom, r, accent, false, 1.5, cos)
        line(bottom, goal, white, 1, [3, 4])
      }
    }

    const touching = info.trueGap <= 1e-11
    const color = touching ? mint : accent
    ring(goal, r + 3, '#071414cc', false, 4, cos)
    ring(goal, r + 3, color, false, 1.8, cos)
    if (!view.tilt) {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2
        line(
          [goal[0] + (r + 6) * Math.cos(a), goal[1] + (r + 6) * Math.sin(a)],
          [goal[0] + (r + 10) * Math.cos(a), goal[1] + (r + 10) * Math.sin(a)],
          white,
          1.4,
        )
      }
    }
    if (isChord || type === 'turn') {
      for (const pt of info.samples) {
        const p = screen(pt)
        ring(p, (blade + pad) * s, sand, false, 1.4, cos)
        ring(p, pointSize, '#412a0b', true)
        ring(p, pointSize * 0.71, sand, true)
      }
    }
    if (tested) ring(tested, 3, sand, true)
    if (Math.abs(info.trueGap) <= 1e-11) {
      const {
        bladePoint: [x, y, z],
      } = e.model.at(phase)
      const p = screen([z, -x], y)
      const half = view.zoom ? 6 : 4
      for (const dir of [-1, 1]) {
        const a = [p[0] - half, p[1] - dir * half],
          b = [p[0] + half, p[1] + dir * half]
        line(a, b, '#0a1c1c', 3.5)
        line(a, b, mint, 1.75)
      }
    }
    // The annotation may move around the target, but never substitutes for its centre.
    if (!view.zoom && (w > 380 || !view.tilt)) {
      const pt = view.tilt ? high : goal
      const left = pt[0] > w * 0.73
      const offset = left ? -1 : 1
      const d1 = [pt[0] + offset * (r + 7), pt[1] - r * 0.62]
      const d2 = [d1[0] + offset * 16, d1[1] - 16]
      const d3 = [d2[0] + offset * 12, d2[1]]
      const x0 = Math.min(d1[0], d3[0] + offset * 58),
        x1 = Math.max(d1[0], d3[0] + offset * 58)
      const safe = d2[1] > 76 || (x0 > 140 && x1 < w - 175)
      if (safe && x0 > 4 && x1 < w - 4 && d2[1] > 15 && d2[1] < h - 20 && (d1[1] < h - 85 || x0 > 165)) {
        line(d1, d2, white, 1)
        line(d2, d3, white, 1)
        label('TARGET', [d3[0] + offset * 5, d3[1]], white, left ? 'right' : 'left', small ? 9 : 11)
      }
    }
    return info
  }
}
