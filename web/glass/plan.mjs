// True plan view. Drawing coordinates are [x, -z], in metres throughout.
// The nursery and measuring floor are static. The wheel treads, crate,
// signs and the actual contact marks are drawn at the display resolution.
import { A, B, GATE, START, angle, clamp, cut, plan } from './motion.mjs'
import { SIGN_Z, signX } from './lens.mjs'

const TAU = 2 * Math.PI
const pine = '#124643', jade = '#22645a', moss = '#364b2c', night = '#102c2a'
const straw = '#ffe6a2', brass = '#b67a32', enamel = '#fcf1c7'
const two = [-1, 1]
function random(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return a + (b - a) * seed / 4294967296
  }
}
function paint(c, fill, ink, width) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (ink) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke()
  }
}
function box(c, x, y, w, h, fill, r = 0, ink, width) {
  c.beginPath()
  if (r && c.roundRect) c.roundRect(x - w / 2, y - h / 2, w, h, r)
  else c.rect(x - w / 2, y - h / 2, w, h)
  paint(c, fill, ink, width)
}
function disc(c, x, y, r, fill, ink, width) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  paint(c, fill, ink, width)
}
function path(c, points, fill, ink, width) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  if (fill) c.closePath()
  paint(c, fill, ink, width)
}
function linear(c, x, y, u, v, ...colors) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function glow(c, x, y, radius, core, edge) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, core)
  g.addColorStop(1, edge)
  disc(c, x, y, radius, g)
}
function diamond(c, x, y, r, fill) {
  path(c, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]], fill)
}
function rosette(c, x, y, r) {
  disc(c, x, y, r, night, '#d6a34b', .018)
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 12; i++) {
    c.rotate(TAU / 12)
    path(c, [[.28*r, 0], [.47*r, -.1*r], [.86*r, 0], [.47*r, .1*r]], i % 2 ? straw : '#de9941')
  }
  disc(c, 0, 0, .21*r, straw)
  c.restore()
}

// The two faces of each folded blade carry slightly different greens.
const blades = [
  ['#103b30', '#204d36'], ['#1c4830', '#356742'], ['#2e653d', '#5b8243'],
  ['#48793c', '#84a442'], ['#628939', '#98bb54'], ['#98b944', '#ccdc6b'],
]
function leaf(c, x, y, a, size, k) {
  const dx = size*Math.cos(a), dy = size*Math.sin(a)
  c.save()
  c.transform(dx, dy, -dy, dx, x, y)
  for (const side of two) {
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(.19, .23*side, .56, .31*side - .09, 1, -.1)
    c.quadraticCurveTo(.56, .019, 0, 0)
    paint(c, blades[k][side < 0 ? 1 : 0])
  }
  if (size > .16) {
    path(c, [[0, 0], [.51, -.018], [.84, -.068]], null, '#f4ed9b7d', .019)
    if (k >= 3 && size > .29) {
      for (const j of [.26, .47]) for (const side of two) {
        path(c, [[j, -.012], [j + .16, -.03 + side*.105]], null, '#f5e28e69', .014)
      }
    }
  }
  c.restore()
}

function orange(c, x, y, r, k, a, yaw = 0) {
  const lightX = r*Math.cos(.93 - yaw), lightY = r*Math.sin(.93 - yaw)
  disc(c, x + .23*lightX, y + .41*lightY, r*1.06, '#36221189')
  const skin = c.createRadialGradient(x - .67*lightX, y - .67*lightY, 0, x, y, r)
  skin.addColorStop(0, '#ffe985')
  skin.addColorStop(.42, k ? '#ffb81c' : '#ff9224')
  skin.addColorStop(1, k ? '#d4620c' : '#b63e0e')
  disc(c, x, y, r, skin, '#7a331e', .072*r)
  disc(c, x - .64*lightX, y - .64*lightY, r*.13, '#fff0a6')
  if (a != null) {
    disc(c, x, y - .24*r, .18*r, moss)
    leaf(c, x, y - .24*r, a, 1.28*r, k ? 3 : 2)
  }
}

