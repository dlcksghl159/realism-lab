/** A copyist's study. The small objects all share the same units and desk surface. */
import { Workshop, swatch, stream, polar, vec, up, axes, tau } from './turnery.mjs'

const { sin, cos, PI } = Math
const desk = -256
const wood = swatch('73361c', 0.12, 42, 1)
const aged = swatch('54241b', 0.095, 39, 1)
const oak = swatch('452523', 0.06, 30, 2)
const pale = swatch('b27340', 0.115, 43, 2)
const bamboo = swatch('c27b42', 0.085, 38, 2)
const lacquer = swatch('351318', 0.4, 110, 2)
const metal = swatch('302524', 0.38, 118, 4)
const brass = swatch('db9841', 0.83, 103, 4)
const chalk = swatch('dab480', 0.033, 29, 5)
const ink = swatch('1b1013', 0.086, 32)
const hair = swatch('edc493', 0.04, 21, 5)
const cobalt = swatch('1e4654', 0.16, 65, 3)
const cream = swatch('b4c5a9', 0.36, 75, 3)
const celadon = swatch('537b63', 0.46, 63, 3)
const red = swatch('991f12', 0.38, 106, 3)
const bark = swatch('50221b', 0.072, 43, 6)
const leaves = [swatch('213733', 0.22, 35), swatch('36462b', 0.13, 34)]
const pollen = swatch('f6a941', 0.07, 34)
const petals = ['a61820', 'b11e12', 'e35235', 'c53b2c', 'ce3328']
  .map((c) => swatch(c, 0.078, 28, 5))
const glints = ['84d1dd', 'aedbea', 'ff9b44', 'ffde91'].map((c) => swatch(c, 1, 1, 9))

function windowWall(w) {
  w.seat = -3
  const plaster = swatch('244047', 0.014, 14, 6)
  w.block([670, 903, 206], [995, 31, 1520], plaster)
  w.block([0, 803, 444], [1790, 96, 88], aged, 3)
  for (const x of [-760, -429, -95, 223]) w.block([x, 755, 155], [36, 43, 1240], oak, 1.8)
  for (let i = 0; i < 18; i++) w.block([-765 + i * 55, 810, 140], [6, 9, 1170], oak)
  for (let i = 0; i < 8; i++) {
    const h = -297 + 101 * i
    w.block([-260, 803, h], [978, 11, 7.5], aged)
    if (i !== 1 && i !== 5) continue
    for (let x = -687; x <= 202; x += 110) {
      w.block([x, 801, h + 32], [39, 9, 5], wood)
      for (const k of [-17, 17]) w.block([x + k, 801, h + 17], [5, 9, 33], oak)
    }
  }
  const pane = swatch('416980', 0, 1, 7)
  for (const x of [-600, -261]) w.block([x, 843, 135], [329, 5, 1180], pane)
  // Continue the stage beyond the limits of the film for a walk around the shade.
  w.seat = -1
  w.block([0, 1640, 0], [3600, 50, 3400], swatch('274765', 0, 1, 8))
  w.block([0, -1660, 0], [3600, 12, 3400], plaster)
  for (const side of [-1, 1]) {
    w.block([side * 1650, 0, 0], [24, 3320, 3400], plaster)
    for (let i = -5; i <= 5; i++) {
      w.block([side * 1420, i * 225, 10], [48, 32, 2180], oak)
      if (i > -3 && i < 3 && side < 0) {
        w.block([side * 1460, i * 225, 129], [6, 220, 930], pane)
      }
    }
    for (let i = 0; i < 12; i++) w.block([side * 1430, 0, 98 * i - 430], [13, 2520, 16], aged)
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 198
    w.block([x, -1390, 40], [21, 25, 1400], oak)
    if (i < -1 || i > 2) w.block([x + 98, -1410, 70], [187, 4, 940], pane)
  }
  for (let i = -4; i <= 5; i++) w.block([0, -1380, i * 109], [2620, 12, 16], aged)
  w.block([0, 0, -1180], [3400, 3400, 25], aged)
  w.block([0, 0, 1440], [3400, 3400, 25], oak)
}

