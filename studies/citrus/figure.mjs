import assert from 'node:assert/strict'
import { contacts, model, turn } from './audit.mjs'

const delta = (a, b) => a.map((x, i) => x - b[i])
const mul = (a, k) => a.map(x => x * k)
const add = (a, b, k) => a.map((x, i) => x + k * b[i])
const dot = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0)
const unit = a => mul(a, 1 / Math.hypot(...a))
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
const det = ([x, y], [u, v]) => x * v - y * u
const rad = Math.PI / 180
const near = (p, q) => Math.hypot(...delta(p, q)) < 1e-10

// Follow one cutting plane through the chord as the leaf turns.
// Choose a section that passes through a cut near the outer edge.
function frame(blade, fruit) {
  const base = blade.points[0], tip = blade.points.at(-1)
  const center = mul(add(fruit.points[0], fruit.points.at(-1), 1), .5)
  const x = unit(delta(tip, base))
  const z = unit(cross(x, delta(center, base)))
  const y = add(mul(cross(z, x), Math.cos(66 * rad)), z, Math.sin(66 * rad))
  return [x, y, cross(x, y)]
}

function section(mesh, project) {
  const points = mesh.points.map(project)
  const pieces = []
  for (const face of mesh.faces) {
    const ends = []
    for (let k = 0; k < 3; k++) {
      const a = points[face[k]], b = points[face[(k + 1) % 3]]
      if (Math.abs(a[2]) < 1e-12) ends.push(a)
      else if (Math.abs(b[2]) > 1e-12 && a[2] * b[2] < 0) {
        ends.push(add(a, delta(b, a), a[2] / (a[2] - b[2])))
      }
    }
    if (ends.length === 2) pieces.push(ends)
  }
  const path = pieces.pop()
  for (let side = 0; side < 2; side++) {
    path.reverse()
    while (true) {
      const p = path.at(-1)
      const i = pieces.findIndex(([a, b]) => near(p, a) || near(p, b))
      if (i < 0) break
      const [[a, b]] = pieces.splice(i, 1)
      path.push(near(p, a) ? b : a)
    }
  }
  assert.equal(pieces.length, 0, 'section contains extra components')
  return path
}

// Independent evidence in this plane. Test the intersections of
// piecewise linear paths in 2D, without the 3D ray test.
function intersections(line, boundary) {
  const result = []
  for (let i = 1; i < line.length; i++) {
    const p = line[i - 1], v = delta(line[i], p)
    for (let j = 1; j < boundary.length; j++) {
      const q = boundary[j - 1], w = delta(boundary[j], q)
      const d = det(v, w), rel = delta(q, p)
      const s = det(rel, w) / d, t = det(rel, v) / d
      if (s > 0 && s < 1 && t > 0 && t < 1) result.push(add(p, v, s))
    }
  }
  return result
}

function border(blade, project) {
  const edges = new Map()
  for (const f of blade.faces) {
    for (let k = 0; k < 3; k++) {
      const a = f[k], b = f[(k + 1) % 3]
      if (!edges.delete(b + '/' + a)) edges.set(a + '/' + b, [a, b])
    }
  }
  const next = new Map(edges.values())
  const path = []
  let i = 0
  do {
    path.push(project(blade.points[i]))
    i = next.get(i)
    assert(path.length <= next.size)
  } while (i)
  assert.equal(path.length, next.size)
  return path
}

function witness(tree, degrees) {
  const start = tree.leaves[43], fruit = tree.fruit[3]
  const blade = turn(start, degrees), orientation = frame(turn(start, -35), fruit)
  const angle = (degrees + 35) * rad, s = Math.sin(angle), c = Math.cos(angle)
  const axes = orientation.map(([x, y, z]) => [c * x + s * z, y, c * z - s * x])
  const project = p => axes.map(axis => dot(delta(p, start.points[0]), axis))
  const chord = [project(blade.points[0]), project(blade.points.at(-1))]
  const rind = section(fruit, project), leaf = section(blade, project)
  assert(near(rind[0], rind.at(-1)))
  const a = intersections(chord, rind), b = intersections(leaf, rind)
  const pair = contacts(tree, degrees).find(p => p.i === 43 && p.j === 3)
  assert.deepEqual([a.length, b.length], degrees ? [0, 2] : [2, 0])
  assert.deepEqual([pair.chord, pair.cut, pair.tip], [!!a.length, !!b.length, false])
  return { chord, leaf, rind, dots: [...a, ...b], outline: border(blade, project) }
}