function pot(c, r, teal) {
  const clay = linear(c, 0, -r, 0, r, ...(teal ? ['#669477', jade, pine] : ['#d58047', '#bd542e', '#8a3e27']))
  disc(c, 0, 0, r, clay, '#572e2285', .03)
  disc(c, 0, 0, r*.93, null, '#f3c079', .019)
  disc(c, 0, 0, r*.79, '#443120', '#5a3826', .035)
}

// Start with an uneven radial scaffold. Alternate short sprays off each
// stem, reserving the lightest tips for branches on the sunny side.
function crown(c, rnd, x, y, radius, vessel = 0) {
  const stalks = [], leaves = [], fruits = []
  const phase = rnd(0, TAU), count = vessel ? 8 : 11
  for (let i = 0; i < count; i++) {
    const a = phase + (i + rnd(-.18, .18))*TAU/count
    const dx = Math.cos(a), dy = Math.sin(a)
    const len = rnd(.49, .82), arc = rnd(-.22, .22)
    const tone = rnd(-1, 1) - .56*(dx + dy)
    const row = [[0, 0]]
    for (let j = 1; j <= 5; j++) {
      const f = j / 5, d = f*len, side = arc*f*f
      const u = d*dx - side*dy, v = d*dy + side*dx
      row.push([u, v])
      for (const sign of two) {
        const b = a + sign*rnd(.59, 1.5) + 1.3*arc*f
        const light = clamp(Math.floor(.68 + tone + 3.1*f + rnd(-1, .4)), 0, 5)
        leaves.push([u, v, b, rnd(.21, .46), light])
      }
      if (j >= 3 && rnd() < .258) fruits.push([u, v, rnd(.073, .101), rnd() < .51, rnd(-2, 1) + a])
    }
    leaves.push([...row[5], a + 2*arc, rnd(.24, .39), tone > 0 ? 5 : 3])
    stalks.push(row)
  }
  // Let two sprays pass over the trunk so the crown reads as a volume.
  for (const s of two) {
    const u = rnd(-.16, .16), v = s*rnd(-.18, .07)
    for (let i = 0; i < 7; i++) leaves.push([u, v, phase + s*i*1.55, rnd(.17, .41), rnd() > .6 ? 4 : 3])
  }
  const sorted = leaves.sort((a, b) => a[4] - b[4])
  c.save()
  c.translate(x, y)
  glow(c, .22*radius, .29*radius, 1.41*radius, '#071f16b0', '#071f1600')
  if (vessel) {
    c.save()
    c.scale(radius, radius)
    c.translate(.41, .56)
    c.globalAlpha = .19
    for (let i = 0; i < sorted.length; i += 2) {
      const [x, y, a, len] = sorted[i]
      leaf(c, x, y, a, len, 0)
    }
    c.restore()
    pot(c, vessel, vessel < .30)
  }
  c.scale(radius, radius)
  c.translate(-.06, -.08)
  for (const row of stalks) path(c, row, null, '#503a1f', .043)
  for (const item of sorted) leaf(c, ...item)
  for (const item of fruits) orange(c, ...item)
  // A few white blossoms pick out the end of a shoot.
  if (vessel && vessel > .3) {
    for (let i = 0; i < 4; i++) {
      const [u, v] = sorted[sorted.length - 1 - i*6]
      for (let j = 0; j < 5; j++) disc(c, u + .032*Math.cos(TAU*j/5), v + .032*Math.sin(TAU*j/5), .022, '#fff4ce')
      disc(c, u, v, .019, '#eeb12d')
    }
  }
  c.restore()
}

