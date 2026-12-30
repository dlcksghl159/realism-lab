// An orthographic cut through z=0, in the same world and at the same time.
// No textures from the perspective view enter the drawing.
import { tau, random, mix } from './space.mjs'
import { anchor } from './motion.mjs'
import { sectionScale, sampleStrip } from './strip.mjs'
export { sectionScale }

const ink = '#142e36',
  steel = '#426473',
  bronze = '#d1924d',
  honey = '#ffb550'
const paper = '#fff2cf',
  pale = '#f9e8b9',
  cherry = '#cd4328',
  tomato = '#f46939'
function pen(g) {
  function paint(fill, stroke, width) {
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = width
      g.stroke()
    }
  }
  function rect(x, y, w, h, fill, stroke, width) {
    g.beginPath()
    g.rect(x, y, w, h)
    paint(fill, stroke, width)
  }
  function line(p, stroke, width, fill) {
    g.beginPath()
    g.moveTo(...p[0])
    for (let i = 1; i < p.length; i++) g.lineTo(...p[i])
    if (fill) g.closePath()
    paint(fill, stroke, width)
  }
  function dot(x, y, r, fill, stroke, width) {
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    paint(fill, stroke, width)
  }
  function gradient(x, y, x1, y1, colors) {
    const v = g.createLinearGradient(x, y, x1, y1)
    colors.forEach((c, i) => v.addColorStop(i / (colors.length - 1), c))
    return v
  }
  return { line, rect, dot, gradient }
}

function buoy(g) {
  const { line, rect, dot, gradient } = pen(g)
  const bevel = (r, l, c, h) => gradient(-r, 0, r, 0, [l, c, c, h])
  const red = bevel(0.45, '#9f2c21', '#ef5630', '#ff9360')
  const cream = bevel(0.4, '#dbc894', '#fff4d3', '#fff7df')
  const dark = bevel(0.46, '#0a1a23', '#1d3440', '#48717b')
  const pair = [-1, 1]
  // Keel and ballast.
  line(
    [
      [-0.18, -0.085],
      [-0.13, -0.39],
      [-0.094, -0.532],
      [0.09, -0.532],
      [0.174, -0.09],
    ],
    ink,
    0.009,
    steel,
  )
  rect(-0.143, -0.46, 0.286, 0.104, ink)
  for (let i = 0; i < 2; i++) rect(-0.095, -0.33 + 0.052 * i, 0.19, 0.019, bronze)
  line(
    [
      [-0.454, 0.05],
      [-0.421, -0.122],
      [-0.316, -0.246],
      [-0.102, -0.335],
      [0.106, -0.335],
      [0.3, -0.239],
      [0.418, -0.116],
      [0.45, 0.07],
    ],
    ink,
    0.01,
    dark,
  )
  line(
    [
      [-0.449, 0.034],
      [-0.415, -0.12],
      [-0.341, -0.207],
    ],
    steel,
    0.009,
  )
  // Raised flotation ring with a pale stripe.
  line(
    [
      [-0.462, 0.046],
      [-0.448, 0.227],
      [-0.422, 0.279],
      [-0.389, 0.291],
      [0.389, 0.291],
      [0.424, 0.276],
      [0.458, 0.217],
      [0.469, 0.057],
    ],
    ink,
    0.01,
    red,
  )
  rect(-0.458, 0.186, 0.916, 0.04, cream)
  rect(-0.492, 0.048, 0.984, 0.06, dark, ink, 0.009)
  rect(-0.459, -0.035, 0.918, 0.083, cream, ink, 0.007)
  rect(-0.493, 0.088, 0.986, 0.009, steel)
  for (let j = -5; j <= 5; j++) {
    const x = 0.46 * Math.sin(j * 0.303)
    dot(x, 0.145, 0.009, ink)
    dot(x - 0.001, 0.147, 0.0045, honey)
  }
  for (let side of pair) {
    const x = side * 0.36
    dot(x, 0.333, 0.041, null, ink, 0.017)
    dot(x, 0.333, 0.041, null, bronze, 0.006)
    rect(x - 0.028, 0.291, 0.056, 0.026, bronze, ink, 0.007)
  }
  rect(-0.312, 0.292, 0.624, 0.025, ink)
  rect(-0.269, 0.315, 0.538, 0.012, bronze, ink, 0.004)
  line(
    [
      [-0.264, 0.328],
      [-0.202, 0.743],
      [-0.148, 0.793],
      [0.148, 0.793],
      [0.203, 0.743],
      [0.263, 0.328],
    ],
    ink,
    0.011,
    red,
  )
  rect(-0.205, 0.661, 0.41, 0.078, cream, ink, 0.004)
  for (const [y, r] of [
    [0.342, 0.266],
    [0.625, 0.226],
    [0.75, 0.211],
  ]) {
    rect(-r, y, r * 2, 0.014, cherry, ink, 0.004)
    rect(-r, y + 0.01, r * 2, 0.006, tomato)
  }
  g.save()
  g.scale(1, -1)
  // Draw letters at a normal font size to avoid subpixel font clamping.
  g.scale(0.001, 0.001)
  g.font = '900 174px Arial, sans-serif'
  g.textAlign = 'center'
  g.fillStyle = paper
  g.fillText('07', 0, -419)
  g.restore()
  for (let i = 0; i < 2; i++) rect(-0.14, 0.368 + 0.225 * i, 0.28, 0.007, pale)
  rect(-0.141, 0.788, 0.282, 0.114, dark, ink, 0.008)
  rect(-0.151, 0.796, 0.302, 0.012, bronze)
  // Handrail, studs and bars.
  for (const side of pair) {
    const p = [
      [0.336, 0.318],
      [0.337, 0.42],
      [0.256, 0.844],
      [0.233, 0.886],
      [0.186, 0.928],
    ].map(([x, y]) => [x * side, y])
    line(p, ink, 0.026)
    line(p, steel, 0.013)
    line(
      [
        [0.249 * side, 0.49],
        [0.316 * side, 0.49],
      ],
      ink,
      0.015,
    )
    line(
      [
        [0.285 * side, 0.749],
        [0.2 * side, 0.693],
      ],
      ink,
      0.014,
    )
    for (let i = 0; i < 2; i++)
      dot((0.321 - 0.048 * i) * side, 0.496 + i * 0.25, 0.017, bronze, ink, 0.006)
    rect(side * 0.337 - 0.019, 0.29, 0.038, 0.035, bronze, ink, 0.006)
  }
  line(
    [
      [-0.273, 0.839],
      [0.273, 0.839],
    ],
    ink,
    0.017,
  )
  line(
    [
      [-0.272, 0.844],
      [0.273, 0.844],
    ],
    bronze,
    0.006,
  )
  for (let j = 0; j < 20; j++) {
    const r = 0.165 - Math.abs(10 - j) * 0.002
    rect(-r, 0.901 + 0.009 * j, r * 2, 0.01, j % 4 === 0 ? bronze : ink)
  }
  rect(-0.207, 0.92, 0.414, 0.03, dark, ink, 0.009)
  rect(-0.153, 0.959, 0.306, 0.049, bronze, ink, 0.009)
  // The luminous cage, hood and halyard.
  rect(-0.106, 1.014, 0.212, 0.253, honey, ink, 0.01)
  for (let j = 0; j < 11; j++) rect(-0.126, 1.035 + 0.02 * j, 0.252, 0.011, '#fff6c1', '#bd642d', 0.002)
  for (const t of [-1, -0.56, 0.56, 1]) rect(t * 0.143 - 0.006, 1.0, 0.012, 0.28, ink)
  line(
    [
      [-0.167, 1.263],
      [-0.16, 1.291],
      [-0.047, 1.345],
      [0.047, 1.345],
      [0.16, 1.291],
      [0.167, 1.263],
    ],
    ink,
    0.008,
    dark,
  )
  rect(-0.16, 1.283, 0.32, 0.009, bronze)
  line(
    [
      [0, 1.325],
      [0, anchor[1]],
      [anchor[0], anchor[1]],
    ],
    ink,
    0.014,
  )
  dot(0, anchor[1], 0.019, bronze, ink, 0.006)
  dot(anchor[0], anchor[1], 0.012, ink)
}

