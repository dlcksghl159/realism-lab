import { clamp, radius, tau, rate } from './model.mjs'

const TAU = tau
const schemes = [
  ['#062f37', '#0b5555', '#217965', '#3d9e8a', '#84c8a6', '#086752'],
  ['#4d1514', '#91291d', '#ac351c', '#db5c2e', '#f2a064', '#c1431b'],
]
const brass = ['#573618', '#9e6526', '#fbc96e', '#fff6ca', '#c79040', '#704216']
const steel = ['#343332', '#656762', '#fafced', '#b9b7a5', '#6f7474', '#282728']

function grad(ctx, from, to, colors, offsets) {
  const g = ctx.createLinearGradient(...from, ...to)
  colors.forEach((v, i) => g.addColorStop(offsets?.[i] ?? i / (colors.length - 1), v))
  return g
}
function path(ctx, pts, close = false) {
  ctx.beginPath()
  pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)))
  if (close) ctx.closePath()
}
function line(ctx, pts, stroke, width = 1, close = false) {
  if (!pts.length) return
  path(ctx, pts, close)
  ctx.strokeStyle = stroke
  ctx.lineWidth = width
  ctx.stroke()
}
function shape(ctx, pts, fill, stroke, width = 1) {
  path(ctx, pts, true)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}
function dot(ctx, [x, y], r, color, outline, width = 1) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fillStyle = color
  ctx.fill()
  if (outline) {
    ctx.lineWidth = width
    ctx.strokeStyle = outline
    ctx.stroke()
  }
}
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
const span = (count, fn) => Array.from({ length: count }, (_, i) => fn(i / count, i))
const plus = ([x, y], a, b) => [x + a, y + b]

const W = 0.776,
  H = 0.267
function contour(o, x, y, z = 0, r = 0.025) {
  const points = []
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2,
      sx = j === 1 || j === 2 ? -1 : 1,
      sy = j < 2 ? 1 : -1
    for (let i = 0; i <= 6; i++) {
      const phi = a + (i * Math.PI) / 12
      points.push(o.project(sx * (x - r) + r * Math.cos(phi), sy * (y - r) + r * Math.sin(phi), z))
    }
  }
  return points
}
function circle(o, x, y, r, z = 0) {
  return span(48, (t) => o.project(x + r * Math.cos(t * TAU), y + r * Math.sin(t * TAU), z))
}