function paving(c, rnd) {
  box(c, 0, 0, 14, 10, '#203d30')
  box(c, 0, 0, 8.3, 10, '#8d673f')
  const marble = random(1020)
  for (let j = -15; j <= 12; j++) {
    const y = .32*j
    for (let i = -4; i < 4; i++) {
      const x = .32*(i + .5)
      const light = (i + j) % 2 === 0
      const tile = light ? ['#e7bc83', '#f3c280', '#f2c889'] : ['#dca069', '#dca467', '#e5ae7a']
      box(c, x, y, .315, .315, tile[Math.floor(3*rnd())])
      box(c, x, y - .151, .296, .011, '#ffecad84')
      box(c, x + .151, y, .013, .297, '#a45d2b41')
      for (let k = 0; k < 6; k++) {
        const px = x + marble(-.105, .105), py = y + marble(-.131, .131)
        path(c, [[px - .024, py], [px, py + .007], [px + marble(.013, .038), py + .016]], null,
          k % 2 ? '#fffed825' : '#94472912', marble(.005, .017))
      }
      if (j % 2 === 0 && i !== -4) diamond(c, x - .16, y - .16, .031, '#655a38')
    }
    for (const s of two) {
      box(c, s*2, y, 1.03, .315, rnd() < .5 ? '#a28454' : '#ab905f')
      box(c, s*1.366, y, .19, .319, '#f1d797')
      diamond(c, s*1.366, y, .08, pine)
      diamond(c, s*1.366, y, .037, '#d8b05d')
    }
  }
  for (const s of two) {
    for (const x of [1.26, 1.475]) {
      box(c, x*s, 0, .064, 10, pine)
      box(c, (x - .014)*s, 0, .009, 10, '#cb9850')
    }
    box(c, s*2.51, 0, .118, 10, '#ccaa75')
    box(c, s*2.47, 0, .018, 10, '#ffe5af')
    box(c, s*3.27, 0, 1.39, 10, '#233e2c')
    for (let i = 0; i < 15; i++) {
      const y = rnd(-4.4, 3.5)
      leaf(c, s*rnd(.93, 1.23), y, rnd(-1.3, 1.3), rnd(.06, .148), i%2 + 3)
    }
  }
}

function nursery(c) {
  const rnd = random(4758)
  paving(c, rnd)
  const shade = random(7275)
  for (const s of two) {
    c.save()
    c.globalAlpha = .41
    for (let j = 0; j < 58; j++) {
      const x = s*shade(2.78, 3.98), y = shade(-4.38, 3.76)
      const a = shade(0, TAU)
      for (let k = 0; k < 6; k++) {
        leaf(c, x, y, a + k*1.07, shade(.19, .52), shade() > .75 ? 1 : 0)
      }
    }
    c.restore()
    for (const y of [-4.1, -2, .22, 2.2, 4]) {
      crown(c, rnd, s*rnd(4.9, 5.55), y, rnd(1.28, 1.76))
    }
    for (const y of [-2.71, .4, 3.24]) crown(c, rnd, s*3.11, y, rnd(1, 1.26))
    box(c, s*4.17, 0, .29, 10, '#173a30')
    box(c, s*4.14, 0, .225, 10, '#45624c')
    box(c, s*4.09, 0, .062, 10, '#be9751')
    box(c, s*4.16, 0, .11, 10, pine)
    for (let j = -2; j <= 2; j++) {
      rosette(c, s*4.1, 2*j, .179)
    }
    for (const y of [-4.14, -1.53, 1.59]) {
      crown(c, rnd, s*2.33, y + .604, rnd(.30, .38), .248)
      crown(c, rnd, s*rnd(1.88, 2), y, rnd(.58, .78), rnd(.326, .421))
    }
  }
  glow(c, -1.7, -2.96, 3.66, '#fff6ab56', '#fff6ab00')
  glow(c, 1.79, 1.3, 2.6, '#fff3aa43', '#fff4b200')
  // Sunlight broken up by the roof glazing.
  c.save()
  c.transform(1, .36, -.24, 1, .27, -.13)
  for (let j = -4; j <= 4; j++) {
    box(c, 0, 2*j, 17, .13, '#26302c38')
    box(c, 0, 2*j + .09, 17, .02, '#27453926')
  }
  for (let i = -8; i <= 8; i++) box(c, .84*i, 0, .052, 16, '#3e482e24')
  c.restore()
  box(c, 0, 0, 14, 10, linear(c, -5, 0, 5, 0, '#021f20bd', '#082b2534', '#ffe9a10d', '#082b2535', '#021f20bd'))
  for (const s of two) {
    box(c, s*.513, 0, .017, 9, '#875125')
    box(c, s*.508, 0, .012, 9, '#fff2bb')
    for (let j = -18; j <= 16; j++) {
      const d = j%4 ? .039 : .091
      box(c, (.514 + d/2)*s, j/4, d, .021, '#aa652d')
      box(c, (.514 + d/2)*s, j/4 - .003, d, .014, '#fff1b6')
    }
  }
}

