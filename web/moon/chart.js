import { Vector3, Vector4 } from 'three'
import { chart, solids, degrees } from './dial.js'
import { windTime, chime } from './night.js'

const prop = (value) => ({ value })
const index = [0, 1]
export function board() {
  const h = chart.home
  const u = {
    home: prop(new Vector3(h.x, h.z, h.radius)),
    brass: prop(chart.brass),
    skyGlow: prop(0),
    finale: prop(0),
    motion: prop(1),
    playerLight: prop(1),
    stillness: prop(new Vector4()),
    windSpot: prop(new Vector4(0, 0, -1, 0)),
    soundAt: prop(new Vector4(0, 0, -1, 0)),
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
  u.stillness.value.set(
    game.alert,
    game.forceQuiet ? 1 : 0,
    game.safe ? 1 : 0,
    game.grace / game.graceSpan,
  )
  const b = game.bell
  const age = b ? game.clock - 1 - b.at : -120
  u.soundAt.value.set(b?.x ?? 0, b?.z ?? 0, age / chime.delay, (age - chime.delay) / chime.period)
  const origin = game.lock === null ? null : game.lock === 3 ? chart.home : chart.phases[game.lock]
  u.windSpot.value.set(
    origin?.x ?? 0,
    origin?.z ?? 0,
    origin ? game.wind / windTime : -1,
    origin?.radius ?? 0,
  )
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
