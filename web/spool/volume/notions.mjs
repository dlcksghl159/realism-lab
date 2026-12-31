import { finish as f, turn } from './form.mjs'

const navy = 0x142a3d
const copper = 0xbf7141
const gilt = 0xf2ad58
const cream = 0xeed6a3

function button(m, r, color, material = f.enamel) {
  const h = r * .38
  const profile = [
    [.67,.0,.53],[.87,.05,.64],[.98,.28],[1,.51],[.989,.69],[.964,.8],
    [.93,.94],[.857,1.],[.8,.98],[.78,.9,.71],[.736,.72,.83],
    [.61,.71],[.14,.73],[.0001,.73]
  ]
  m.lathe(profile.map(([a,b,c]) => [a*r,b*h,c]), color, material)
  const hole = r * .127
  for (const u of [-1, 1]) {
    for (const v of [-1, 1]) {
      const point = [u * r * .224, .73 * h, v * r * .224]
      m.lathe([[hole + .16,-.11],[hole + .11,.056,.72],[hole,.093,.48],
        [hole * .91,.055,.27],[hole * .79,.043,.13]], color, material, 21, point)
      m.lathe([[hole * .92,.061],[.001,.065]], 0x211317, f.ink, 18, point)
    }
  }
}

function anchor(m) {
  // Gilt wire set in a flared rim of dark enamel.
  m.lathe([[6.17,.02,.4],[7.06,.19,.7],[7.26,.4],[7.39,1.2],
    [7.3,1.88],[7.08,2.31],[6.79,2.47],[6.49,2.46],[6.28,2.29,.8],
    [6.11,2.08,.61],[5.79,1.97,.34]], copper, f.brass, 64)
  m.lathe([[6.39,1.86,.51],[6.28,2.21],[5.89,2.32],[4.63,2.52],
    [2.13,2.69],[.003,2.73]], navy, f.enamel, 64)
  const point = (x,z) => [x, 2.83 - .012 * (x*x + z*z), z]
  const wire = (path, r) => m.line(path.map(([x,z]) => point(x,z)),
    r, gilt, f.brass, false, 14)
  m.lathe([[1.14,-.04],[1.11,.195],[.89,.32],[.71,.25],[.6,.13],[.56,-.06]],
    gilt, f.brass, 25, point(0,-3.16))
  wire([[0,-2.41],[0,-.61],[0,2.44],[0,4.08]],.314)
  wire([[-2.26,-1.5],[0,-1.54],[2.26,-1.5]],.227)
  for (const s of [-1,1]) {
    wire([[0,3.95],[s*.92,3.25],[s*2.4,2.79],[s*3.38,1.94],[s*3.87,.65]],.348)
    wire([[s*2.74,1.16],[s*3.93,.42],[s*4.46,1.61]],.234)
    m.bead(point(s*2.19,-1.5), [.31,.27,.31],gilt,f.brass,11)
  }
  for (let i = 0; i < 28; i++) {
    const a = turn * i / 28
    m.bead([5.75 * Math.cos(a), 2.38, 5.75 * Math.sin(a)], [.174,.151,.174],gilt,f.brass,8)
  }
}

function needle(m) {
  const steel = 0xe2e9ed
  m.at(-18.16, .48, -55.25, -.192)
  const eye = Array.from({length:24}, (_,i) => {
    const a = i / 24 * turn
    return [1.66 * Math.cos(a), .22 + .217 * Math.cos(a), .59 * Math.sin(a)]
  })
  m.line(eye, .216, steel, f.steel, true, 29, 8)
  m.rod([1.45,.42,0],[23,-.072,0],.411,steel,f.steel,9,.296)
  m.rod([23,-.072,0],[34.2,-.38,0],.296,steel,f.steel,9,.017)
  // The loose tail runs over the eye, the standing part goes underneath.
  const red = 0xcc4231
  m.line([[14.2,.028,8.49],[9.92,-.289,7.24],[5.31,-.256,6.56],[1.51,-.293,3.78],
    [.14,-.26,1.38],[.09,-.117,.12],[.25,.49,-.21],[.75,.823,-.64],
    [3.41,.27,-2.67],[6.15,-.244,-5.38],[7.11,-.314,-13.54],
    [12.12,-.311,-20.86],[21.65,-.285,-21.22],[23.33,-.312,-16.21],
    [17.64,-.32,-10.78],[9.62,-.25,-11.04],[5.12,-.095,-15.82],
    [8.27,-.32,-23.76],[18.34,-.325,-28.15],[29.17,-.303,-27.38],
    [36.89,-.29,-20.51],[42.18,-.31,-21.65]], .172, red, f.cord, false, 89)
}

// A tapered thimble lies on its side. The dents are turned into its wall
// and are staggered by half a cell on alternate rows.
function thimble(m) {
  m.at(-8.72, 9.64, -77.07, -.795, 1.687)
  const brass = 0xcb8e43
  const facets = 144
  const pit = (x,y) => {
    const distance = Math.hypot(x,y)
    return distance >= 1 ? 0 : (1 - distance * distance) ** 2
  }
  m.grid(facets, 51, true, brass, f.brass, (i,j) => {
    const a = i / facets * turn
    const y = 3.29 + j / 50 * 13.26
    const k = Math.floor(j / 10)
    const c = pit(((i + 4 * (k % 2)) % 8 - 4) / 3.09, (j % 10 - 5) / 4.)
    const r = 9.04 - y * .097 - .63 * c
    return [r * Math.cos(a), y, r * Math.sin(a), .96 - .55 * c]
  })
  m.lathe([[8.11, .16,.86],[8.42,.012],[9.08,.055],[9.51,.26],[9.66,.59],
    [9.58,.9],[9.36,1.14],[9.02,1.21],[8.93,1.31,.61],[8.81,1.68],
    [8.74,2.03],[8.94,2.14],[9.02,2.26],[8.96,2.41],[8.82,2.52],
    [8.75,2.67,.52],[8.73,2.79],[8.91,2.95],[8.96,3.2],[8.74,3.61]], brass,f.brass,78)
  m.lathe([[7.41,16.54],[7.33,16.92],[7.19,17.23],[7.01,17.54],[6.71,17.69],
    [5.71,17.83],[.002,17.97]], brass,f.brass,78)
  m.lathe([[.002,16.91,.23],[6.76,16.82,.13],[7.41,7.03,.26],
    [7.88,.88,.78],[8.07,.32],[8.32,.02]], 0x633018,f.brass,78)
}

export function notions(m) {
  m.at(-53.75, 2.28, 58.53, -.414)
  anchor(m)
  m.at(-37.66, 2.26, 60.73, .43)
  button(m, 6.35, cream, f.pearl)
  m.at(-66.78, 1.18, 50.16, .95)
  button(m, 4.82, 0x943625)
  m.at(-24.43, 1.16, 59.52, .73)
  button(m, 4.47, 0x246761)
  needle(m)
  thimble(m)

  m.at(21.33, .03, -60.42, .371)
  button(m, 6.03, 0xd4a570, f.pearl)
  m.at(18.35, .03, -73.94, -.72)
  button(m, 4.81, 0x1f5650)
  m.at(30.31, .03, -70.26, .119)
  button(m, 5.04, 0x85372c)
}
