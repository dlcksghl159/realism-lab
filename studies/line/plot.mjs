/** Sample the gameplay curves once for the offline model generator. */
import { routes, rail, home } from '../../web/line/rail.mjs'
import { head, stop, heel, tip, disc, cut, switches } from '../../web/line/points.mjs'

const middle = routes[1]
const lines = []
function path(r, d, s0, s1, step) {
  const n = Math.max(1, Math.ceil((s1 - s0) / step))
  return Array.from({ length: n + 1 }, (_, j) => {
    const s = s0 + ((s1 - s0) * j) / n
    return [...r.side(s, d), r.yaw(s)]
  })
}
function fixed(p) {
  lines.push({ p })
}
function blade(p, key) {
  lines.push({ p, key, pivot: p.at(-1).slice(0, 2) })
}
for (const { start: x0, sign, lane, i, x, z, angle, delta } of switches) {
  const r = routes[lane],
    u = rail * sign
  const outer = (t) => r.start + r.R * Math.asin(t / (r.R - rail))
  const inner = (t) => r.start + r.R * Math.asin(t / (r.R + rail))
  const crossed = r.start + r.R * Math.abs(angle)
  const exit = r.station(stop)
  // Outer stock rail branches away from the trunk. Only the straight
  // approach to each blade is shared.
  fixed(path(middle, u, head, x0, 11))
  fixed(path(r, u, x0, r.bendEnd, 3.8))
  fixed(path(r, u, r.bendEnd, exit, 10))
  blade(path(middle, u, x0 + tip, x0 + heel, 3.6), 'straight' + i)
  fixed(path(middle, u, x0 + heel, x - cut, 5.1))
  fixed(path(middle, u, x + cut, stop, 10))
  blade(path(r, -u, inner(tip), inner(heel), 3.34), 'curved' + i)
  fixed(path(r, -u, inner(heel), crossed - r.R * delta, 3.4))
  fixed(path(r, -u, crossed + r.R * delta, r.bendEnd, 3.56))
  fixed(path(r, -u, r.bendEnd, exit, 10))
  // A pivoting short rail on a flush toy insert. It turns through the angle
  // of the tangent at the crossing. Clearance is checked on the packed mesh.
  lines.push({
    p: [
      [x - disc, z, 0],
      [x, z, 0],
      [x + disc, z, 0],
    ],
    key: 'frog' + i,
    pivot: [x, z],
  })
  if (Math.abs(r.side(outer(heel), u)[0] - (x0 + heel)) > 0.000001) throw Error('Offset station')
}
const ties = []
const merged = 143
for (let x = head + 2; x < stop; x += 7.18) {
  let low = -15.68,
    high = 15.68
  for (const { lane, start, sign } of switches) {
    if (x <= start || x >= start + merged) continue
    const z = routes[lane].point(routes[lane].station(x))[1]
    const out = z + sign * (15.68 + Math.abs(z) * 0.071)
    if (sign < 0) low = Math.min(low, out)
    else high = Math.max(high, out)
  }
  ties.push([x, (low + high) * 0.5, 0, high - low])
}
const beds = [path(middle, 0, head, stop, 6)]
const clips = []
for (let x = head + 2; x < stop; x += 7.18)
  for (const v of [-rail, rail]) {
    const near = switches.some(({ start }) => x > start - 4 && x < start + 131)
    if (!near) clips.push([x, v, 0])
  }
for (const { lane, start } of switches) {
  const r = routes[lane]
  beds.push(path(r, 0, start, r.station(stop), 4))
  for (let s = r.station(start + merged) + 13.1; s < r.station(stop); s += 7.18) {
    const [x, z] = r.point(s)
    ties.push([x, z, r.yaw(s), 31.42])
    for (const v of [-rail, rail]) clips.push([...r.side(s, v), r.yaw(s)])
  }
}
const end = stop - 2
const stops = [[head + 2, 0, -1], ...routes.map((r) => [end, r.point(r.station(end))[1], 1])]
console.log(
  JSON.stringify({ lines, ties, beds, clips, switches, stops, head, stop, home, disc, routes }),
)