// Every mark, from the ruled border to a screw head, sits on the same plane.
function engraving(ctx, o, accent) {
  const p = o.project
  const rule = (x, y, w, h, c, z = 0) => line(ctx, [p(x, y, z), p(x + w, y + h, z)], c, 0.92)
  const edge = contour(o, W, H),
    top = contour(o, W - 0.014, H - 0.014, 0, 0.018)
  const left = Math.min(...edge.map((q) => q[0])),
    right = Math.max(...edge.map((q) => q[0]))
  const gloss = (colors) => grad(ctx, [left, -100], [right, 80], colors)
  ctx.save()
  ctx.shadowColor = '#50371c50'
  ctx.shadowOffsetX = 7
  ctx.shadowOffsetY = 17
  ctx.shadowBlur = 21
  shape(
    ctx,
    contour(o, W, H, -0.038).map((q) => plus(q, 0, 7)),
    '#7b6349',
  )
  ctx.restore()
  for (let i = 22; i >= 0; i--) {
    const z = -i * 0.0018
    const pigment =
      i === 20 || i === 4
        ? brass
        : i > 18
          ? ['#322c23', '#342520']
          : i > 5
            ? ['#9e5b2e', '#39231c', '#734329', '#422e21']
            : ['#845631', '#d6a569', '#422c1f']
    shape(
      ctx,
      contour(o, W, H, z).map((q) => plus(q, 0, i * 0.27)),
      gloss(pigment),
    )
  }
  shape(ctx, edge, gloss(brass), '#653a18', 1.4)
  line(ctx, contour(o, W - 0.006, H - 0.006), '#5b361b', 1.25, true)
  shape(ctx, top, gloss(['#feeec4', '#fffae5', '#f7e4bf', '#fef5db', '#e9cd9e']), '#634a32', 1.7)
  ctx.save()
  path(ctx, top, true)
  ctx.clip()
  const rand = random(1791)
  for (let j = 0; j < 2300; j++) {
    const x = W * (rand() * 2 - 1),
      y = H * (rand() * 2 - 1)
    rule(x, y, 0.005 + rand() * 0.044, (rand() - 0.5) * 0.006, rand() < 0.7 ? '#7956370e' : '#fffefd69')
  }
  // Decorative interference lines on the paper, with a gap at the center.
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const pts = span(136, (t) => {
        const a = TAU * t
        const dr = 0.007 * Math.sin(19 * a + i * 0.27) + 0.003 * Math.cos(31 * a)
        return p(
          (0.457 - i * 0.004 + dr) * Math.cos(a),
          dir * (0.092 - i * 0.003 + dr * 0.45) * Math.sin(a),
        )
      })
      line(ctx, pts, dir === 1 ? '#a6733d45' : '#5c7f7440', 0.85, true)
    }
  }
  for (let i = -14; i <= 14; i++)
    rule(0.05 * i, -H, 0.0001, H * 2, i % 2 === 0 ? '#78664236' : '#85663817')
  for (let j = -4; j <= 4; j++) rule(-W, 0.05 * j, W * 2, 0, '#85663830')
  line(ctx, contour(o, W - 0.032, H - 0.032, 0, 0.013), '#746243', 1.25, true)
  line(ctx, contour(o, W - 0.044, H - 0.044, 0, 0.008), '#ac793c', 0.9, true)
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const x = sx * 0.711,
        y = sy * 0.199
      const d = p(x, y)
      shape(ctx, circle(o, x, y, 0.022), gloss(['#523828', '#cd9d50', '#876644']))
      shape(
        ctx,
        circle(o, x, y, 0.017, 0.001),
        grad(ctx, plus(d, -5, -5), plus(d, 6, 5), brass),
        '#604825',
      )
      rule(x - 0.01, y + 0.005, 0.02, -0.01, '#674323', 0.002)
      rule(x - 0.01, y + 0.007, 0.02, -0.01, '#fdedc5', 0.002)
    }
    for (let i = -32; i <= 32; i++)
      rule(i / 50, sx * 0.235, 0, -sx * (i % 5 === 0 ? 0.017 : 0.008), '#805e37')
  }
  for (let i = 0; i < 120; i++) {
    const t = (TAU * i) / 120,
      x = Math.cos(t),
      y = Math.sin(t)
    const w = i % 10 === 0 ? 0.02 : i % 5 === 0 ? 0.014 : 0.008
    line(
      ctx,
      [p(x * 0.631, y * 0.197), p(x * (0.631 + w), y * (0.197 + w))],
      '#886740',
      i % 5 === 0 ? 1.55 : 0.95,
    )
  }
  // Compass rose. Its engraved center is fixed at the center of the board.
  for (const r of [0.072, 0.08, 0.113]) line(ctx, circle(o, 0, 0, r), '#87603296', 0.97, true)
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16,
      r = i % 4 === 0 ? 0.142 : i % 2 === 0 ? 0.099 : 0.066
    const at = (angle, rad) => p(Math.cos(angle) * rad, Math.sin(angle) * rad)
    shape(ctx, [p(0, 0), at(a, r), at(a + 0.41, 0.032)], i % 2 === 0 ? '#244d49' : '#b5782e')
    shape(ctx, [p(0, 0), at(a, r), at(a - 0.41, 0.032)], i % 2 === 0 ? '#669684' : '#ddae65')
  }
  shape(ctx, circle(o, 0, 0, 0.022), gloss(brass), '#614528', 1.3)
  shape(ctx, circle(o, 0, 0, 0.012), accent)
  ctx.restore()
}

