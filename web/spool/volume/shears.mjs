// The two steel jaws have genuinely different bevels. Below the shanks,
// broad brass bows turn back on themselves around the finger holes.
import { finish as f, turn } from './form.mjs'

const brass = 0xd89543
const gilt = 0xf6b567
const bronze = 0x99512c
const steel = 0xafbec8

function edge(m, s, y) {
  // Width grows toward the pivot. Start at the cutting edge and roll the
  // spine over into the narrow underside.
  const cross = [[0, .11], [.05, .17], [.21, .47], [.25, .49], [.86, .63],
    [.94, .62], [1, .49], [1, .04], [.93, .0], [.05, .0], [0, .11]]
  const shade = [.72,1.13,1.11,.7,.91,.76,1,.78,.72,.48,.55]
  const plan = (t, k) => {
    const x = -43.3 + 44.18 * t
    const [v, h] = cross[k]
    const swell = .24 + .76 * Math.sqrt(t)
    const inside = -1.05 + .92 * t - .38 * t * t
    const width = .066 + (5.8 - 2.21 * t) * Math.pow(t, .74)
    const spread = 4.136 * (1 - t) - 1.76 * t * t
    const z = spread + width * v + inside
    return [x, y + h * swell + .094 * t, s * z, shade[k]]
  }
  m.grid(23, cross.length, false, steel, f.steel,
    (i, j) => plan(i / 22, j), s < 0)
  const grind = [0,.07,.32,.69,.92].map(t => plan(t,1))
  m.line(grind, .042, 0xe9f8fc, f.steel, false, 21, 6)
}

function pivot(m) {
  m.lathe([[2.98,.18,.42],[3.2,.32],[3.21,1.84],[3.12,2.07],
    [2.71,2.21],[2.38,2.15,.68],[2.24,1.95,.3],[.003,1.92,.34]], brass, f.brass)
  m.lathe([[2.21,1.99,.52],[2.14,2.23],[1.87,2.42],
    [1.11,2.55],[.002,2.58]], 0xb7783e, f.brass)
  m.rod([-1.49,2.426,-1.16],[1.49,2.426,1.16],.147,0x512919,f.ink,8)
  m.rod([-.89,2.528,-.68],[.89,2.528,.68],.115,0x331a15,f.ink,8)
}

function handle(m, s, y) {
  const u = 24.16
  const v = s * 8.21
  const rx = 10.51
  const rz = 6.82
  const center = 1.15 + s * .121
  const cross = [[1.55,0], [1.52,.35], [1.31,.68], [1.06,.82], [.88,.79],
    [.71,.86],[.47,.94],[-.34,.95],[-.87,.82],[-1.21,.57],[-1.39,.23],
    [-1.42,-.12],[-1.29,-.59],[-.89,-.83],[-.49,-.89],[.78,-.91],[1.26,-.72],
    [1.55,-.34],[1.55,0]]
  const loop = (a, r, h) => {
    const c = Math.cos(a), b = Math.sin(a)
    const x = c / rx, z = b / rz
    const l = Math.hypot(x,z)
    return [u + rx * c + r * x / l, center + h,
      v + rz * b + r * z / l, .96 + .14 * h]
  }
  m.grid(72, cross.length, true, brass, f.brass,
    (i,j) => loop(i / 72 * turn, ...cross[j]))
  m.line(Array.from({length:40}, (_,i) => loop(i / 40 * turn, .86,.806)),
    .072, bronze, f.brass, true, 84, 6)
  // Eased rail between the stem and the bowl. Taper the waist toward
  // the change of direction and let each half meet the screw separately.
  const path = [[-.85,2.59,-.51], [1.71,2.04,-.41], [3.78,1.6,.32],
    [5.97,1.22,1.31], [8.69,1.06,2.09], [10.43,1.26,2.7],
    [12.41,1.17,3.63], [13.75,1.54,5.22], [14.65,1.4,7.95]]
  m.grid(path.length, 13, false, brass, f.brass, (i,j) => {
    const [x, width, z] = path[i]
    const t = i / (path.length - 1)
    const b = j / 12 * turn
    const c = Math.cos(b), k = Math.sin(b)
    return [x, y * (1-t) + center * t + (.46 + t * .37) * c,
      s * (z + width * k), .92 + .17 * c]
  }, s < 0)
  m.line(path.slice(1).map(([x,w,z],i) => {
    const t = (i + 1) / 8
    return [x, y * (1-t) + center * t + .37 + t * .37, s * (z + w * .42)]
  }), .13, bronze, f.brass)
  for (let i = 2; i <= 6; i++) {
    const [x,w,z] = path[i]
    const t = i / 8
    const h = y * (1-t) + center * t + .49 + t * .35
    m.bead([x,h,s * (z - .22 * w)], [.263,.17,.263], gilt, f.brass, 10)
  }
}

export function shears(m) {
  m.at(31, 0, 50.3, -.058)
  edge(m, 1, .19)
  edge(m, -1, .968)
  handle(m, -1, .55)
  handle(m, 1, 1.49)
  pivot(m)
}
