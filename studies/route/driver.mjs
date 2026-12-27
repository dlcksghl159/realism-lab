/** Scripted driver for geometry and presentation checks. Poses are never teleported. */
import { Courier, command, dt } from '../../web/route/courier.js'
const aim = (s, x, z, speed = 1) => {
  const dx = x - s.x,
    dz = z - s.z
  const k = Math.max(0.01, Math.hypot(dx, dz))
  return command((dx / k) * speed, (dz / k) * speed)
}
export function driver(path = 'jump') {
  if (!['bridge', 'jump', 'recover'].includes(path)) throw RangeError(path)
  let stage = 0,
    jumped = false
  return (s) => {
    if (s.phase === 'pickup') return s.near ? command(0, 0, { action: true }) : aim(s, -2.04, 7.78)
    if (s.busy) return command(0, 0)
    if (s.near) return command(0, 0, { action: true })
    if (s.events.includes('respawn')) {
      stage = 2
      jumped = false
    }
    if (stage === 0 && s.z > 4.65) return aim(s, 0.15, 5)
    if (stage === 0) stage++
    if (stage === 1 && s.z > 1.41) return aim(s, 0.15, 1)
    if (stage === 1) stage++
    if (stage === 2 && path === 'bridge') {
      if (s.x < 4.24 && s.z > -2.5) return aim(s, 4.7, -1.75)
      stage = 3
    }
    if (stage === 3 && s.z > -6.72) return aim(s, 4.65, -7.48)
    if (stage === 3) stage = 4
    if (stage === 2 && s.z > -6.38) {
      const v = aim(s, -0.36, -7.31)
      if (s.z <= -3.12 && !jumped && (path !== 'recover' || s.misses > 0)) {
        v.jump = true
        jumped = true
      }
      return v
    }
    if (stage === 2) stage = 4
    if (stage === 4 && (s.x > -1.87 || s.z > -7.58)) return aim(s, -2.2, -7.85)
    if (stage === 4) stage = 5
    if (stage === 5 && s.z > -10.86) return aim(s, -2.2, -11.25)
    stage = 6
    return aim(s, 3.17, -15.1)
  }
}
export function run(path, visit = () => {}) {
  const game = new Courier(),
    drive = driver(path)
  const events = []
  for (let i = 0; i < 3600 && game.phase !== 'done'; i++) {
    const input = drive(game)
    game.step(input)
    if (game.events.length) events.push([i, game.x.toFixed(2), game.z.toFixed(2), ...game.events])
    visit(game, input, dt)
  }
  return { game, events }
}