function flag(g, project, path, px) {
  const { line } = pen(g)
  const edges = [[], []]
  const pts = path.map(project)
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)]
    const theta = Math.atan2(b[1] - a[1], b[0] - a[0])
    const r = px * mix(0.078, 0.041, i / (pts.length - 1))
    for (let side = 0; side <= 1; side++) {
      const k = side ? 1 : -1
      edges[side].push([pts[i][0] - Math.sin(theta) * r * k, pts[i][1] + Math.cos(theta) * r * k])
    }
  }
  const d = pts.length - 2
  const shape = [...edges[0], pts[d], ...edges[1].slice().reverse()]
  line(shape, ink, px * 0.006, tomato)
  for (let j = 1; j < 3; j++) line([edges[0][j], edges[1][j]], paper, 0.063 * px)
}

function sky(g, w, h, horizon, t, x) {
  const { line, dot, rect, gradient } = pen(g)
  rect(0, 0, w, h, gradient(0, 0, 0, horizon, ['#edd9ae', '#f8ebc9', '#fff2cc']))
  dot(w * 0.777, h * 0.23, h * 0.098, '#f6aa57')
  const rnd = random(173)
  for (let i = 0; i < 7; i++) {
    const u = w * (0.62 + rnd() * 0.26)
    rect(u, h * (0.181 + 0.021 * i), w * (0.06 + 0.11 * rnd()), 0.004 * h, '#fff4ceab')
  }
  for (let k = 0; k < 4; k++) {
    const c = ['#d8c3a0', '#c2b297', '#95a099', '#7b9290'][k]
    let y = 0
    const points = [[0, horizon]]
    for (let i = 0; i <= 128; i++) {
      const f = i / 128
      y = y * 0.618 + (rnd() - 0.5) * 0.052
      const rise = Math.sin((9 + k) * f - 0.26 * k + x * 0.12) + 0.33 * Math.sin(27 * f + k * 3.76)
      points.push([w * f, horizon - h * (0.246 - k * 0.038 + rise * 0.051 + y)])
    }
    points.push([w, horizon])
    line(points, null, 0, c)
  }
  for (let k = 0; k < 6; k++) {
    const a = w * (0.14 + k * 0.054 + 0.032 * Math.sin((t * tau) / 8 + k)) - 0.009 * w * x
    const b = h * (0.235 + 0.047 * Math.cos(k + 0.6) + 0.013 * Math.sin(k + (t * tau) / 4))
    const wing = h * (0.007 + 0.005 * Math.sin((10 * t * tau) / 8 + k))
    line(
      [
        [a - h * 0.025, b - wing],
        [a - h * 0.01, b - wing * 0.7],
        [a, b],
        [a + 0.012 * h, b - wing * 0.65],
        [a + h * 0.025, b - wing],
      ],
      '#4d655f',
      0.0023 * h,
    )
  }
}
export function drawSection(surface, scene) {
  const g = surface.getContext('2d'),
    w = surface.width,
    h = surface.height
  const { line, rect, dot, gradient } = pen(g)
  const { body, camera, t } = scene
  const scale = sectionScale(w, h)
  const { px, horizon, mid } = scale
  const project = (point) => [mid + px * (point[0] - camera), horizon - px * point[1], 0]
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  sky(g, w, h, horizon, t, camera)
  const edge = sampleStrip(scene, w, h).vertices.map(([x, y]) => [x, horizon - y * px])
  function shape() {
    g.beginPath()
    g.moveTo(0, h)
    for (const [x, y] of edge) g.lineTo(x, y)
    g.lineTo(w, h)
    g.closePath()
  }
  g.save()
  shape()
  g.clip()
  rect(0, 0, w, h, gradient(0, horizon - 0.24 * px, 0, h, ['#51b3aa', '#16808a', '#123948', '#0a2937']))
  for (let i = 0, j = 0; i < w + 24; i += 10) {
    while (j + 1 < edge.length && edge[j][0] < i) j++
    const [x, y] = edge[j]
    line(
      [
        [x, y],
        [mid + 1.37 * (x - mid) + 0.16 * h, h],
      ],
      i % 30 ? '#b6edd80a' : '#d9eec514',
      w * 0.018,
    )
  }
  const rnd = random(5201)
  for (let i = 0; i < 170; i++) {
    const x = rnd() * w
    const y = horizon - 0.22 * px + ((rnd() + t / 8) % 1) * px
    dot(
      x + px * 0.018 * Math.cos(rnd() * 8 + (t * tau) / 4),
      y,
      (rnd() * 0.003 + 0.001) * px,
      '#b9e6cf63',
    )
  }
  g.restore()
  // Engraved square divisions in 25 cm units.
  const pitch = px * 0.25
  const start = (mid - camera * px) % pitch
  for (let x = start; x < w; x += pitch)
    line(
      [
        [x, 0],
        [x, h],
      ],
      '#1b454223',
      1,
    )
  for (let y = horizon % pitch; y < h; y += pitch)
    line(
      [
        [0, y],
        [w, y],
      ],
      '#1b454223',
      1,
    )
  g.setLineDash([px * 0.026, px * 0.017])
  line(
    [
      [0, horizon],
      [w, horizon],
    ],
    '#fff1c090',
    (1.15 * h) / 480,
  )
  g.setLineDash([])
  for (let k = -2; k <= 2; k++) {
    const y = horizon + k * pitch
    line(
      [
        [w - h * 0.021, y],
        [w, y],
      ],
      paper,
      (1.63 * h) / 500,
    )
    for (let q = 1; q < 5; q++)
      line(
        [
          [w - h * 0.009, y + q * pitch * 0.2],
          [w, y + q * pitch * 0.2],
        ],
        '#fff1cf95',
        h / 530,
      )
  }
  const [u, v] = project(body.p)
  g.save()
  g.translate(u, v)
  g.scale(px, -px)
  g.transform(body.x[0], body.x[1], body.y[0], body.y[1], 0, 0)
  buoy(g)
  g.restore()
  flag(g, project, scene.ribbon, px)
  // Leave the keel visible and tint only the submerged portion.
  g.save()
  shape()
  g.clip()
  const low = gradient(0, horizon - 0.25 * px, 0, h, ['#71dfbd4d', '#0a6c8266', '#0238568c'])
  rect(0, 0, w, h, low)
  g.restore()
  line(edge, '#0c5d67', (3.6 * h) / 580)
  line(
    edge.map(([x, y]) => [x, y - h * 0.003]),
    '#e5f6d2',
    h * 0.0033,
  )
  for (let i = 0; i < 3; i++)
    line(
      edge.map(([x, y]) => [x, y + (i + 1) * 0.023 * px]),
      '#b8f8d43d',
      (1.25 * h) / 480,
    )
  return { w, h, project, px }
}
