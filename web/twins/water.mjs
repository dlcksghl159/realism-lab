// A panorama in overlapping colours, drawn with seeded layers of wash and dry ink.
// Coordinates here are plate coordinates. Only the tracking lamp is a metric target.
const TAU = 2 * Math.PI
export const W = 1600,
  H = 670,
  sea = 410
const start = -1420,
  finish = 1640
function stream(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return a + (seed / 4294967296) * (b - a)
  }
}
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))
function brush(c) {
  const rect = (color, x, y, w, h) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const disc = (color, x, y, r, v = r) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, r, v, 0, 0, TAU)
    c.fill()
  }
  function grad(x, y, X, Y, stops) {
    const g = c.createLinearGradient(x, y, X, Y)
    for (const [at, color] of stops) g.addColorStop(at, color)
    return g
  }
  function halo(color, x, y, r) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(g, x - r, y - r, 2 * r, 2 * r)
  }
  function trace(pts) {
    c.beginPath()
    let i = 0
    for (const [x, y] of pts)
      if (i++) c.lineTo(x, y)
      else c.moveTo(x, y)
  }
  function shape(fill, points) {
    c.fillStyle = fill
    trace(points)
    c.closePath()
    c.fill()
  }
  function stroke(color, wide, ...points) {
    c.lineWidth = wide
    c.strokeStyle = color
    trace(points)
    c.stroke()
  }
  function scale(x, y, s, draw) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    draw()
    c.restore()
  }
  return { rect, disc, grad, halo, shape, stroke, scale }
}

