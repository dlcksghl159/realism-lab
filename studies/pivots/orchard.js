// Two-dimensional orchard plate. The heading rotates the whole rover about its axle.
const Orchard = (() => {
  const tau = 2 * Math.PI
  const ink = '#102e32', gold = '#ffc549', paper = '#fff1bc', foam = '#83fff1'
  let c, background
  const ellipse = (x, y, rx, ry, color, angle = 0) => {
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, tau)
    c.fillStyle = color
    c.fill()
  }
  const disc = (x, y, r, color) => ellipse(x, y, r, r, color)
  function box(x, y, width, height, color, radius = 0) {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, width, height, radius)
    c.fill()
  }
  function path(coords, color, width = 0) {
    c.beginPath()
    for (const [x, y] of coords) c.lineTo(x, y)
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function arc(x, y, r, start, end, color, width = 1) {
    c.beginPath()
    c.arc(x, y, r, start, end)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  const ring = (x, y, r, color, width = 1) => arc(x, y, r, 0, tau, color, width)

  function paintGround() {
    let seed = 247
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
    const w = Math.floor(c.canvas.width)
    background = document.createElement('canvas')
    background.width = w
    background.height = w * 5 / 8
    c = background.getContext('2d')
    c.scale(w / 800, w / 800)
    const light = c.createRadialGradient(360, 180, 40, 390, 250, 465)
    light.addColorStop(0, '#486962')
    light.addColorStop(0.5, '#345452')
    light.addColorStop(1, '#142e35')
    box(0, 0, 800, 500, light)
    for (let i = 0; i < 5600; i++) {
      const x = rand() * 800, y = rand() * 500
      const radius = 0.3 + rand() ** 5 * 8
      ellipse(x, y, radius * 1.8, radius, i & 1 ? '#edc77510' : '#071c2412', 0.12)
    }
    // Uneven rubber tracks worn into the gravel.
    for (const r of [137, 181, 226, 250]) {
      ring(400, 250, r, '#082d3029', 11)
      for (let k = 0; k < 17; k++) {
        const a = rand() * tau
        arc(400, 250, r + rand() * 9 - 4, a, a + rand() * 2.7, '#071f2c18', rand() * 2)
      }
      c.setLineDash([2.2, 6.8])
      arc(400, 250, r, r / 19, r / 19 + 4.6, '#e0d28f15', 9)
      c.setLineDash([])
    }
    for (let side = 0; side < 2; side++) {
      c.save()
      if (side) { c.translate(800, 500); c.rotate(Math.PI) }
      // Irrigation trench, wood retaining wall and inlaid reflectors.
      box(-5, 0, 158, 500, '#0e383d')
      box(124, 0, 16, 500, '#092b32')
      box(129, 0, 4, 500, '#427e79')
      for (let i = 0; i < 60; i++) {
        box(126 + rand() * 8, rand() * 500, rand() * 1.5, rand() * 18, '#87c2a856')
      }
      for (let y = -48; y < 530; y += 86) {
        box(137, y, 19, 85, ink, 3)
        box(138, y + 1, 13, 83, '#836647', 2)
        box(138, y + 1, 4, 82, '#c5a068', 1)
        box(144, y + 5, 1, 73, '#483f34')
        box(135, y + 39, 20, 9, '#102c30', 2)
        box(136, y + 39, 13, 5, '#759387', 2)
        disc(146, y + 41, 1.5, ink)
        box(162, y + 7, 3, 18, '#f8d98c80')
      }
      for (let i = 0; i < 180; i++) {
        const x = 154 + rand() ** 2 * 92, y = rand() * 500
        ellipse(x, y, 2 + rand() * 4, rand() * 2, i % 4 ? '#afc25e80' : '#ffd15aaf', rand() * tau)
      }
      c.restore()
    }
    function bough(x, y, size) {
      disc(x + 16, y + 22, size * 1.02, '#041e2c65')
      disc(x, y, size, '#113f3c')
      // Layer foliage from lower right to upper left. Fruit grows on the lit side.
      for (let k = 0; k < 40; k++) {
        const a = k * 2.4, s = Math.sqrt(k / 40) * size
        const u = x + s * Math.cos(a), v = y + s * Math.sin(a)
        const value = (x - u + y - v) / size + (rand() - 0.5)
        const leaf = value < -0.2 ? '#206055' : value < 0.65 ? '#468356' : '#8ca74d'
        disc(u + 3, v + 4, size * 0.25, '#082f39')
        disc(u, v, size * 0.24, leaf)
        for (let j = 0; j < 8; j++) {
          const t = j * tau / 8 + a
          const dx = Math.cos(t) * size * 0.18, dy = Math.sin(t) * size * 0.18
          ellipse(u + dx, v + dy, size * 0.17, size * 0.06,
            dx + dy > 0 ? '#143a36ac' : '#cbce595e', t)
        }
        if (rand() < 0.24) {
          const r = 3.7 + rand() * 3.4
          disc(u + 2, v + 3, r + 1.8, '#2e4133')
          disc(u, v, r, '#da5824')
          disc(u - 1.4, v - 1.3, r * 0.78, '#ff9e28')
          disc(u - 2.5, v - 2.5, r * 0.33, '#ffe68a')
          ellipse(u + 3, v - r, 4.2, 1.9, '#b9c653', -0.5)
        }
      }
    }
    for (const x of [41, 762]) {
      for (let y = -25; y < 611; y += 118) bough(x + rand() * 33 - 16, y + rand() * 25, 68 + rand() * 18)
    }
    // Diagonal canopy shadows at the edges of the clearing.
    for (const x of [55, 800]) {
      for (let i = 0; i < 7; i++) {
        const u = x + rand() * 124 - 37, v = rand() * 500
        for (let j = 0; j < 30; j++) {
          ellipse(u + rand() * 60, v + rand() * 53, 9, 4, '#071f2633', rand() * tau)
        }
      }
    }
  }

  function rover(p, facing) {
    c.save()
    c.translate(...p)
    ellipse(6, 10, 53, 44, '#051e27a8', Math.atan2(facing[1], facing[0]))
    c.rotate(Math.atan2(facing[1], facing[0]))
    box(-34, -27, 68, 54, '#09282d', 10)
    for (const y of [-28, 28]) {
      box(-36, y - 10, 70, 20, '#081e27', 6)
      box(-35, y - 8, 66, 14, '#234149', 4)
      for (let x = -32; x <= 31; x += 7) {
        box(x, y - 9, 4.6, 17, '#102831', 1)
        box(x, y - 8, 3.3, 3, '#657575', 1)
        box(x, y + 1, 1.6, 5, '#33505b')
      }
      box(-22, y - 4, 41, 8, '#af411f', 3)
      box(-21, y - 4, 39, 4, '#fa8a22', 2)
      box(-20, y - 4, 29, 1.5, '#ffd57b')
      for (const x of [-17, 12]) disc(x, y, 1.7, ink)
    }
    box(-40, -22, 76, 44, '#11282c', 8)
    box(-38, -20, 72, 40, '#ac4219', 7)
    box(-37, -20, 68, 36, '#ee7a23', 7)
    box(-35, -19, 62, 33, gold, 5)
    box(-34, -19, 57, 3, '#fff2a1', 2)
    for (let x = -31; x <= -19; x += 3.7) {
      box(x, -11, 2.2, 21, '#663c2b', 1)
      box(x, -11, 1.2, 19, '#172e30', 1)
    }
    for (const y of [-14, 13]) {
      box(-43, y - 3, 6, 6, '#ef4222', 1.5)
      box(-42, y - 2, 2, 4, '#ffca6b')
    }
    box(15, -10, 29, 20, ink, 4)
    box(18, -9, 23, 14, '#c17429', 3)
    box(19, -8, 18, 11, '#fddd73', 2)
    box(36, -10, 6, 20, '#2d5a58', 2)
    box(41, -8, 4, 16, foam, 2)
    for (const [r, color] of [[23, '#6d4127'], [21, ink], [19, '#f8a12c'], [16, '#15353e'], [14, '#247576']]) {
      disc(1, -2, r, color)
    }
    arc(1, -2, 20, 3, 5.5, paper, 2)
    arc(1, -2, 12, 3.1, 5.2, '#79dcb8', 3)
    path([[-4, -10], [11, -2], [-4, 6], [0, -2]], paper)
    arc(1, -2, 12, 0.4, 2.2, '#0d454c', 2)
    c.restore()
  }

  function draw(ctx, state, result, guides) {
    c = ctx
    if (!background || background.width !== c.canvas.width) paintGround()
    c = ctx
    c.drawImage(background, 0, 0, 800, 500)
    c.save()
    c.translate(400, 250)
    c.lineCap = 'round'
    if (guides) {
      for (let i = 0; i < 72; i++) {
        const a = i * tau / 72
        const point = d => [Math.cos(a) * d, Math.sin(a) * d]
        path([point(206), point(i % 9 ? 211 : 220)], '#fdf3c586', i % 9 ? 1 : 3)
      }
      ring(0, 0, 204, '#e7e4ad40')
      c.setLineDash([5, 7])
      path([[0, 0], state.target], '#faefc579', 2)
      c.setLineDash([])
      const lateral = [result.initial[1], -result.initial[0]]
      for (const s of [1, -1]) {
        const p = Pivot.scale(lateral, 148 * s)
        const base = Pivot.scale(lateral, 135 * s)
        const color = s === state.side ? paper : '#e0eed282'
        path([[0, 0], p], color, 1.8)
        path([Pivot.add(base, Pivot.scale(result.initial, 7)), p, Pivot.sub(base, Pivot.scale(result.initial, 7))], color, 3)
      }
      path(result.path, '#143438', 11)
      path(result.path, gold, 4)
      result.path.forEach(([x, y], i) => { if (!(i % 3)) disc(x, y, 4, gold) })
      ring(0, 0, 10, paper, 2)
      disc(0, 0, 4, ink)
    }
    const reach = Pivot.mag(Pivot.sub(state.target, result.end))
    const beam = Pivot.add(result.end, Pivot.scale(result.face, reach))
    path([result.end, beam], '#09263183', 5)
    path([result.end, beam], foam, 2)
    rover(result.end, result.face)
    c.translate(...state.target)
    c.rotate(Math.PI / 4)
    box(-14, -14, 28, 28, ink, 4)
    box(-11, -11, 22, 22, foam, 2)
    box(-8, -8, 16, 16, '#107776', 1)
    disc(0, 0, 4, '#fffedf')
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      box(-1.5, -24, 3, 6, paper, 1)
    }
    c.restore()
  }
  return { draw }
})()