function gate(c) {
  for (const s of two) {
    c.save()
    c.scale(s, 1)
    box(c, 2.53, .154, 3.68, .507, '#38221960', .106)
    box(c, 2.47, .127, 3.52, .441, '#38221926', .076)
    box(c, 2.41, 0, 3.38, .364, '#0b2925', .031)
    box(c, 2.44, -.009, 3.39, .303, jade)
    box(c, 2.44, -.156, 3.25, .025, '#528572')
    box(c, 2.44, -.003, 3.39, .19, pine)
    for (const y of [-1, 1]) {
      c.beginPath()
      c.moveTo(1.064, y*.168)
      c.quadraticCurveTo(1.34, y*.261, 1.68, y*.168)
      c.quadraticCurveTo(1.41, y*.37, 1.064, y*.435)
      c.closePath()
      paint(c, pine, night, .014)
      c.beginPath()
      c.moveTo(1.105, y*.371)
      c.bezierCurveTo(1.151, y*.252, 1.257, y*.218, 1.428, y*.23)
      paint(c, null, '#d4a452', .019)
    }
    for (const y of [-.131, .119]) {
      box(c, 2.46, y, 3.28, .017, '#dfb466')
    }
    for (const x of [1.24, 2.06, 2.88]) {
      for (let j = 0; j < 7; j++) {
        const d = x + .112*j
        box(c, d, -.01, .072, .2, '#1c5549', .02)
        box(c, d - .021, -.01, .014, .17, '#337260')
      }
      diamond(c, x + .336, -.006, .093, brass)
      diamond(c, x + .336, -.006, .062, pine)
      diamond(c, x + .336, -.006, .022, straw)
    }
    for (const x of [.935, 3.734]) {
      box(c, x, .064, .484, .478, '#31311d64', .097)
      box(c, x, 0, .451, .449, night, .08)
      box(c, x, -.015, .419, .391, linear(c, x, -.21, x, .21, '#3f8170', jade, pine), .066, '#dfb05a', .015)
      rosette(c, x, -.011, .155)
    }
    path(c, [[GATE, 0], [.722, -.144], [.722, .144]], '#724415')
    path(c, [[GATE, 0], [.718, -.118], [.718, .118]], brass)
    path(c, [[GATE, 0], [.715, -.061], [.715, .061]], straw)
    c.restore()
  }
}

