// Objects on the board stay low. Leave the front rail and the walking lane
// clear. Bake contact on the same board coordinates as the thread and buttons.
import { CatmullRomCurve3, DataTexture, LinearFilter, LinearMipmapLinearFilter,
  RedFormat, Vector3 } from 'three'
import { brass, cotton, enamel, ivory, steel } from './carving.mjs'

export function notions({ form, wire, rod, bead }) {
  const w = 2048
  const h = 160
  const shade = new Uint8ClampedArray(w * h)
  const scale = 4
  function stamp(x, z, r, opacity) {
    const a = (x + 256) * scale
    const b = (z + 68) * scale
    const size = scale * r
    for (let i = Math.floor(a - size); i < a + size + 1; i++) {
      for (let j = Math.floor(b - size); j < b + size + 1; j++) {
        if (i < 0 || i >= w || j < 0 || j >= h) continue
        const s = ((i - a) ** 2 + (j - b) ** 2) / (size * size)
        if (s < 1) shade[j * w + i] += opacity * (1 - s) ** 2
      }
    }
  }

  function cord(points, width, color) {
    wire(points, width, color, cotton, false, points.length * 8)
    const line = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    const path = line.getPoints(Math.ceil(line.getLength() * 3))
    for (const p of path) stamp(p.x - .04, p.z - .14, width * 3.6, 42 / (1 + p.y))
  }

  function button(x, z, r, color, spin) {
    const at = [x, .012, z]
    const kind = color === 0xe6cfa3 ? ivory : enamel
    form(at, [[.01, 0], [r * .9, 0], [r, .48], [r, 1.37],
      [r - .33, 1.72], [r - .77, 1.84], [r - 1.19, 1.69],
      [r - 1.54, 1.06], [r * .43, .91], [.01, .9]], color, kind)
    if (r > 6) {
      form(at, [[r - .61, 1.78], [r - .68, 1.91], [r - .91, 1.9], [r - .96, 1.76]],
        0xc98a36, brass)
    }
    for (let i = 0; i < 4; i++) {
      const a = spin + i * Math.PI / 2
      const dx = r * .32 * Math.cos(a)
      const dz = r * .32 * Math.sin(a)
      form([x + dx, .93, z + dz],
        [[.72, .02], [.56, .14], [.48, .15], [.48, -.11]], color, kind, 14)
      bead([x + dx, .98, z + dz], [.52, .069], 0x2b1a16, 0, 10)
    }
    stamp(x - .7, z - .94, r + 6.7, 141)
    stamp(x, z, r + 2.94, 215)
  }

  function pin(x, z, tilt, color) {
    const end = [x, 1.04, z]
    const start = [x + Math.cos(tilt) * 26, .17, z + Math.sin(tilt) * 26]
    rod(start, end, .154, 0xd5cfc5, steel)
    bead(end, [1.13, 1.08], color, enamel)
    stamp(x, z, 2.8, 141)
    for (let j = 0; j < 55; j++) {
      const d = j / 55
      stamp(x + d * (start[0] - x), z + d * (start[2] - z), 1.16, 19)
    }
  }

  button(-182, -41, 5.42, 0x397273, 1.54)
  button(-164, -46.6, 6.74, 0xe6cfa3, .79)
  button(-74.2, -47, 6.13, 0x622627, .19)
  button(-61.75, -50, 5.08, 0xe6cfa3, 1.21)
  button(49, -49, 7.21, 0x1e585b, 1.3)
  button(66, -42, 5.04, 0xba6344, 1.21)
  button(201, -52, 6.79, 0xe6cfa3, .74)
  pin(-126, -54, .51, 0xf7c068)
  pin(73, -39, -.34, 0xdb462a)
  pin(167, -51, .33, 0x47877c)
  cord([[-158,.33,-36], [-144,.44,-33], [-122,.38,-44], [-106,.24,-54],
    [-95,.29,-57], [-91,.36,-52], [-100,.47,-48], [-101,.67,-54],
    [-114,.42,-61], [-132,.29,-59], [-156,.37,-54]], .254, 0x9f2f21)
  cord([[-83,.3,-36], [-70,.34,-35], [-53,.47,-43], [-48,.36,-55],
    [-55,.23,-61], [-59,.46,-58], [-50,.92,-51], [-38,.58,-54], [-18,.3,-59]],
    .221, 0xd19e51)
  cord([[18,.26,-46], [26,.53,-54], [47,.44,-61], [68,.31,-56],
    [85,.24,-55], [104,.46,-48], [120,.65,-42], [132,.35,-49], [146,.26,-47]],
    .26, 0x8c2920)

  const map = new DataTexture(new Uint8Array(shade.buffer), w, h, RedFormat)
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