const fmt = x => x.toFixed(1)
const px = p => `${fmt(43 + 3430 * p[0])} ${fmt(259 - 3430 * p[1])}`
const path = points => 'M' + points.map(px).join('L')
const dotAt = p => {
  const [x, y] = px(p).split(' ')
  return `<circle cx="${x}" cy="${y}" r="6"/>`
}

function panel({ chord, leaf, rind, dots, outline }, rest) {
  const title = rest ? 'At rest' : 'Turned −35°'
  const finding = rest ? 'Only the chord crosses the rind' : 'Only the blade crosses the rind'
  return `<g transform="translate(${rest ? 22 : 570} 0)">
    <rect x="0" y="86" width="528" height="435" rx="17" fill="#fffef6" stroke="#ddd6ba"/>
    <text x="25" y="124" class="sub">${title}</text>
    <path d="${path(outline)}Z" fill="#d4e6cc" stroke="#9cbd9a" stroke-width="1.5"/>
    <path d="${path(rind)}Z" fill="url(#rind)" stroke="#b65411" stroke-width="2.5"/>
    <path d="${path(leaf)}" class="slice"/>
    <path d="${path(chord)}" class="chord"/>
    <g fill="#27427c">${chord.map(dotAt).join('')}</g>
    <g fill="#c3294b" stroke="#fffef6" stroke-width="2">${dots.map(dotAt).join('')}</g>
    <g class="tag"><text x="26" y="286">base</text><text x="475" y="286">tip</text></g>
    <text x="25" y="373" class="letter">${rest ? 'A' : 'B'}</text>
    <text x="25" y="414">${rest ? 'False alarm' : 'Missed cut'}</text>
    <text x="25" y="499" class="sub">${finding}</text>
  </g>`
}

export function figure() {
  const tree = model(49, 1)
  const a = witness(tree, 0), b = witness(tree, -35)
  assert.equal(path(a.leaf), path(b.leaf), 'section must travel with the blade')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="603" viewBox="0 0 1120 603" role="img" aria-labelledby="title desc">
  <title id="title">One leaf, two opposite errors</title>
  <desc id="desc">A plane through the root and tip rotates with a leaf. At rest a straight line between these endpoints intersects the rind while the blade clears it. After a 35 degree turn the blade crosses the rind and the straight line clears it.</desc>
  <defs>
    <linearGradient id="rind" x2=".22" y2="1">
      <stop stop-color="#ffce67"/><stop offset="1" stop-color="#f89938"/>
    </linearGradient>
    <style>
      text {font: 19px Arial, sans-serif; fill: #183e33}
      .title {font: bold 34px Georgia, serif}
      .sub {font: bold 23px Arial, sans-serif}
      .tag {font: 16px Arial, sans-serif; fill: #27427c}
      .letter {font: bold 48px Georgia, serif; fill: #ad4960}
      .slice {fill: none; stroke: #126446; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round}
      .chord {fill: none; stroke: #27427c; stroke-width: 3.5; stroke-dasharray: 10 7}
    </style>
  </defs>
  <rect width="1120" height="603" fill="#f7f3e4"/>
  <text x="42" y="55" class="title">One leaf, two opposite errors</text>
  <text x="1078" y="53" text-anchor="end">Seed 49   ·   Leaf 43   ·   Fruit 3</text>
  ${panel(a, true)}
  ${panel(b, false)}
  <g transform="translate(0 25)">
  <path d="M45 535h44" class="slice"/>
  <text x="99" y="542">Blade section</text>
  <rect x="263" y="523" width="34" height="23" rx="6" fill="#d4e6cc" stroke="#9cbd9a"/>
  <text x="307" y="542">Blade outline</text>
  <path d="M474 535h52" class="chord"/>
  <text x="534" y="542">Root-to-tip chord</text>
  <rect x="739" y="523" width="34" height="23" rx="6" fill="#ffb740" stroke="#b65411"/>
  <text x="782" y="542">Fruit section</text>
  <circle cx="960" cy="535" r="7" fill="#c3294b"/>
  <text x="977" y="542">Crossing</text>
  </g>
</svg>
`
}