let plate
function paint() {
  const r = stream(385699)
  const img = document.createElement('canvas')
  img.width = (finish - start) * 1.5
  img.height = H * 1.5
  const c = img.getContext('2d')
  c.scale(1.5, 1.5)
  c.translate(-start, 0)
  const { rect, disc, grad, halo, shape, stroke, scale } = brush(c)
  const low = '#162539',
    ink = '#0b1d30',
    pale = '#ffe4a7',
    orange = '#ff965a'
  const sun = 982,
    sy = 310
  const wave = (color, x, y, len, t = 1) => {
    shape(color, [
      [x, y],
      [x + len * 0.2, y - t * 0.8],
      [x + len * 0.43, y - t * 0.22],
      [x + len * 0.81, y - t * 0.55],
      [x + len, y + 0.05 * t],
      [x + 0.41 * len, y + t * 0.2],
    ])
  }
  const irregular = (x, y, w, h, f, n = 8) => {
    const a = [],
      b = []
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        v = t * (1 - t) * 4
      const line = y + Math.sin(t * 5) * v * h * 0.07 - w * t * 0.035
      a.push([x + t * w, line - v * h * r(0.2, 0.7)])
      b.unshift([x + t * w, line + v * h * r(0.15, 0.53)])
    }
    shape(f, [...a, ...b])
  }
  const backdrop = grad(0, 0, 0, sea, [
    [0, '#19385b'],
    [0.32, '#495c80'],
    [0.54, '#a07d91'],
    [0.74, '#ec9974'],
    [0.94, '#ffc270'],
    [1, '#fa9577'],
  ])
  rect(backdrop, start, 0, finish - start, sea + 1)
  halo('#ffbf7048', sun, sy, 641)
  halo('#ffaf5d9c', sun, sy, 341)
  // A high bank over the shadowed end of the reach.
  for (let i = 0; i < 130; i++) {
    let x = r(start - 450, finish),
      y = r(48, 330),
      w = r(38, 355)
    irregular(x, y, w, r(2, 18), y < 175 ? '#29385627' : '#9b5c6c26')
  }
  for (let [ox, oy, w, h, col] of [
    [-1160, 154, 628, 42, '#232f5260'],
    [-940, 214, 451, 25, '#5a48676a'],
    [-605, 282, 435, 18, '#a2636ca0'],
    [-175, 254, 818, 43, '#5240616a'],
    [180, 198, 550, 30, '#55476560'],
    [605, 238, 275, 10, '#9252616b'],
    [1130, 166, 753, 62, '#3a3856b0'],
    [1220, 256, 487, 24, '#6b4363a0'],
  ]) {
    for (let k = 0; k < 18; k++) {
      const width = w * r(0.2, 0.8)
      const x = ox + r() * (w - width),
        y = oy + r(-0.6, 0.57) * h - (x - ox) * 0.036
      const wide = h * r(0.19, 0.8)
      irregular(x, y, width, wide, col)
      if (k % 3 === 0) irregular(x, y + 0.35 * wide, width, 2, '#f9b48e55')
    }
  }
  // Fine high streaks switch from coral to gold near the sun.
  for (let i = 0; i < 384; i++) {
    let x = r(start - 150, finish),
      y = r(116, 386)
    irregular(x, y, r(12, 254), r(1, 4), y > 255 ? '#ffca7a6b' : '#feb79840')
  }
  for (let i = 0; i < 235; i++) {
    let x = r(start, finish),
      y = r(0, 214),
      rad = r(0.31, 1.22)
    disc(y < 130 ? '#fff7d5a0' : '#ffdfb24f', x, y, rad)
  }
  halo('#ffcb65bb', sun, sy, 140)
  halo('#ffd580f0', sun, sy, 70)
  disc('#fff0b2', sun, sy, 40)
  disc('#fff5ca', sun, sy, 39)
  for (let i = 0; i < 32; i++)
    irregular(sun + r(-182, 4), sy + r(-22, 74), r(66, 229), r(1, 4), '#f9b27356')
  // Long mountains. Hand-placed shoulders and a different fine ridge on each pass.
  function land(nodes, bottom, color, detail = 1, teeth = 0) {
    const pts = []
    for (let i = 1; i < nodes.length; i++) {
      const [a, b] = nodes[i - 1],
        [x, y] = nodes[i]
      for (let t = a; t < x; t += r(1.4, 4)) {
        let v = b + ((y - b) * (t - a)) / (x - a)
        v +=
          detail * (Math.sin(t * 0.06) * 2 + Math.sin(t * 0.133) * 2 + Math.sin(t * 0.311) + r(-1.1, 1))
        pts.push([t, v - r() * teeth])
      }
    }
    pts.push(nodes.at(-1), [nodes.at(-1)[0], bottom], [nodes[0][0], bottom])
    shape(color, pts)
  }
  land(
    [
      [start, 282],
      [-1300, 306],
      [-915, 370],
      [-791, 337],
      [-728, 303],
      [-644, 336],
      [-474, 284],
      [-404, 270],
      [-294, 312],
      [-125, 330],
      [0, 281],
      [232, 321],
      [313, 338],
      [388, 321],
      [472, 361],
      [655, 337],
      [716, 311],
      [773, 318],
      [848, 356],
      [891, 345],
      [948, 365],
      [1039, 341],
      [1167, 320],
      [1311, 301],
      [finish, 236],
    ],
    sea + 1,
    '#b96961',
    1.23,
  )
  halo('#ffb76a8a', sun, 367, 340)
  land(
    [
      [start, 369],
      [-1160, 362],
      [-1010, 386],
      [-802, 372],
      [-686, 344],
      [-622, 356],
      [-504, 383],
      [-429, 372],
      [-218, 313],
      [71, 329],
      [240, 292],
      [356, 331],
      [462, 365],
      [549, 341],
      [578, 343],
      [698, 384],
      [748, 384],
      [818, 367],
      [923, 386],
      [1000, 381],
      [1090, 350],
      [1346, 346],
      [finish, 303],
    ],
    sea + 1,
    '#85536a',
    0.99,
    2,
  )
  land(
    [
      [start, 302],
      [-1205, 350],
      [-1014, 389],
      [-949, 410],
      [-797, 384],
      [-627, 403],
      [-407, 394],
      [-260, 376],
      [-98, 341],
      [0, 297],
      [96, 267],
      [191, 314],
      [317, 366],
      [498, 386],
      [575, 380],
      [706, 414],
      [933, 390],
      [1043, 382],
      [1230, 324],
      [finish, 281],
    ],
    sea + 1,
    '#4b3c59',
    0.7,
    4,
  )
  land(
    [
      [start, 317],
      [-1257, 337],
      [-1040, 415],
    ],
    sea + 1,
    '#222b47',
    1,
    5,
  )
  land(
    [
      [-442, 416],
      [-230, 373],
      [-160, 348],
      [20, 297],
      [134, 308],
      [208, 356],
      [340, 392],
      [494, 410],
    ],
    sea + 1,
    '#282c4a',
    1.3,
    7,
  )
  for (let i = 0; i < 106; i++) {
    let x = r(...(i % 2 ? [325, 510] : [1051, 1340])),
      y = r(396, 409)
    rect(i % 2 ? '#ffb864' : '#ffd390', x, y, r(0.8, 3), r(0.8, 2.4))
  }
  // Sea and the sun's broken path.
  rect(
    grad(0, sea, 0, H, [
      [0, '#b46862'],
      [0.047, '#805169'],
      [0.21, '#574363'],
      [0.46, '#2b3554'],
      [0.84, '#182941'],
      [1, '#0a2035'],
    ]),
    start,
    sea,
    finish - start,
    H - sea,
  )
  for (let i = 0; i < 11000; i++) {
    const f = r() ** 1.8,
      x = r(start - 86, finish),
      y = sea + f * (H - sea)
    wave(
      i % 3 ? (f < 0.18 ? '#4024424a' : '#08152e5d') : f < 0.45 ? '#ffb09748' : '#6c658b52',
      x,
      y,
      r(4, 50) * (1 + f * 2.7),
      r(0.5, 2) * (1 + f),
    )
  }
  for (let i = 0; i < 1755; i++) {
    const f = r() ** 2,
      y = sea + f * (H - sea),
      d = 52 + f * 147
    const delta = r() + r() + r() - 1.5
    const x = sun + delta * d,
      len = r(2, 26) * (f + 0.97)
    c.globalAlpha = (1 - 0.86 * f) * clamp(1.5 - Math.abs(delta))
    wave(
      Math.abs(delta) < 0.35 ? (r() > 0.33 ? '#ffbc66' : '#ffe69e') : '#e37865',
      x - len / 2,
      y,
      len,
      r(0.61, 2.7) * (1 + f),
    )
  }
  c.globalAlpha = 1
  for (let i = 0; i < 550; i++) {
    let x = r(start - 90, finish),
      y = r(sea + 12, H)
    wave(r() > 0.65 ? '#e288725c' : '#17294583', x, y, r(24, 146), r(0.6, 2.2))
  }

  function fir(x, y, h, f) {
    const w = h * r(0.09, 0.23)
    rect(f, x - 0.9, y - h, 1.9, h)
    for (let i = 2; i <= 10; i++) {
      const b = i * 0.089
      shape(f, [
        [x, y - h + (0.54 * b - 0.1) * h],
        [x - w * b * r(0.76, 1.32), y - h + b * h],
        [x, y - h + b * h * 0.94],
        [x + w * b * r(0.8, 1.24), y - h + (b + 0.044) * h],
      ])
    }
  }
  function house(x, y, z) {
    scale(x, y, z, () => {
      rect('#723d45', -24, -21, 49, 22)
      shape('#af5c41', [
        [-24, -21],
        [-14, -33],
        [-4, -21],
        [-4, 1],
        [-24, 1],
      ])
      shape('#162337', [
        [-28, -19],
        [-15, -36],
        [15, -36],
        [31, -19],
        [-3, -19],
        [-14, -31],
        [-24, -19],
      ])
      stroke('#ec9755', 1.5, [-28, -19], [-15, -36], [14, -36])
      rect('#182232', 14, -44, 5, 16)
      for (let i = 0; i < 4; i++) {
        const px = i === 0 ? -17 : -4 + i * 7
        rect('#362336', px - 1, -15, 6, 11)
        rect('#ffc564', px, -14, 4, 7)
        rect('#88503f', px, -11, 4, 1)
      }
      rect('#352338', -11, -13, 6, 14)
      halo('#ff86313b', 0, -8, 35)
    })
  }
  function cliff(foot, top, far = false) {
    const color = far ? '#25304a' : '#101d32'
    const light = far ? '#61405b' : '#382b41'
    land(top, foot, color, 0.8, 6)
    for (let i = 1; i < top.length; i++) {
      const [a, b] = top[i - 1],
        [x, y] = top[i]
      for (let t = a; t < x; t += r(7, 17)) {
        const z = b + (y - b) * ((t - a) / (x - a)),
          d = (foot - z) * r(0.3, 0.98)
        if (r() > 0.43)
          shape(light, [
            [t - 4, z + 3],
            [t + r(1, 17), z + r(0, 9)],
            [t - 3, z + d * 0.42],
            [t - 10, z + d],
            [t - 9, z + d * 0.41],
          ])
        if (r() > 0.44)
          shape('#090f27b0', [
            [t, z + 4],
            [t + 8, z + 10],
            [t - 4, z + d * 0.91],
            [t + 8, z + d],
            [t - 15, z + d],
          ])
        if (!far && r() > 0.6)
          stroke('#996356', 1, [t - 1, z + 3], [t - 6, z + 0.13 * d], [t - 11, z + 0.18 * d])
      }
    }
    for (let i = 0; i < 820; i++) {
      let x = r(top[0][0], top.at(-1)[0]),
        f = r() ** 2
      wave(
        i % 7 === 0 ? '#c87d6458' : far ? '#3728478f' : '#0d182eaa',
        x - r(0, 34),
        foot + f * 97,
        r(5, 70),
        r(1, 5),
      )
    }
  }
  cliff(
    437,
    [
      [-865, 436],
      [-806, 417],
      [-778, 386],
      [-711, 367],
      [-617, 379],
      [-594, 395],
      [-470, 435],
    ],
    true,
  )
  for (let i = 0; i < 73; i++) fir(r(-766, -603), r(357, 383), r(14, 40), '#25304a')
  cliff(433, [
    [1178, 433],
    [1215, 416],
    [1241, 399],
    [1260, 376],
    [1290, 353],
    [1330, 348],
    [1379, 323],
    [1482, 309],
    [1564, 336],
    [finish, 321],
  ])
  for (let i = 0; i < 94; i++) {
    const x = r(1362, finish)
    fir(x, 336 + Math.cos(x * 0.025) * 13, r(6, 96) + Math.pow((x - 1362) / 255, 2) * 81, '#101d32')
  }
  house(1381, 331, 0.95)
  house(1442, 335, 1.35)
  // A keeper's tower. A sliver of the last light, painted iron and cut stone.
  scale(1314, 347, 1, () => {
    const edge = '#162037',
      black = '#0d1729'
    shape('#743d3d', [
      [-39, 7],
      [-21, -139],
      [21, -139],
      [38, 7],
    ])
    shape('#f2ae6e', [
      [-36, 7],
      [-21, -139],
      [5, -139],
      [12, 7],
    ])
    shape('#bf694d', [
      [-16, 7],
      [-10, -139],
      [5, -139],
      [12, 7],
    ])
    for (const [y, w] of [
      [-103, 25],
      [-42, 32],
    ]) {
      shape('#70263b', [
        [-w, y],
        [w, y],
        [w + 3, y + 27],
        [-w - 3, y + 27],
      ])
      shape('#d14b30', [
        [-w, y],
        [-7, y],
        [-8, y + 27],
        [-w - 3, y + 27],
      ])
      rect(edge, -6, y, 14, 13)
      rect(pale, -4, y + 1, 5, 10)
    }
    shape('#1b1b31a8', [
      [9, -139],
      [21, -139],
      [38, 7],
      [7, 7],
    ])
    stroke('#ffcf76', 2.5, [-38, -3], [-21, -138])
    rect(black, -14, -18, 14, 23)
    rect(edge, -27, -154, 54, 18)
    rect('#ba6d51', -27, -154, 15, 17)
    for (let i = -3; i <= 3; i++) stroke(edge, 1.7, [i * 11, -162], [i * 11, -142])
    rect(black, -34, -161, 68, 2)
    rect(black, -35, -145, 70, 6)
    rect(edge, -18, -185, 36, 31)
    rect('#febb47', -15, -182, 29, 24)
    rect('#fff9c9', -13, -181, 10, 23)
    for (let i = -2; i <= 2; i++) rect(edge, i * 8 - 1, -182, 2.4, 23)
    rect(black, -23, -188, 46, 5)
    shape(black, [
      [-22, -187],
      [0, -209],
      [23, -187],
    ])
    stroke('#ef9b66', 2, [-24, -186], [-2, -209])
    stroke(black, 2, [0, -233], [0, -201])
    disc(black, 0, -211, 4)
    shape('#852c37', [
      [-1, -227],
      [-26, -221],
      [-1, -216],
    ])
    shape(
      grad(-635, 0, 0, 0, [
        [0, '#ffdb7600'],
        [1, '#ffc15765'],
      ]),
      [
        [-4, -173],
        [-626, -95],
        [-626, -248],
        [-4, -167],
      ],
    )
    halo('#ff9b25bd', -6, -170, 84)
    halo('#fff910a0', -6, -170, 31)
    disc('#fffabc', -6, -170, 8, 9)
    stroke('#ffe6ab', 1.4, [-24, -170], [19, -170])
  })
  cliff(
    473,
    [
      [start, 303],
      [-1348, 322],
      [-1315, 392],
      [-1227, 437],
      [-1130, 472],
    ],
    true,
  )
  cliff(463, [
    [-214, 463],
    [-110, 386],
    [5, 350],
    [41, 369],
    [97, 385],
    [122, 418],
    [201, 447],
    [217, 463],
  ])
  for (let i = 0; i < 64; i++) {
    const x = r(-94, 125)
    fir(x, 354 + Math.abs(x) * 0.5, r(0.35, 1) * clamp(150 - Math.abs(x) * 0.81, 36, 154), ink)
  }
  for (let i = 0; i < 53; i++) {
    const x = r(1046, finish),
      t = r(2, 20)
    if (x > 1368 || r() > 0.66) {
      const y = r(435, 564)
      disc(ink, x, y, t * 1.2, r(1, 12))
      wave('#171f37', x - t * 2, y + 3, t * 4, 8)
      stroke('#875554', 1, [x - t, y - 3], [x - 0.4 * t, y - 7])
    }
  }

  function sailboat(x, y, z) {
    scale(x, y, z, () => {
      for (let i = 0; i < 208; i++) {
        const f = r(),
          t = f * f
        wave(
          i % 5 === 1 ? '#ec876553' : '#0b182b8e',
          r(-108 + 70 * t, 87 - 50 * t),
          t * 82,
          r(0.2, 33),
          r(0.8, 4),
        )
      }
      const deep = '#10182c'
      stroke(deep, 3, [-128, -28], [-72, -19])
      shape(ink, [
        [-111, -25],
        [-30, -16],
        [90, -24],
        [79, -7],
        [66, 0],
        [-77, 0],
        [-98, -11],
      ])
      stroke('#cc7346', 2, [-108, -24], [-32, -19], [86, -24])
      stroke('#604255', 2, [-89, -11], [17, -7], [77, -11])
      rect(deep, 21, -36, 48, 18)
      rect(deep, 16, -39, 57, 4)
      for (let j = 0; j < 4; j++) rect('#feb15c', 26 + 10 * j, -35, 6, 7)
      stroke(deep, 3, [-21, -18], [-16, -176])
      stroke(deep, 2, [39, -29], [44, -117])
      stroke('#392438', 1, [-116, -28], [-16, -165], [63, -27])
      stroke('#241a2e', 1, [-90, -24], [-16, -153], [40, -112], [90, -25])
      stroke(deep, 2, [-23, -41], [29, -39])
      shape('#39223c', [
        [-16, -148],
        [-35, -118],
        [-55, -86],
        [-74, -69],
        [-97, -46],
        [-27, -34],
      ])
      shape('#8a3940', [
        [-20, -136],
        [-22, -121],
        [-35, -52],
        [-60, -46],
      ])
      shape('#5a2937', [
        [-11, -147],
        [-16, -44],
        [36, -45],
        [22, -91],
      ])
      shape('#d9683e', [
        [-10, -142],
        [0, -80],
        [1, -56],
        [32, -45],
        [17, -94],
      ])
      shape('#733543', [
        [46, -105],
        [45, -48],
        [79, -47],
      ])
      stroke('#ffaf62', 1, [-10, -141], [32, -46])
      stroke('#ff9758', 1.4, [46, -104], [78, -48])
      for (let j = 0; j < 4; j++)
        stroke('#29192b8a', 0.8, [-15, -118 + 19 * j], [-1 + 8 * j, -106 + 18 * j])
      shape('#882536', [
        [-16, -173],
        [-41, -169],
        [-58, -173],
        [-47, -164],
        [-32, -164],
        [-16, -168],
      ])
      disc('#ffe782', -16, -176, 2)
      halo('#ffbb53c0', 58, -30, 24)
      wave('#eb915f', -119, 1.5, 160, 1.5)
    })
  }
  sailboat(-1108, 451, 0.31)
  sailboat(-301, 446, 0.48)
  sailboat(469, 458, 0.73)
  sailboat(757, 413, 0.18)
  for (let [x, y] of [
    [415, 192],
    [459, 236],
    [498, 220],
    [524, 179],
    [566, 180],
    [617, 216],
    [730, 182],
    [818, 237],
    [1092, 195],
    [-473, 134],
    [-446, 124],
    [-408, 144],
    [-362, 111],
  ]) {
    let z = r(0.5, 1.46)
    scale(x, y, z, () => {
      c.rotate(r(-0.42, 0.54))
      shape('#19213b', [
        [-13, -4],
        [-6, -4.3],
        [0, 0],
        [6, -6],
        [13, -8],
        [7, -4],
        [1.5, 2],
        [0, 4],
        [-5, -1],
      ])
    })
  }
  // Pigment grain sits on the plate, so switching target range cannot change the print.
  for (let i = 0; i < 273000; i++) {
    const x = r(start, finish),
      y = r(0, H),
      t = r(0.5, 1.3)
    rect(i % 2 ? '#ffc29112' : '#10083217', x, y, t, t)
  }
  return img
}

