/** Miniature illustrations for the field pack. Coordinates in a 32 unit square. */
const brass = ['#774525', '#f1c77a', '#9c6235', '#ffe492', '#814124']
const copper = ['#632f25', '#e67b39', '#ffb878', '#b04a2b', '#693427']
const steel = ['#547075', '#d9efe4', '#92b9b9', '#f8fbe1', '#6b8385']
const oak = ['#622e21', '#da783b', '#9e431c']
const paper = ['#ae7141', '#ffe9af', '#e0c790']
const glass = ['#154f50', '#77decb', '#3f9084', '#a1e3bb', '#205255']
const ink = '#2e1b13'
const red = '#c74228'
const even = Math.PI * 2

function paint(c, colour, u = 4, v = 28, y1 = 2, y2 = 11) {
  if (typeof colour === 'string') return colour
  const g = c.createLinearGradient(u, y1, v, y2)
  colour.forEach((s, i) => g.addColorStop(i / (colour.length - 1), s))
  return g
}
function tools(c) {
  const path = (d, f = null, b = ink, w = 0.8, grad) => {
    const p = new Path2D(d)
    if (f) {
      c.fillStyle = paint(c, f, ...(grad || []))
      c.fill(p)
    }
    if (b) {
      c.strokeStyle = paint(c, b)
      c.lineWidth = w
      c.stroke(p)
    }
  }
  const circle = (x, y, r, f, b = ink, w = 0.8) => {
    c.beginPath()
    c.arc(x, y, r, 0, even)
    if (f) {
      c.fillStyle = paint(c, f, x - r, x + r, y - r, y + r)
      c.fill()
    }
    if (b) {
      c.strokeStyle = paint(c, b, x - r, x + r, y - r, y + r)
      c.lineWidth = w
      c.stroke()
    }
  }
  const line = (d, color, w) => path(d, null, color, w)
  const ring = (x, y, r) => {
    circle(x, y, r, null, ink, 3)
    circle(x, y, r, null, brass, 1.6)
  }
  const rect = (x, y, w, h, r, f, b = ink, lw = 0.8) => {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = paint(c, f, x, x + w, 0, 0)
    c.fill()
    if (b) {
      c.lineWidth = lw
      c.strokeStyle = b
      c.stroke()
    }
  }
  const stroke = (d, f, w) => {
    line(d, ink, w + 1.8)
    line(d, f, w)
  }
  return { path, circle, line, ring, rect, stroke }
}
const plates = [
  (t, c) => {
    // Compass
    const { circle, line, path, ring } = t
    ring(16, 4.4, 3)
    circle(16, 18, 12.5, brass)
    circle(16, 18, 10.3, '#f4dc99')
    for (let i = 0; i < 16; i++) {
      let a = (even * i) / 16
      const r = i % 4 ? 8.6 : 7
      line(
        `M${16 + r * Math.cos(a)} ${18 + r * Math.sin(a)} L${16 + 9.5 * Math.cos(a)} ${18 + 9.5 * Math.sin(a)}`,
        ink,
        0.55,
      )
    }
    path('M16 8 19 18 13 18Z', red)
    path('M16 28 19 18 13 18Z', '#284148')
    circle(16, 18, 1.6, brass)
  },
  (t) => {
    // Hatchet
    const { rect, path, line } = t
    path('M10 3Q17 19 10 30L14 31Q22 17 15 3Z', oak)
    path('M6 4Q13 6 23 2L29 12Q20 17 13 11H6Z', steel)
    line('M23 3 28 12', '#fff9d5', 1.45)
    rect(10, 4, 4, 8, 1, brass)
    line('M12 26 16 27M13 23 17 24M14 20 18 21', ink, 0.82)
  },
  (t) => {
    // Blue ink
    const { path, line, rect } = t
    rect(12, 1, 8, 6, 1, oak)
    path('M10 6h12v3h-2v4q7 3 7 7v7q-11 5-22 0v-7q0-4 7-7V9h-2Z', glass)
    path('M6 18h20v8Q16 31 6 26Z', '#166489', null)
    line('M8 24V18Q10 16 13 15', '#d7fcf7', 1.8)
    rect(9.5, 6, 13, 3, 1, brass)
    rect(12, 17, 11, 8, 1, paper)
    path('M14 22l3-3 4 3-4 1Z', '#ab482d', null)
  },
  (t) => {
    // Nautical dividers
    const { path, ring, circle, line } = t
    ring(16, 6, 4)
    path('M13 8 5 30 14 17 16 10 19 17 28 30 19 8Z', brass)
    line('M8 16H24M9 15V17M23 15V17', brass, 1.55)
    circle(16, 9, 3, steel)
    circle(16, 9, 1, ink)
  },
  (t) => {
    // Spyglass
    const { rect, line } = t
    rect(-10, 13, 12, 6, 1, brass)
    rect(0, 11, 22, 10, 1, brass)
    rect(5, 10, 28, 12, 1, oak)
    for (const x of [5, 9, 25, 30]) rect(x, 9, 2.8, 14, 0.9, brass)
    rect(32, 7, 5, 18, 1, brass)
    rect(-12, 11, 4, 10, 1, brass)
    line('M13 13H24', '#ffbc79', 0.7)
  },
  (t) => {
    // Cord
    const { circle, line } = t
    for (let i = 3; i > 0; i--) circle(16, 16, 3.5 * i, null, ink, 5)
    for (let i = 3; i > 0; i--) circle(16, 16, 3.5 * i, null, paper, 3.3)
    line('M16 13Q9 24 18 24T30 29', ink, 4)
    line('M16 13Q9 24 18 24T30 29', paper, 2.3)
    line('M11 4 11 16 M8 5 8 15M21 19 23 27 M24 19 26 25', '#a0422c', 2)
  },
  (t) => {
    // Matches
    const { rect, line, circle, path } = t
    rect(7, 9, 19, 20, 2, paper)
    for (let x = 10; x < 25; x += 4) {
      line(`M${x} 7v13`, ink, 3.5)
      line(`M${x} 6v10`, '#edc573', 2)
      circle(x, 5, 1.9, red)
    }
    rect(6, 13, 21, 16, 1, copper)
    path('M16 15C21 22 23 24 17 27Q10 27 14 21Q16 22 16 15Z', '#ffebac')
  },
  (t) => {
    // Map
    const { path, line, circle } = t
    path('M2 6 10 3 19 6 29 2V25L19 29 10 26 2 29Z', paper)
    path('M10 3 19 6V29L10 26Z', '#bc8a53', null)
    line('M5 25Q17 11 21 17L27 11', '#4c8375', 2)
    circle(21, 11, 4, null, red, 1)
    line('M18 8 24 14 M24 8 18 14', red, 1.34)
  },
  (t) => {
    // Signal lantern
    const { path, rect, ring, line, circle } = t
    ring(16, 8, 6)
    rect(6, 8, 20, 20, 6, copper)
    circle(16, 18, 7, paper)
    path('M16 12Q24 23 16 24Q9 23 16 12Z', '#ffc137', red, 1.3)
    rect(7, 6, 18, 4, 2, brass)
    rect(5, 25, 22, 5, 1.6, brass)
    line('M9 10 22 25 M10 25 22 10', ink, 1)
  },
  (t) => {
    // Folding knife
    const { rect, path, circle } = t
    path('M12 18 14 1Q25 5 19 18Z', steel)
    rect(11, 15, 10, 16, 3, copper)
    rect(10, 14, 12, 4, 1, brass)
    circle(16, 26, 2, brass)
  },
  (t) => {
    // Lens
    const { circle, rect, line } = t
    rect(13, 18, 6, 13, 2, oak)
    rect(12, 19, 8, 4, 1, brass)
    circle(16, 11, 10, brass)
    circle(16, 11, 8, glass)
    line('M10 12Q11 5 16 5', '#e4ffff', 1.6)
  },
  (t) => {
    // Book
    const { rect, line, path } = t
    rect(4, 4, 23, 26, 2, oak)
    rect(5, 6, 21, 22, 1, paper)
    rect(3, 2, 23, 23, 1, red)
    rect(6, 5, 17, 17, 0.8, '#8e3026', '#f3c470', 0.9)
    path('M16 8 20 14 16 19 12 14Z', brass)
    line('M10 3V24', ink, 1.7)
  },
  (t) => {
    // Key
    const { ring, path, rect, circle } = t
    path('M14 10V31H24V28H20V26H24V22H18V10Z', brass)
    circle(16, 9, 7, brass)
    circle(16, 9, 3.5, '#313b38')
    rect(12, 15, 8, 3, 1, steel)
  },
  (t) => {
    // Fish
    const { path, circle, line } = t
    path('M16 2Q29 11 18 24L22 31 16 28 10 31 14 24Q3 10 16 2Z', steel)
    path('M16 2Q5 9 14 24L16 17Z', '#246552', null)
    line('M9 11Q15 16 23 11M12 16 17 22', '#436c52', 1.4)
    circle(15, 7, 1.8, ink)
  },
  (t) => {
    // Keyed watch
    const { circle, ring, line, rect } = t
    ring(16, 4.5, 3)
    circle(16, 18, 12, brass)
    circle(16, 18, 9.6, '#fff2c6')
    line('M11 13 16 18 16 9', ink, 1.7)
    circle(16, 18, 1.4, copper)
    rect(13, 5, 6, 2, 0.7, brass)
  },
  (t) => {
    // Locked
    const { circle, rect, ring, line } = t
    ring(16, 13, 7)
    rect(6, 12, 20, 16, 3, steel)
    circle(16, 18, 2.4, ink)
    line('M16 18v6', ink, 2.3)
  },
  (t) => {
    // Enamel mug
    const { circle, rect, line } = t
    circle(23, 16, 7, null, ink, 4)
    circle(23, 16, 7, null, steel, 2.4)
    rect(3, 6, 20, 21, 4, glass)
    rect(2, 6, 22, 3, 1, steel)
    line('M7 12V23', '#ddf9cc', 1)
  },
  (t) => {
    // Hand saw
    const { path, line } = t
    path('M-13 10H30L27 18-16 22Z', steel)
    for (let i = 0; i < 12; i++) line(`M${i * 3.5 - 15} ${22 - i * 0.32}l2.5 -2.2`, ink, 1.6)
    path('M25 8H41L43 22 37 24 34 16 25 19 20 13Z', oak)
    path('M32 11H38V16L32 14Z', '#383130')
  },
  (t) => {
    // Red flask
    const { path, circle, rect } = t
    rect(12, 1, 8, 8, 1, oak)
    circle(16, 18, 12, copper)
    rect(10, 6, 12, 4, 2, brass)
    path('M14 11H18V16H23V20H18V25H14V20H9V16H14Z', '#fff3c6')
  },
  (t) => {
    // Boots
    const { path, line } = t
    path('M3 3 19 5 17 16Q32 22 28 27H4Z', oak)
    line('M4 27H28', ink, 3)
    line('M15 8 19 9M14 11 19 12M13 14 18 15', brass, 1.5)
  },
  (t) => {
    // Wax seal
    const { path, circle } = t
    path('M9 13 7 30 14 26 18 31 22 12Z', red)
    circle(16, 12, 10, copper)
    circle(16, 12, 8, '#b33629', brass, 1)
    path('M16 5 18 10 23 11 19 14 20 18 16 16 12 18 13 13 10 11 14 10Z', brass, null)
  },
  (t) => {
    // Tent
    const { path, line } = t
    path('M16 4 31 27 2 27Z', paper)
    path('M16 4 20 27 31 27Z', '#ad7535')
    path('M16 12 20 27 11 27Z', ink)
    line('M13 3 17 8 20 2', oak, 1.4)
  },
]
export function kit(c, index, x, y) {
  c.save()
  c.translate(x, y)
  const angles = [
    0.71, 0.65, -0.32, -0.22, -0.36, -0.3, -0.51, 0.08, -0.15, 0.6, 0.72, -0.51, -0.68, 0.6, -0.22, 0,
    0.31, -0.24, 0.3, -0.44, -0.31, 0,
  ]
  c.rotate(angles[index])
  if (index === 4 || index === 17) c.scale(1.25, 1.25)
  c.translate(-16, -16)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.globalAlpha = index === 15 ? 0.43 : 1
  plates[index](tools(c), c)
  c.restore()
}