function vase(w, base, s, mat) {
  const outline = [
    [1, 0], [28, 0], [30, 1], [30, 6], [34, 8], [41, 17], [48, 34], [50, 53],
    [48, 69], [45, 78], [39, 88], [32, 95], [26, 99], [22, 104], [19, 110],
    [18, 119], [19, 126], [21, 131], [24, 132], [24, 134], [21, 136], [16, 136],
    [15, 133], [14, 115], [17, 102], [24, 84], [29, 60], [0, 31],
  ]
  w.lathe(base, outline.map(([r, z]) => [s * r, s * z]), mat, 56)
  for (const [r, z, t, band] of [
    [23.14, 132, 1, brass], [20, 108, 0.64, cobalt], [19.37, 110, 0.37, cobalt],
    [47.8, 69, 0.7, cobalt], [48.3, 66, 0.33, cobalt], [31, 7, 0.94, brass],
  ]) w.hoop(vec(base).addScaledVector(up, z * s), r * s, t * s, band, 48, up, 5)
}

function shelves(w, rnd) {
  w.seat = -3
  for (const x of [254, 627]) w.block([x, 538, -30], [37, 64, 602], oak, 1.8)
  for (const z of [-172, 16, 233]) w.block([450, 607, z], [576, 209, 26], aged, 2.2)
  for (const x of [312, 426, 539]) {
    w.block([x, 623, -79], [111, 201, 153], aged, 1.17)
    w.block([x, 520, -68], [24, 4, 32], metal, 1.52)
    w.drop([x, 514, -68], [5, 7, 5], brass)
  }
  for (let i = 0; i < 9; i++) {
    const x = 507 + i * 16
    w.block([x, rnd(527, 555), 88], [15, 106, rnd(106, 139)], [oak, cobalt, lacquer, chalk][i % 4], 0.65)
    w.block([x, 488, 81], [9, 1, 62], chalk)
  }
  vase(w, [494, 501, 246], 1.15, lacquer)
  vase(w, [307, 588, 29], 1.02, cream)
  vase(w, [435, 581, 29], 0.77, cobalt)
  for (const [x, y, h] of [[296, 500, 150], [361, 477, 103], [458, 454, 172]]) {
    w.rod([x, y, 250], [x, y, 250 + h], 4, brass)
    w.drop([x, y, 250 + h], [6, 6, 14], glints[3])
  }
}

function blossom(w, rnd, at, size) {
  const choose = () => petals[Math.floor(rnd(0, petals.length))]
  const p = vec(at)
  w.drop(p, [size * 0.41, size * 0.36, size * 0.39], choose())
  if (size < 8) return
  const [u, v, n] = axes([rnd(-0.63, 0.55), -1, rnd(-0.12, 0.82)])
  for (let k = 0; k < 7; k++) {
    const a = tau * k / 7 + rnd(-0.11, 0.17)
    const direction = u.clone().multiplyScalar(cos(a)).addScaledVector(v, sin(a))
    const rim = p.clone().addScaledVector(direction, size * 0.46).addScaledVector(n, size * rnd(-0.13, 0.17))
    const heading = direction.addScaledVector(n, rnd(0.02, 0.42)).normalize()
    const edge = heading.clone().cross(n).normalize()
    const radial = heading.clone().cross(edge)
    w.drop(rim, [size * 0.34, size * 0.12, size * 0.62], choose(), 10, up, [edge, radial, heading])
  }
  for (let i = 0; i < 8; i++) {
    const head = p.clone().addScaledVector(n, rnd(0.38, 0.5) * size)
      .addScaledVector(u, rnd(-0.21, 0.21) * size).addScaledVector(v, rnd(-0.21, 0.21) * size)
    w.drop(head, size * 0.063, pollen, 6)
  }
}