function trolley(c, t) {
  glow(c, .072, .096, .818, '#27160cba', '#27160c00')
  box(c, .055, .071, .937, .861, '#38201161', .12)
  for (const side of two) for (const end of two) {
    const x = side*.394, y = end*.241
    const tire = linear(c, x - .07, y, x + .07, y, '#142221', '#485051', '#172524')
    box(c, x, y, .145, .338, tire, .036, night, .018)
    for (let i = 0; i < 6; i++) {
      // The tread follows the top of a rolling tire.
      const p = ((t - START + i*.049) % .294 + .294) % .294
      box(c, x, y + .146 - p, .118, .019, '#071613')
    }
    box(c, side*.466, y, .035, .14, '#253735', .016)
    box(c, side*.474, y, .017, .076, '#bd8a37', .006)
  }
  box(c, 0, 0, .756, .85, night, .084)
  box(c, 0, -.009, .711, .798, '#df9e3d', .066)
  box(c, 0, -.016, .665, .731, jade, .058)
  box(c, 0, -.008, .594, .68, pine, .049)
  for (const x of [-.257, .257]) for (const side of two) {
    disc(c, x, .341*side, .06, brass, '#392b17', .017)
    disc(c, x, .341*side, .04, side < 0 ? '#fff6bc' : '#d44b16')
    disc(c, x - .012, .341*side - .009, .015, '#fff3b6')
  }
  for (let k = -2; k <= 2; k++) {
    box(c, .044*k, .364, .019, .058, night, .006)
    box(c, .044*k, -.364, .019, .064, night, .006)
  }
  disc(c, 0, 0, .318, night)
  disc(c, 0, 0, .283, linear(c, -.2, -.23, .179, .25, straw, brass, '#ebbc5c'))
  for (let j = 0; j < 30; j++) {
    const a = j*TAU/30
    disc(c, .259*Math.cos(a), .259*Math.sin(a), .012, '#835020')
  }
  disc(c, 0, 0, .232, pine, night, .012)
}

// The axes of this local frame rotate clockwise on the page. All paint
// on the crate is clipped to the four actual corners from motion.plan.
function crate(c, t, press) {
  const points = plan(t, press).map(([x, z]) => [x, t - z])
  c.save()
  c.translate(.028, .054)
  path(c, points, '#1e1a1194')
  c.restore()
  c.save()
  path(c, points, '#092d28')
  c.clip()
  const yaw = angle(t, press)
  c.rotate(yaw)
  box(c, 0, 0, 2*A - .021, 2*B - .022, '#6c3914')
  for (const side of two) {
    const y = side*(B - .029)
    box(c, 0, y, 1.152, .041, '#cb782e')
    box(c, 0, y - .012, 1.143, .019, '#ffdf8d')
    for (const x of [-.327, .327]) {
      box(c, x, y, .052, .065, pine, .005)
      box(c, x, y - .004, .031, .047, '#e6b652', .003)
      disc(c, x, y, .009, night)
    }
    box(c, side*.565, 0, .068, .397, '#166150')
    box(c, side*.564, 0, .029, .223, brass)
    box(c, side*.556, 0, .011, .219, straw)
    for (const y of [-.161, .161]) {
      box(c, side*.566, y, .068, .079, '#e6af4e')
      box(c, side*.566, y - .029, .064, .018, straw)
      disc(c, side*.566, y, .014, '#6e4a20')
      disc(c, side*.57, y - .004, .009, enamel)
    }
  }
  const rnd = random(930)
  for (let i = 0; i < 10; i++) for (const j of [-1, 0, 1]) {
    orange(c, (i - 4.5)*.106, j*.106, .051, rnd() > .65, rnd() < .19 ? rnd(0, TAU) : null, yaw)
  }
  for (let i = 0; i < 9; i++) for (const j of [0, 1]) {
    if (i === 0 && j === 1 || i === 7 && !j) continue
    orange(c, (i - 4)*.106, (.5 - j)*.106, .053, rnd() > .35, rnd() < .57 ? rnd(0, TAU) : null, yaw)
  }
  c.restore()
}

function sign(c, x, turn, width, rise = 0) {
  c.save()
  if (rise > 0) {
    box(c, x, -SIGN_Z - rise/2, .057, rise, night)
    box(c, x, -SIGN_Z - rise/2, .022, rise, straw)
    disc(c, x, -SIGN_Z, .049, brass, night, .012)
  }
  c.translate(x, -SIGN_Z - rise)
  c.scale(width, width)
  box(c, .074, .107, 1.11, 1.11, '#38261575', .09)
  box(c, 0, 0, 1.14, 1.14, night, .086)
  box(c, 0, 0, 1.056, 1.056, '#fff0bb', .043)
  box(c, 0, 0, .911, .911, turn ? '#06463e' : '#793317', .036)
  if (turn) {
    path(c, [[-.281, .307], [-.281, -.205], [.061, -.205], [.061, -.331],
      [.361, -.12], [.061, .114], [.061, -.024], [-.092, -.024], [-.092, .307]], enamel)
  } else {
    for (const s of two) box(c, 0, s*.142, .565, .138, enamel, .014)
  }
  c.restore()
}