// Draw a tapered enamel stylus, with every cross section attached to
// the projected nib. The depth of the point sets the apparent barrel size.
export function angleAt(o, phi) {
  const q = o.board(phi)
  const depth = o.parallel ? 1 : 1 + o.h * radius[0] * Math.cos(q)
  const zoom = clamp(0.89 / depth, 0.7, 1.16)
  const a = -1.04 - 0.48 * Math.cos(q)
  const end = plus(o.point(phi), 205 * zoom * Math.cos(a), 205 * zoom * Math.sin(a))
  return { zoom, a, end }
}
export function fit(o, w, h) {
  const points = contour(o, W, H, 0).concat(contour(o, W, H, -0.038))
  let x0 = Math.min(...points.map((p) => p[0])) - 28,
    x1 = Math.max(...points.map((p) => p[0])) + 28
  let y0 = Math.min(...points.map((p) => p[1])) - 16,
    y1 = Math.max(...points.map((p) => p[1])) + 38
  for (let i = 0; i < 192; i++) {
    const [x, y] = angleAt(o, (tau * i) / 192).end
    x0 = Math.min(x0, x - 23)
    x1 = Math.max(x1, x + 23)
    y0 = Math.min(y0, y - 22)
  }
  const zoom = Math.min(w / (x1 - x0), h / (y1 - y0))
  return { zoom, tx: w / 2 - ((x1 + x0) * zoom) / 2, ty: h / 2 - ((y0 + y1) * zoom) / 2 }
}
function stylus(ctx, o, phi, index) {
  const { zoom, a } = angleAt(o, phi)
  const colors = schemes[index]
  const tip = o.point(phi)
  function draw() {
    const section = (l, r, ra, rb, col, edge = true) => {
      const off = col.length === 6 ? [0, 0.16, 0.38, 0.48, 0.75, 1] : undefined
      const fill = grad(ctx, [l, -ra], [l, ra], col, off)
      shape(
        ctx,
        [
          [l, -ra],
          [l, ra],
          [r, rb],
          [r, -rb],
        ],
        fill,
        edge ? '#403a2d99' : undefined,
        0.65,
      )
    }
    section(0.1, 13, 0.65, 2, steel)
    section(10, 20, 2.3, 4.5, brass)
    section(19, 48, 4, 11, steel)
    section(40, 51, 10, 12, brass)
    section(48, 89, 12, 12.5, [colors[1], colors[3], colors[4], colors[3], colors[2], colors[0]])
    for (let i = 52; i < 88; i += 4)
      line(
        ctx,
        [
          [i, -11],
          [i, 11],
        ],
        '#1823215e',
        1.7,
      )
    section(88, 94, 12.7, 13, brass)
    section(94, 190, 13, 11.2, [colors[0], colors[2], colors[3], colors[4], colors[1], colors[0]])
    line(
      ctx,
      [
        [97, 4.8],
        [185, 4.1],
      ],
      '#f2e4ab65',
      0.9,
    )
    for (let i = 0; i < 3; i++)
      line(
        ctx,
        [
          [100 + 5 * i, -6],
          [100 + 5 * i - 0.8, 2],
        ],
        '#ffda89',
        1.6,
      )
    section(183, 187, 12, 12, brass)
    section(187, 194, 12, 11, steel)
    section(194, 202, 11, 8, brass)
    section(202, 205, 8, 6.3, [colors[2], colors[3], colors[0]])
    shape(
      ctx,
      [
        [133, -8],
        [164, -9],
        [191, -7],
        [191, -2],
        [184, -2],
        [163, -5.4],
        [134, -4],
      ],
      grad(ctx, [133, -8], [133, -3], brass),
      '#815724',
      0.9,
    )
    dot(ctx, [135, -6], 3.8, '#754920')
    dot(ctx, [135, -6], 2.6, '#ffe5a1')
    line(
      ctx,
      [
        [13, 0],
        [27, 0],
      ],
      '#524628',
      0.9,
    )
  }
  ctx.save()
  path(ctx, contour(o, W, H), true)
  ctx.clip()
  ctx.translate(...tip)
  ctx.scale(zoom, zoom)
  ctx.save()
  ctx.rotate(a + 0.43)
  ctx.scale(0.88, 0.9)
  ctx.fillStyle = '#523b2326'
  ctx.shadowColor = '#36281159'
  ctx.shadowBlur = 10
  shape(
    ctx,
    [
      [0, 0],
      [52, 10],
      [200, 11],
      [213, 0],
      [200, -11],
      [45, -10],
    ],
    '#3e301d30',
  )
  ctx.restore()
  ctx.restore()
  ctx.save()
  ctx.translate(...tip)
  ctx.scale(zoom, zoom)
  ctx.rotate(a)
  draw()
  ctx.restore()
}