function garden(w, rnd) {
  w.seat = -4
  vase(w, [-303, 63, desk], 1.31, celadon)
  function sprig(knots, width, flowers = true) {
    const line = []
    for (let k = 0; k + 1 < knots.length; k++) {
      const a = vec(knots[k]), b = vec(knots[k + 1])
      for (let i = 0; i < 5; i++) {
        const q = a.clone().lerp(b, i / 5)
        if (i) q.add(vec([rnd(-0.77, 0.77), rnd(-0.94, 0.94), rnd(-0.71, 0.71)]))
        line.push([...q.toArray(), (1 - k / knots.length) * rnd(0.92, 1.27)])
      }
    }
    line.push([...knots.at(-1), 0.1])
    w.tube(line, width, bark, 8)
    if (!flowers) return
    blossom(w, rnd, knots.at(-1), rnd(6, 12))
    for (const knot of knots.slice(1, -1)) {
      const d = vec([rnd(-1, 1), rnd(-1, 0.78), rnd(-0.13, 1.6)]).normalize()
      const flower = vec(knot).addScaledVector(d, rnd(7.6, 14))
      w.rod(knot, flower, 0.74, bark, 6)
      blossom(w, rnd, flower, rnd(4.8, 14))
      for (const green of leaves) {
        const length = rnd(14, 25)
        const direction = vec([rnd(-1, 1), rnd(-1, 1), rnd(-0.22, 0.65)]).normalize()
        const p = vec(knot).addScaledVector(direction, length)
        w.drop(p, [length * 0.29, 1.5, length], green, 12, direction)
      }
    }
  }
  sprig([[-301,58,-134],[-301,45,-51],[-330,69,-6],[-346,54,38],[-382,47,74],[-399,36,141],[-472,68,195]], 5.6, false)
  sprig([[-330,69,-6],[-333,53,47],[-292,62,137],[-312,58,166],[-301,46,225]], 3.7)
  sprig([[-292,62,137],[-260,42,158],[-208,60,162],[-165,55,214]], 1.6)
  sprig([[-345,54,38],[-360,10,102],[-344,-1,144]], 2.28)
  sprig([[-315,58,-29],[-288,54,9],[-236,32,20],[-219,8,42]], 2.01)
  sprig([[-294,52,-111],[-284,55,-67],[-272,44,-31],[-243,35,-15],[-194,14,-18],[-154,38,1]], 2.83)
  sprig([[-346,54,38],[-402,17,23],[-438,29,47]], 2.4)
  sprig([[-399,36,141],[-378,54,214],[-397,32,266]], 2.2)
}

function brush(w, start, end, r, paint, hairs) {
  const direction = vec(end).sub(vec(start)).normalize()
  const tip = (offset) => vec(end).addScaledVector(direction, offset)
  w.rod(start, end, r, paint, 15)
  for (const [offset, length, size, mat] of [
    [-5, 18, 1.04, lacquer], [-12, 0.7, 1.1, brass], [1, 0.68, 1.09, brass], [4.5, 2.6, 1.06, metal],
  ]) w.rod(tip(offset), tip(offset + length), r * size, mat, 14)
  w.lathe(end, [[r * 0.83, 4], [r * 0.96, r + 6], [r * 0.85, 6 + 2 * r],
    [r * 0.54, 7 + 3.3 * r], [r * 0.09, 7 + 6 * r]], hairs, 16, false, direction)
  w.lathe(end, [[r * 0.57, 7 + 3.28 * r], [r * 0.35, 7 + 4.52 * r],
    [0, 7 + r * 6.4]], ink, 14, false, direction)
}

