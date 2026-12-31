import { brass, cotton, enamel, ivory, lathe, linen, lit, steel } from './carving.mjs'
import { randomFrom } from './wool.mjs'
import { notions } from './notions.mjs'
import { shelfShadows } from './shadows.mjs'

const tau = 2 * Math.PI
const maple = 0xb67d42
const gold = 0xc38938
const walnut = 0x67361f
const flax = 0xead8a5
const jade = 0x246365

export function fixtures() {
  const { form, bead, block, wire, rod, facet, build } = lathe()
  const rand = randomFrom(9432)
  const shelf = shelfShadows()
  const groups = []

  function bobbin(x, y, z, r, h, thread) {
    if (y === -28) shelf.rest(x, z, r)
    const a = [x, y, z]
    const lip = Math.min(r * .19, h * .087)
    // A deep bore in the end grain, a pair of rolled edges and two inlaid rings.
    form(a, [
      [r * .21, 0, .24], [r - .86, 0, .62], [r, .9], [r, lip - .6],
      [r - .83, lip], [r * .5, lip + .26, .39],
      [r * .5, h - lip - .26, .51], [r - .81, h - lip], [r, h - lip + .66],
      [r, h - 1.04], [r - .49, h - .42], [r - 1.64, h],
      [r * .23, h], [r * .19, h - 1.2, .28], [r * .19, 0, .09]
    ], maple)
    for (const s of [.72, .33]) {
      const radius = r * s
      form(a, [[radius + .74, h], [radius + .46, h + .24],
        [radius - .46, h + .24], [radius - .74, h]], s < .5 ? walnut : flax)
    }
    const width = r * (.79 + rand() * .1)
    form(a, [[width - 1.1, lip, .46], [width, lip + 1.05, .86],
      [width * 1.02, lip + 2.24], [width * 1.008, h * .42],
      [width, h - lip * 1.61], [width - .24, h - lip - 1.03, .87],
      [width - 1.62, h - lip, .47]], thread, cotton)
    for (let j = 0; j < 4; j++) {
      const t = rand() * tau
      const f = j < 2 ? .24 : .69
      const pitch = (j % 2 ? 1 : -1) * .073 * h
      const points = []
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * tau
        const w = width * 1.018
        points.push([x + w * Math.cos(a), y + f * h + pitch * Math.sin(t + a), z + w * Math.sin(a)])
      }
      wire(points, .54, thread, cotton, true, 22)
    }
  }

  function drawers(x, y, z, w, count, rows, depth, face) {
    shelf.rest(x, z, w * .5 + 3, depth * .5 + 1, true)
    const wide = w / count
    const h = rows * 26 + 8
    block([x, y + h * .5, z], [w + 3, h, depth], 0x4b281c, 2.3)
    block([x, y + h - 1.8, z], [w + 9, 3.6, depth + 6], 0x784429, 1.54)
    block([x, y + 2.71, z], [w + 8, 5.42, depth + 4], walnut, 1.64)
    const off = z + depth * .5 * face
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < count; i++) {
        const l = x + (i + .5 - count * .5) * wide
        const k = y + j * 26 + 17.68
        const near = off + face * (rand() ** 7 * 7)
        block([l, k, near], [wide - 1.27, 24.4, 6], rand() > .63 ? 0x6c3923 : 0x87482a, 1.68)
        block([l, k, near + face * 3.06], [wide - 8.2, 16.9, 1.7], walnut, .81)
        block([l, k, near + face * 3.94], [17, 9, 1.4], gold, .61, brass)
        bead([l, k, near + face * 5.34], [3.78, 3.71], gold, brass, 10)
      }
    }
    return h
  }

  function cushion(x, y, z, radius) {
    if (y === -28) shelf.rest(x, z, radius * .86)
    form([x, y, z], [[.1, 0], [radius * .73, 0], [radius * .84, 1.6],
      [radius * .86, 6.8], [radius * .76, 9.07]], walnut)
    bead([x, y + radius * .58, z], [radius, radius * .5], 0x9a352c, linen, 36)
    for (let j = 0; j < 4; j++) {
      const a = j * Math.PI / 4
      const loops = []
      for (let k = 0; k < 14; k++) {
        const t = k * tau / 14
        const scale = radius * Math.cos(t)
        loops.push([x + scale * Math.cos(a), y + radius * (.58 + .502 * Math.sin(t)),
          z + scale * Math.sin(a)])
      }
      wire(loops, .81, 0x7b2926, cotton, true)
    }
    bead([x, y + radius * 1.08, z], [8.1, 2.6], jade, linen)
    for (let j = 0; j < 15; j++) {
      const a = tau * rand()
      const len = rand() * .82
      const start = [x + radius * .75 * len * Math.cos(a), y + radius * .74,
        z + radius * .75 * len * Math.sin(a)]
      const end = [x + (radius + 19.) * len * Math.cos(a), y + radius + rand() * 26 + 16,
        z + (radius + 19.) * len * Math.sin(a)]
      rod(start, end, .41, 0xdfd4bc, steel)
      bead(end, [2.08, 2.09], [flax, 0xc14b40, jade, 0xcfa238][j % 4], enamel, 10)
    }
  }

  function lamp(x, z, face) {
    shelf.rest(x, z, 42)
    const origin = [x, -28, z]
    form(origin, [[0, .01], [42, .01], [43, 3], [43, 5], [41, 6], [40, 8],
      [37, 10], [19, 12], [14, 19], [13, 22], [11, 24], [8, 24], [6, 27],
      [5.1, 116], [7, 121], [7.5, 125], [12, 131], [11, 138], [5, 143]], gold, brass)
    form(origin, [[27, 11], [24, 14], [23, 16], [18, 18], [13, 18]], jade, enamel)
    const bulb = [x - 56, 134, z + face * 42]
    wire([[x, 110, z], [x, 177, z], [x - 18, 211, z + face * 20],
      [x - 48, 210, z + face * 38], [x - 56, 181, z + face * 42]], 4.3, gold)
    bead([x, 114, z], [9.75, 9.8], 0x345243)
    form(bulb, [[42, -3], [41, 3], [31, 8], [24, 14], [22, 25], [13, 32],
      [7, 33], [7, 53], [0, 54]], 0x214e47, enamel)
    form(bulb, [[40, -5], [43, -3.7], [43.5, -1.8], [40.7, -.4]], gold, brass)
    form(bulb, [[0, -6.6], [37, -6.6], [41, -5.88], [42, -4.38]], 0xffb65e, lit)
    bead(bulb, [15.2, 19.8], 0xffe3ad, lit)
    wire([[x + 18, 105, z], [x + 31, 117, z], [x + 31, 126, z],
      [x + 16, 132, z], [x + 7, 132, z]], 1.43, gold)
  }

  function folded(x, y, z, width, colors) {
    shelf.rest(x, z, width * .5, width * .26, true)
    let h = y
    for (const ink of colors) {
      const size = 7 + rand() * 5
      const w = width * (.94 + rand() * .11)
      const angle = (rand() - .5) * .25
      const at = x + rand() * 6
      const center = [at, h + size * .5, z]
      block(center, [w, size, width * .54], ink, 3.24, linen, angle)
      if (width > 130) {
        const point = (u, v) => [at + u * Math.cos(angle) + v * Math.sin(angle),
          h + size + .06, z - u * Math.sin(angle) + v * Math.cos(angle)]
        for (const fraction of [.33, .367]) {
          const u = fraction * w
          const v = width * .239
          wire([point(u, -v), point(u - .54, 0), point(u, v)], .75, flax, cotton)
        }
      }
      h += size - .19
    }
    return h
  }

  function shears(x, y, z, angle) {
    shelf.rest(x, z, 56, 5, true)
    const place = (s, h, t) => [x + Math.cos(angle) * s - Math.sin(angle) * t,
      y + h, z + Math.sin(angle) * s + Math.cos(angle) * t]
    for (const side of [1, -1]) {
      const points = []
      for (let j = 0; j < 20; j++) {
        const t = tau * j / 20
        points.push(place(-39 + 16 * Math.cos(t), 2.15, side * (14 + 10.3 * Math.sin(t))))
      }
      wire(points, 2.08, gold, brass, true)
      const heel = place(-27, 2.08, 7.9 * side)
      const pin = place(0, 2.18 + .53 * side, 0)
      wire([heel, place(-18, 2.14, 7.6 * side), place(-5, 2.17, .7 * side), pin], 2.74, gold)
      const height = 2.18 + .91 * side
      const tip = place(67, height - .38, -10.3 * side)
      const edge = place(-2, height, 4.22 * side)
      const spine = place(-1.5, height + 1.21, 1.64 * side)
      const heelPlate = place(-2.14, height, -4.36 * side)
      facet(edge, spine, tip, 0xede2c6)
      facet(spine, heelPlate, tip, 0x938a7d)
      rod(heelPlate, tip, .41, 0xc0b49d, steel)
    }
    bead(place(0, 3.21, 0), [4.13, 2.66], gold, brass)
    rod(place(-1.63, 5.8, 1.78), place(1.63, 5.8, -1.78), .43, 0x42251c, 0)
  }

  // Tall objects sit beyond the entire orbit. Short ones stay on the low
  // shelves outside the ruler, so they can never stand in front of a boot.
  // Group tools by their place on the shelves. A close view can then cull
  // whole clusters of threads and pins before they reach the graphics card.
  lamp(96, -428, 1)
  groups.push(build())
  lamp(-288, 440, -1)
  groups.push(build())
  drawers(-94, -28, -470, 240, 4, 2, 83, 1)
  groups.push(build())
  bobbin(-323, -28, -431, 38, 127, 0x753731)
  bobbin(-346, -28, -379, 23, 74, jade)
  bobbin(-264, -28, -398, 28, 88, 0xc79656)
  groups.push(build())
  bobbin(-25, -28, -382, 29, 73, 0x2e6960)
  bobbin(139, -28, -405, 36, 101, 0xe0b571)
  folded(-156, -28, -368, 111, [jade, 0x3d3743, 0x526d6e])
  groups.push(build())
  const h = drawers(268, -28, -407, 145, 2, 3, 76, 1)
  cushion(238, -28 + h, -411, 35)
  bobbin(304, -28 + h, -401, 18, 51, 0x7c2e28)
  groups.push(build())
  cushion(-438, -28, -389, 50)
  groups.push(build())
  folded(441, -28, -409, 124, [jade, flax, 0x77352e, walnut, 0x33454f])
  groups.push(build())
  bobbin(-194, -28, 405, 32, 112, 0x385359)
  cushion(-85, -28, 438, 49)
  groups.push(build())
  const top = folded(71, -28, 400, 137, [walnut, 0x29504e, 0xad7640, 0x375359])
  bobbin(93, top, 399, 22, 62, 0xc89153)
  drawers(256, -28, 416, 173, 3, 3, 79, -1)
  bobbin(188, 58, 409, 18, 52, 0x953934)
  bobbin(359, -28, 402, 33, 87, jade)
  groups.push(build())
  bobbin(-446, -28, 403, 42, 108, 0xb46139)
  groups.push(build())
  for (const side of [-1, 1]) {
    bobbin(side * 597, 0, side * 54, 28, 82, 0x517777)
    bobbin(side * 688, 0, -side * 61, 34, 106, 0x7c362c)
    drawers(side * 621, -28, -193, 134, 2, 3, 82, 1)
    cushion(side * 618, -28, 162, 45)
    folded(side * 491, -28, side * 219, 150, [0x333443, jade, 0x814434])
    groups.push(build())
  }

  shears(-79, -28, -108, .196)
  shears(147, -28, 135, 2.72)
  const blue = folded(112, -28, -155, 153, [0x206062])
  const red = folded(-188, -28, 141, 138, [0x793430])
  for (const [x, y, z] of [[83, blue, -149], [-163, red, 138]]) {
    form([x, y, z], [[.02, 0], [16, 0], [16, 1.9], [14.6, 2.8], [.02, 2.8]], maple)
    form([x, y + 2.8, z], [[12, 0], [12, .27], [11, .52], [3.5, .52], [3.5, 0]], flax, ivory)
    form([x, y + 2.8, z], [[3.6, 0], [3, .28], [.02, .26]], 0x361e15)
    wire([[x-8,y+3,z-12], [x-22,y+.64,z-9], [x-25,y+.8,z+7],
      [x-16,y+.7,z+14], [x-7,y+.56,z+27]], .62, flax, cotton)
  }
  groups.push(build())
  const shade = notions({ form, wire, rod, bead })
  groups.push(build())
  return { groups, shade, shelf: shelf.shade }
}
