import { Vector3, Vector4 } from 'three'
import { chart, solids, degrees } from './dial.js'
import { windTime } from './night.js'

const prop = (value) => ({ value })
const index = [0, 1]
export function board() {
  const h = chart.home
  const u = {
    home: prop(new Vector3(h.x, h.z, h.radius)),
    brass: prop(chart.brass),
    skyGlow: prop(0),
    guidance: prop(1),
    watch: prop(1),
    moons: prop(chart.phases.map((p) => new Vector4(p.x, p.z, p.radius, 0))),
    birds: prop(
      chart.eyes.map(
        (p) => new Vector4(p.x, p.z, Math.sin(p.angle * degrees), -Math.cos(p.angle * degrees)),
      ),
    ),
    theatre: prop(chart.eyes.map((p) => new Vector4(p.reach, Math.cos(p.spread * degrees), 0, 0))),
    obstacles: prop(solids.map((b) => new Vector4(...b))),
  }
  return u
}
export function sync(u, game) {
  const charge = (2 * game.wind) / windTime
  for (let i = 0; i < 3; i++)
    u.moons.value[i].w = game.keys.includes(i)
      ? 1
      : game.lock === i
        ? Math.min(charge * 1.6, 2.3 - charge * 0.65)
        : 0
  u.skyGlow.value = game.lock === 3 ? Math.min(1, charge) : game.keys.length === 3 ? 0.36 : 0
  for (const i of index) {
    const e = game.eyes[i]
    u.birds.value[i].set(e.x, e.z, e.fx, e.fz)
    const t = u.theatre.value[i]
    t.z = e.level
    t.w = game.watching ? 1 : 0
  }
}