function reference(ctx, o, stroke, theme) {
  ctx.beginPath()
  ctx.ellipse(-o.a * o.r, 0, o.a, o.b, 0, 0, TAU)
  ctx.strokeStyle = '#816237'
  ctx.lineWidth = 1.7
  ctx.stroke()
  for (const t of stroke.samples.slice(0, -1)) dot(ctx, o.point(t), 3.9, '#fff6d9', theme[1], 1.5)
  const target = o.point(o.image(Math.PI / 2))
  dot(ctx, target, 15, '#ffedc0', '#614322', 1.7)
  dot(ctx, target, 11, '#f5b23f', '#fffcea', 2.5)
  line(ctx, [plus(target, 0, -22), plus(target, 0, 22)], '#5c3711', 1.4)
  line(ctx, [plus(target, -22, 0), plus(target, 22, 0)], '#5c3711', 1.4)
}

function track(ctx, o, index, stroke, t, smooth) {
  const theme = schemes[index]
  const count = t * rate
  const frame = Math.floor(count)
  const tip = o.phase(t, index)
  const ink = stroke.ink.slice(0, stroke.tips[frame] + 1)
  const last = ink.at(-1)
  if (tip > last + 1e-10) ink.push(...(smooth ? o.split(last, tip).cuts.slice(1) : [tip]))
  const pts = ink.map(o.point)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  line(ctx, pts, '#fffcdfbc', 7.6)
  line(ctx, pts, theme[5], 5.5)
  line(ctx, pts, theme[3] + '7a', 1.6)
  for (const phi of stroke.samples.slice(0, frame + 1)) {
    const p = o.point(phi)
    dot(ctx, p, 4.7, theme[1])
    dot(ctx, p, 2, '#fffddd')
  }
  const cross = o.point(o.image(Math.PI / 2))
  if (t >= o.cue[index] - 1e-9) {
    dot(ctx, cross, 14, '#ffdf82', '#855926', 2.2)
    dot(ctx, cross, 9.7, theme[5], '#fffbe4', 1.4)
    line(ctx, [plus(cross, -5, 0), plus(cross, -1, 4), plus(cross, 6, -5)], '#fffded', 3.1)
  }
  dot(ctx, o.point(tip), 7, theme[5], '#fffbe4', 2)
  stylus(ctx, o, tip, index)
}

export function painter(canvas, index) {
  const ctx = canvas.getContext('2d')
  const back = document.createElement('canvas')
  const bp = back.getContext('2d')
  let previous = {}
  return (o, stroke, t, smooth) => {
    const dpr = clamp(window.devicePixelRatio || 1, 1.5, 3)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (!canvas.clientWidth || !canvas.clientHeight) return
    if (previous.stroke !== stroke || previous.w !== w || previous.h !== h) {
      const { zoom, tx, ty } = fit(o, w, h)
      previous = { w, h, stroke, zoom, tx, ty }
      canvas.width = back.width = w
      canvas.height = back.height = h
      bp.setTransform(zoom, 0, 0, zoom, tx, ty)
      engraving(bp, o, schemes[index][1])
      reference(bp, o, stroke, schemes[index])
    }
    const { zoom, tx, ty } = previous
    ctx.resetTransform()
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(back, 0, 0)
    ctx.setTransform(zoom, 0, 0, zoom, tx, ty)
    track(ctx, o, index, stroke, t, smooth)
  }
}