export function panorama(c, yaw) {
  if (!plate) plate = paint()
  // Draw the painted strip as a flat distant set behind the calibrated pointer.
  const u = ((yaw / 60) * W - start) * 1.5
  c.drawImage(plate, u, 0, W * 1.5, H * 1.5, 0, 0, W, H)
}

export function buoy(c, q) {
  const { disc, halo, rect, stroke, shape, scale } = brush(c)
  if (q.x < -110 || q.x > W + 110) return
  scale(q.x, sea + 70 + 205 / q.depth, clamp(5 / q.depth, 0.46, 3), () => {
    halo('#39fff286', 0, -68, 46)
    for (let i = 0; i < 18; i++)
      rect('#58fbd8a0', Math.sin(i * 5) * 11 - 6, 5 + i * 1.8, 10 + 5 * Math.cos(i * 2), 1.22)
    shape('#101f32', [
      [-20, -16],
      [20, -16],
      [17, -3],
      [10, 1],
      [-10, 1],
      [-17, -3],
    ])
    rect('#21ddc1', -18, -15, 36, 6)
    for (let i of [-1, 1]) {
      stroke('#0e2534', 4, [i * 12, -14], [i * 5, -58])
      stroke('#6bd8ba', 1, [i * 12 + 2, -14], [i * 5 + 2, -57])
    }
    stroke('#122d43', 1.6, [-8, -48], [10, -29], [-9, -22])
    rect('#0c1f31', -9, -58, 18, 5)
    rect('#0d2941', -6, -77, 12, 22)
    disc('#74ffdd', 0, -68, 7, 8)
    disc('#efffe8', 0, -68, 4)
    halo('#44ffded5', 0, -68, 21)
  })
}