function tools(w, rnd) {
  w.seat = -5
  const cup = [302, 103, desk]
  w.turned([302, 103, desk + 52], 38, 104, bamboo, 4, 2.4)
  for (let i = 0; i < 34; i++) {
    const a = tau * i / 34
    w.block(polar(37, a, 52, cup), [6, 3, 96], rnd() < 0.67 ? pale : bamboo, 1.1, a)
  }
  for (const z of [8, 88, 93]) w.hoop([302, 103, desk + z], 39, 1.31, metal, 64)
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.4, r = rnd(3.25, 6.5)
    const tip = polar(rnd(22, 75), angle, rnd(142, 261), cup)
    brush(w, polar(12, angle + PI, 8, cup), tip, r, [bamboo, pale, metal, lacquer][i % 4], hair)
  }
  for (const [x, y, r] of [[159, -19, 37], [358, -81, 44]]) {
    w.turned([x, y, desk + 7], r, 14, cream, 5, 2.8)
    w.hoop([x, y, desk + 11.15], r, 0.57, cobalt, 64)
    w.turned([x, y, desk + 11], r - 3, 5, r === 37 ? swatch('d33116', 0.1, 17, 6) : ink)
  }
  w.block([223, 8, desk + 22], [25, 25, 44], red, 2.26, -0.39)
  w.drop([223, 8, desk + 50], 10, red, 18)
  w.block([240, -146, desk + 8], [44, 54, 16], cream, 4.2)
  brush(w, [392, -129, desk + 5], [138, -152, desk + 28], 5, lacquer, hair)
  brush(w, [453, -122, desk + 5], [173, -133, desk + 25], 4.7, pale, ink)
  for (let i = 0; i < 4; i++) {
    const x = 253 + i * 3, y = 272 - i * 4, z = desk + 11 + i * 22
    const a = rnd(-0.3, -0.1)
    w.block([x, y, z], [191, 124, 20.5], chalk, 1.42, a)
    for (const k of [-1, 1]) w.block([x, y, z + k * 10.3], [195, 126, 1.3], cobalt, 0.48, a)
  }
}

function desktop(w, rnd) {
  w.seat = -2
  for (let i = 0; i < 12; i++) {
    const y = -523 + 106 * i
    w.block([rnd(-1.2, 1.2), y, desk - 18 + rnd(-0.16, 0.16)],
      [1730, 105, 36], [0, 3, 5, 9].includes(i) ? aged : wood, 1.33)
    for (const x of [-386, 399]) w.turned([x + rnd(-2, 2), y - 30, desk - 0.34], 2.42, 0.5, metal, 0, 0.1, 18)
    for (let k = 0; k < 9; k++) {
      const x = rnd(-477, 495), v = y + rnd(-50, 50)
      w.tube([[x, v, desk + 0.055, 0.2], [x + rnd(4, 20), v + 0.13, desk + 0.055],
        [x + rnd(22, 67), v - 0.13, desk + 0.055, 0.2]], 0.14, oak, 3)
    }
  }
  for (const x of [-817, 817]) {
    w.block([x, 60, desk - 75], [48, 1238, 78], aged, 2.1)
    for (const y of [-486, 585]) w.block([x, y, desk - 461], [67, 68, 865], oak, 4)
  }
  for (let i = 0; i < 29; i++) {
    const x = (i % 2 ? -216 : 136) + rnd(-76, 75), y = rnd(-217, 120)
    const a = rnd(0, tau)
    w.drop([x, y, desk + rnd(0.44, 1)], [rnd(2, 5.4), rnd(4, 9), 0.8],
      petals[i % 5], 8, up, [vec([cos(a), sin(a), 0]), vec([-sin(a), cos(a), 0]), up])
  }
  const axis = vec([1, -0.3, 0]).normalize(), side = vec([0.3, 1, 0]).normalize()
  for (const h of [0, 1]) {
    for (let i = 0; i < 3 - h; i++) {
      const p = vec([-223, -105, desk + 16.2 + h * 27.72])
        .addScaledVector(side, (i - (3 - h) / 2) * 32).addScaledVector(axis, rnd(-23, 17))
      w.turned(p, 16, 243, chalk, 10, 0.24, 40, axis)
      for (const s of [-1, 1]) {
        w.hoop(p.clone().addScaledVector(axis, 71 * s), 16.3, 1.07, oak, 36, axis, 5)
        for (let k = 0; k < 4; k++) {
          w.hoop(p.clone().addScaledVector(axis, s * 121.5), 7.2 + 2.5 * k, 0.13, bamboo, 28, axis, 4)
        }
      }
    }
  }
}

export function studio() {
  const w = new Workshop()
  garden(w, stream(252))
  tools(w, stream(93))
  desktop(w, stream(296))
  shelves(w, stream(67))
  windowWall(w)
  return w.geometry()
}
