// The night loom. Original procedural geometry for a single open shed.
const LoomArt = (() => {
  const { Block, View } = Press
  const white = 16, black = 0
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }

  function bird(p, x, y, s, ink) {
    const wings = [[-14, -5], [-8, -5], [-2, -2], [0, 0], [3, -4], [9, -7],
      [16, -7], [9, -5], [5, -2], [1, 3], [-1, 3], [-6, -2]]
    p.poly(ink, wings.map(([a, b]) => [x + a * s, y + b * s]))
  }

  function pine(p, x, y, h) {
    p.rect(black, x - h / 32, y - h * .82, x + h / 32, y + 2)
    for (let j = 0; j < 6; ++j) {
      const a = y - h + j * h * .137, w = h * (.066 + j * .018)
      p.poly(black, [[x, a], [x - w, a + h * .24], [x - .42 * w, a + h * .212],
        [x - w * .8, a + h * .27], [x, a + h * .222], [x + w, a + h * .26],
        [x + w * .74, a + h * .21], [x + w * 1.03, a + h * .23]])
    }
  }

  function hills(p) {
    const rand = random(635)
    p.plane(12)
    p.rect(black, -300, -170, 300, 155)
    // A dark sky with a few cut stars. The light disk remains a solid plate.
    for (let i = 0; i < 122; ++i) {
      const x = rand() * 510 - 255, y = rand() * 70 - 124
      if (i % 13 === 0) {
        p.diamond(16, x, y, .92, 3.4)
        p.diamond(16, x, y, 2.9, .86)
      } else p.line(16, [[x, y], [x, y]])
    }
    p.oval(white, 84, -68, 31, 31, 80)
    p.oval(0, 84, -68, 29.3, 29.3, 80)
    p.oval(white, 84, -68, 27, 27, 80)
    for (const [x, y, width] of [[40, -74, 68], [79, -70, 61], [96, -61, 72], [-125, -77, 72], [-85, -66, 88]]) {
      p.poly(white, [[x, y], [x + width * .55, y - 2], [x + width, y], [x + width * .4, y + .5]])
      p.line(white, [[x + width * .26, y + 2.5], [x + width * .66, y + 2.5]])
    }
    p.plane(7)
    p.poly(9, [[-284, -32], [-201, -57], [-158, -36], [-126, -63], [-105, -46],
      [-63, -55], [-22, -42], [15, -57], [47, -47], [67, -52], [98, -45], [151, -75],
      [164, -72], [202, -48], [250, -69], [268, 6], [-267, 6]])
    p.poly(white, [[-154, -30], [-107, -47], [-85, -52], [-62, -69], [-51, -71],
      [-33, -81], [-29, -81], [-23, -76], [-13, -73], [24, -53], [74, -41],
      [54, -31], [-125, -15]])
    p.poly(0, [[-158, -24], [-87, -45], [-67, -60], [-68, -54], [-40, -70],
      [-21, -77], [-12, -70], [-1, -66], [13, -52], [63, -36], [63, 0], [-165, 0]])
    // Facets of the ridge and strips of snow caught in the gullies.
    for (const path of [
      [[-27, -79], [-44, -63], [-31, -69], [-52, -47], [-26, -65], [-19, -73], [-6, -63]],
      [[-17, -69], [-16, -51], [-12, -60], [0, -57], [-9, -65]],
      [[-49, -67], [-77, -43], [-60, -53], [-56, -53]],
      [[-8, -65], [11, -47], [4, -58]],
    ]) p.poly(white, path)
    for (let i = 0; i < 36; ++i) {
      const x = -64 + rand() * 68, y = -61 + Math.abs((x + 24) * .25) + rand() * 13
      p.line(white, [[x, y], [x + (x < -16 ? -1 : 1) * (1 + rand() * 8), y + 4]])
    }
    // Two bands of mist recede into the saddle.
    p.plane(4)
    p.poly(16, [[-180, -50], [-112, -46], [-90, -38], [-64, -44], [-14, -37],
      [30, -47], [49, -42], [71, -48], [136, -53], [203, -59], [240, -12], [-222, -12]])
    for (let i = 0; i < 38; ++i) {
      const x = rand() * 320 - 160, y = -38 + rand() * 12
      p.line(0, [[x, y], [x + 2 + rand() * 14, y]])
    }
    p.plane(2.8)
    for (let i = 0; i < 68; ++i) {
      const x = -202 + i * 6 + rand() * 6
      pine(p, x, -24, (5 + 19 * rand()) * (.35 + Math.abs(x) / 140))
    }
    pine(p, 104, -24, 46)
    pine(p, 94, -23, 31)
    pine(p, 88, -24, 24)
    pine(p, -98, -24, 45)
    pine(p, -87, -24, 31)
    bird(p, 21, -83, .8, white)
    bird(p, 41, -88, .47, white)
    bird(p, 50, -80, .32, white)
    bird(p, 80, -72, .57, black)
    bird(p, 92, -78, .33, black)
    bird(p, 74, -64, .24, black)
  }

  function bolt(p, x, y, r) {
    p.oval(0, x, y, r + 1.5, r + 1.5, 8)
    p.oval(16, x, y, r, r, 8)
    p.oval(0, x, y, r * .67, r * .67, 8)
    p.line(16, [[x - r * .38, y + r * .26], [x + r * .34, y - r * .29]])
  }

  function beam(p, x0, y0, x1, y1, depth, thickness, color) {
    // Solid timbers. Back corners lie farther from the eye than the carved face.
    const near = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [x * depth, y * depth, depth])
    const far = near.map(([x, y]) => [x, y, depth + thickness])
    p.world(0, far)
    for (let i = 0; i < 4; ++i) {
      const j = (i + 1) % 4
      p.world(i === 0 ? 11 : 3, [near[i], near[j], far[j], far[i]])
    }
    p.world(color, near)
    p.plane(depth)
  }

  function rig(p) {
    p.plane(1.68)
    for (const sign of [-1, 1]) {
      // Ropes cross in pairs. Each bunch carries a different tension.
      for (let j = 0; j < 9; j++) {
        const x = (118 + 4 * j) * sign
        p.line(white, [[x, -104], [x + 6 * sign, -25]])
        if (j % 3 === 0) p.line(white, [[x + 2, -104], [x + 8 * sign, -25]])
      }
    }
    beam(p, -262, -119, 262, -102, 1.36, .065, 0)
    p.rect(16, -262, -106, 262, -104.6)
    p.rect(16, -262, -116.5, 262, -115.6)
    for (let x = -255; x < 259; x += 10) {
      p.diamond(16, x, -111, 4, 2.8)
      p.diamond(0, x, -111, 1.9, 1.4)
    }
    const rand = random(442)
    for (const sign of [-1, 1]) {
      const x = 176 * sign
      p.rect(0, x, -144, 270 * sign, 150)
      for (const d of [20, 24, 32, 48]) {
        const u = x + d * sign
        p.line(16, [[u, -130], [u, 125]])
      }
      for (let y = -120; y <= 120; y += 24) {
        p.diamond(16, x + 40 * sign, y, 7, 11)
        p.diamond(0, x + 40 * sign, y, 5, 8)
        p.diamond(16, x + 40 * sign, y, 3, 4)
      }
      beam(p, x - 14, -144, x + 14, 162, 1.3, .16, 0)
      p.rect(16, x - 12, -144, x - 10, 162)
      p.rect(16, x + 9, -144, x + 10.5, 162)
      for (let j = 0; j < 51; ++j) {
        const a = x + rand() * 14 - 7, b = rand() * 238 - 118
        p.line(16, [[a, b], [a + rand() * 2, b + rand() * 10]])
      }
      for (const y of [-97, 69]) {
        p.rect(0, x - 16, y - 10, x + 17, y + 10)
        for (let k = -6; k <= 6; k += 4) {
          p.poly(16, [[x - 15, y + k], [x + 16, y + k - 2],
            [x + 16, y + k + .5], [x - 15, y + k + 2.5]])
        }
        bolt(p, x, y, 6)
      }
    }
    // Rear comb and the recessed travel bed.
    beam(p, -169, -29, 169, 60, 1.24, .07, 0)
    p.rect(16, -169, -27.5, 169, -24)
    for (let i = -159; i <= 159; i += 3) p.rect(0, i, -27.5, i + 1, -24)
    p.rect(16, -166, -12, 166, -10)
    p.rect(16, -166, 10, 166, 11)
    p.rect(64 | 5, -164, -7, 164, 7)
    // The back peg stops above the measured paint.
    p.plane(1.18)
    p.rect(0, -7, -43, 7, -9)
    p.rect(16, -4, -43, 4, -9)
    p.rect(0, 1, -43, 3, -9)
    p.oval(0, 0, -42, 15.2)
    p.oval(16, 0, -42, 12.6)
    p.oval(0, 0, -42, 8.1)
    p.oval(16, 0, -42, 3.2)
  }

  function textile(p) {
    // The open warp slopes toward the woven cloth. The selvedges diverge
    // in perspective. The chevrons and flowers are built in loom coordinates.
    p.plane(1)
    const thread = (x, v) => [x, v, 1.24 - (v - 14) * .009]
    const weft = (ink, v0, v1) => p.world(ink, [
      thread(-159, v0), thread(159, v0), thread(159, v1), thread(-159, v1),
    ])
    const yarn = (ink, path) => p.stroke(ink, path.map(([a, b]) => p.view.project(...thread(a, b))))
    const motif = (ink, x, y, segments) => p.world(ink, segments.map(([a, b]) => thread(x + a, y + b)))
    const lozenge = (ink, a, b, w, h) => motif(ink, a, b, [[0, -h], [w, 0], [0, h], [-w, 0]])
    weft(0, 16, 90)
    for (let x = -156; x <= 156; x += 4) {
      yarn(16, [[x, 25], [x, 43]])
    }
    for (let x = -155; x <= 155; x += 16) {
      yarn(16, [[x + 1, 25], [x + 1, 40]])
    }
    weft(16, 38, 41)
    weft(16, 42, 43)
    weft(16, 45, 84)
    weft(0, 50, 51)
    weft(0, 52, 74)
    weft(0, 75, 76)
    for (let x = -156; x <= 156; x += 8) {
      lozenge(0, x, 47.5, 3, 2.25)
      lozenge(0, x, 78.5, 3, 2)
    }
    for (let x = -132; x <= 132; x += 44) {
      // Eight-pointed woven blossom. The four pairs of petals fold inwards.
      motif(16, x, 63, [[0, -10], [4, -6], [10, -7], [9, -3], [17, 0],
        [9, 3], [10, 7], [4, 6], [0, 10], [-4, 6], [-10, 7], [-9, 3],
        [-17, 0], [-9, -3], [-10, -7], [-4, -6]])
      lozenge(0, x, 63, 8.3, 5.4)
      lozenge(16, x, 63, 4.8, 3.1)
      lozenge(0, x, 63, 1.8, 1.35)
      if (x === 132) continue
      for (const s of [-1, 1]) {
        motif(16, x + 22, 63, [[-12, s * 9], [-7, s * 9], [0, s * 4], [7, s * 9],
          [12, s * 9], [0, s * 1]])
      }
      lozenge(16, x + 22, 63, 2.4, 1.7)
    }
    for (const sign of [-1, 1]) {
      for (const x of [143, 147, 150, 153]) yarn(16, [[sign * x, 17], [sign * x, 82]])
      yarn(0, [[sign * 155, 44], [sign * 155, 82]])
    }
  }

  function shuttle(p, frame, speed) {
    const { center } = p.view
    // The thread draws from an eye in the trailing side into the open shed.
    p.plane(1.05)
    const exit = center - 48
    const from = -152
    const yarn = Array.from({ length: 30 }, (_, j) => {
      const t = j / 29
      return [from + t * (exit - from), 16 - t * 4 + 3.5 * Math.sin(Math.PI * t)]
    })
    p.line(0, yarn.map(([x, y]) => [x, y + 1.2]))
    p.line(16, yarn)
    p.plane(1, true)
    const edge = [[-70, 0], [-60, -10], [-36, -19], [-18, -21], [18, -21], [36, -19], [60, -10], [70, 0]]
    const hull = edge.concat(edge.slice(1, -1).reverse().map(([x, y]) => [x, -y]))
    p.poly(0, hull)
    p.poly(16, hull.map(([x, y]) => [.959 * x, .858 * y]))
    p.poly(0, [[-66, 0], [-54, 1], [-32, 12], [-8, 15], [28, 13], [62, 3],
      [42, 12], [25, 16], [-26, 16], [-47, 11]])
    p.line(16, [[-44, 11], [-26, 15], [9, 16.5], [32, 14]])
    p.line(0, [[-57, -6], [-31, -15], [11, -17], [29, -15], [48, -10]])
    p.line(0, [[-57, 5], [-63, 0], [-55, -3]])
    p.line(0, [[61, -3], [64, 0], [61, 3]])
    // A straight-sided engraved cartouche just behind the bright point.
    p.rect(0, 38, -7, 60, 7)
    p.rect(128 | 11, 40, -5, 58, 5)
    p.oval(0, -2, -1, 40, 13, 48)
    p.oval(16, -3, -.5, 36, 10.8, 48)
    p.oval(0, -3, 0, 35, 9.6, 48)
    bolt(p, -49, 0, 5.4)
    p.rect(16, -36, -1, 32, 1)
    // Cylindrical bobbin with ribs catching the light as the thread unwinds.
    const roll = frame * speed / 7.7
    const spindle = (x, r, a) => [center + x, -.4 + r * Math.sin(a), 1 - r * Math.cos(a) / 333]
    const band = (ink, x1, x2, r, a, b) => p.world(ink, [
      spindle(x1, r, a), spindle(x2, r, a), spindle(x2, r, b), spindle(x1, r, b),
    ])
    for (let i = 0; i < 18; ++i) {
      const a = (i / 18 - .5) * Math.PI, b = a + Math.PI / 18
      band(i < 2 || i > 13 ? 7 : 16, -25, 21, 7.3, a, b)
      for (const start of [-30, 23]) band(i > 12 ? 0 : 16, start, start + 3, 8, a, b)
      for (let j = 0; j < 14; j++) {
        const x = -24 + j * 3.35 + .96 * Math.sin(a + roll + .25 * j)
        band(0, x, x + 1.25, 7.4, a, b)
      }
    }
  }

  function front(p) {
    p.plane(.82)
    p.rect(0, 65, 1, 75, 45)
    p.rect(16, 67, 3, 73, 34)
    p.rect(0, 68.8, 3, 70, 34)
    p.diamond(0, 70, 37, 18, 19)
    p.diamond(16, 70, 37, 14.4, 15.4)
    p.diamond(0, 70, 37, 9.4, 10.1)
    p.diamond(16, 70, 37, 4.2)
    for (const sign of [-1, 1]) {
      const x = sign * 181
      beam(p, x - 14, -24, x + 14, 36, .91, .013, 0)
      p.rect(16, x - 11, -21, x + 11, 33)
      p.rect(0, x - 9, -19, x + 9, 31)
      bolt(p, x, -10, 6)
      bolt(p, x, 22, 6)
      p.diamond(white, x, 6, 6.3, 7)
      p.diamond(black, x, 6, 4.7, 5.1)
    }
  }

  function draw(mode, speed, frame) {
    const p = new Block(new View(mode, speed, frame))
    hills(p)
    rig(p)
    textile(p)
    shuttle(p, frame, speed)
    front(p)
    return p
  }
  return { draw }
})()