function threshold(c, section, unit) {
  for (const s of two) {
    const x = s*GATE
    const hit = section && (s > 0 ? section.r >= GATE - 2e-14 : section.l <= -GATE + 2e-14)
    const r = Math.max(.12, unit*4)
    if (hit) {
      glow(c, x, 0, r*2.46, '#ff361784', '#ff2c1d00')
      disc(c, x, 0, r*1.04, null, '#e42b18', r*.63)
      disc(c, x, 0, r*1.04, null, '#ffefad', r*.2)
      for (const dy of two) {
        path(c, [[x - .37*r, dy*1.99*r], [x, dy*1.44*r], [x + .37*r, dy*1.99*r]], null, '#ea351e', r*.34)
      }
      disc(c, x, 0, r*.32, '#f42c16')
      disc(c, x, 0, r*.17, '#fffaaa')
    }
  }
}

// The camera always contains the sign plane and the gate. Reserve more
// floor behind the threshold while the trolley is approaching it.
function camera(t, height) {
  const k = clamp((t - 1.28)/1.72, 0, 1)
  const head = 3.91 + .61*k*k*(3 - 2*k)
  const tail = 1.12 + (Math.hypot(.85*t, .52) - .85*t)/2
  const scale = height / (head + tail)
  return { scale, origin: head*scale }
}

let nurseryCache
function backdrop(c, height) {
  const density = clamp(Math.ceil(height/160)*32, 64, 224)
  if (!nurseryCache || nurseryCache.density !== density) {
    const surface = typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(1, 1) : c.canvas.ownerDocument?.createElement('canvas')
    if (!surface) return null
    surface.width = 14*density
    surface.height = 9*density
    const g = surface.getContext('2d', { alpha: false })
    if (!g) return null
    g.setTransform(density, 0, 0, density, 7*density, 5*density)
    nursery(g)
    gate(g)
    nurseryCache = { surface, density }
  }
  return nurseryCache.surface
}

export function drawPlan(ctx, state, w, h) {
  const { t, press = null, side, turn, repeat } = state
  const { scale, origin } = camera(t, h)
  const c = ctx
  c.save()
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  c.setTransform(scale, 0, 0, scale, w/2, origin)
  const scene = backdrop(c, h)
  if (scene) {
    c.imageSmoothingEnabled = true
    // A bilinear pass suffices near native size. Use a mip level for
    // small canvases that would skip over entire mosaic seams.
    c.imageSmoothingQuality = h < 256 ? 'medium' : 'low'
    c.drawImage(scene, -7, -5, 14, 9)
  }
  else {
    nursery(c)
    gate(c)
  }
  const unit = 1/scale
  box(c, 0, 0, 2*GATE, Math.max(.048, unit*2.6), '#774420')
  box(c, 0, 0, 2*GATE, Math.max(.026, unit*1.3), '#ffe071')
  box(c, 0, -.006, 2*GATE, Math.max(.012, unit*.82), '#ffefb5')
  const css = c.canvas.clientHeight || h
  const width = clamp(h*16/css/scale, .35, .6)
  sign(c, signX(side), turn, width)
  if (repeat) {
    // Lift only the face of the duplicate sign as the load reaches its
    // post. The foot stays fixed and is drawn behind the passing trolley.
    const k = clamp((t - 1.62)/1.32, 0, 1)
    sign(c, 0, turn, width, .79*k*k*(3 - 2*k))
  }
  c.save()
  c.translate(0, -t)
  trolley(c, t)
  crate(c, t, press)
  c.restore()
  threshold(c, cut(t, press), unit)
  c.restore()
}
