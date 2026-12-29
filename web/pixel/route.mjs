/** Rooftop Post. All physics in unrounded art pixels. +Y points down. */
export const hz = 120,
  height = 180
export const roofs = [
  [-144, 196, 133],
  [229, 356, 121],
  [396, 528, 103],
  [570, 752, 126],
  [798, 944, 112],
  [980, 1070, 98],
  [1120, 1252, 116],
  [1300, 1469, 102],
  [1520, 1628, 131],
  [1660, 1748, 109],
  [1794, 1890, 99],
  [1944, 2064, 116],
  [2117, 2332, 116],
].map(([x, end, y], index) => ({ x, end, y, index, mail: [3, 7, 12].indexOf(index) }))
export const boxes = roofs
  .filter((r) => r.mail >= 0)
  .map((r) => ({ x: r.x + 78, y: r.y, index: r.index }))
export const jumpSpeed = 263,
  gravity = 790,
  speed = 113
const maxFall = 308,
  acceleration = 864,
  braking = 1130,
  grace = 10,
  buffer = 12
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const step = (v, goal, rate) => v + clamp(goal - v, -rate / hz, rate / hz)
const ground = (x, i) => x >= roofs[i].x - 3 && x < roofs[i].end + 3
export function newRun() {
  const run = {
    delivered: [false, false, false],
    tick: 0,
    attempts: 0,
    events: [],
    checkpoint: 0,
    arrived: false,
  }
  place(run)
  return run
}
function place(s) {
  const i = s.checkpoint
  Object.assign(s, {
    x: i ? roofs[i].x + 22 : 89,
    y: roofs[i].y,
    vx: 0,
    vy: 0,
    facing: 1,
    air: 0,
    pending: 0,
    held: false,
    run: 0,
    ground: i,
    grace: 0,
    drop: 0,
    turn: 0,
    born: s.tick,
    takeoff: -1,
    landed: s.tick - 20,
  })
}
function emit(s, type, id = -1) {
  s.events.push({ type, id, tick: s.tick, x: s.x, y: s.y })
}
function deliver(s, id) {
  s.delivered[id] = true
  emit(s, 'letter', id)
}
export function advance(s, input) {
  if (s.arrived) return
  s.tick++
  while (s.events.length && s.events[0].tick < s.tick - 125) s.events.shift()
  if (s.drop) {
    if (!--s.drop) {
      place(s)
      emit(s, 'retry')
    }
    return
  }
  const grounded = s.ground !== null
  const direction = Math.sign(input.direction)
  if (direction) s.facing = direction
  s.turn = step(s.turn, direction < 0 ? 1 : direction > 0 ? 0 : s.turn, 2.38)
  s.vx = step(
    s.vx,
    direction * speed,
    direction ? (grounded ? acceleration : acceleration * 0.72) : grounded ? braking : 390,
  )
  if (input.press) s.pending = buffer
  if (grounded) s.grace = grace
  if (s.pending > 0 && s.grace > 0) {
    s.takeoff = s.tick
    s.pending = 0
    s.grace = 0
    s.vy = -jumpSpeed
    s.ground = null
    s.held = true
    emit(s, 'jump')
  }
  // Negative velocity means the courier is still going up. Release early for a short hop.
  if (s.held && !input.hold) {
    if (s.vy < -124) s.vy = -124
    s.held = false
  }
  const oldY = s.y
  const oldX = s.x
  s.x = clamp(s.x + s.vx / hz, 14, roofs.at(-1).end - 14)
  if (s.x === oldX) s.vx = 0
  if (s.ground !== null && !ground(s.x, s.ground)) s.ground = null
  if (s.ground !== null) {
    s.run += Math.abs(s.x - oldX)
    s.air = 0
  } else {
    s.air++
    s.vy = Math.min(maxFall, s.vy + gravity / hz)
    s.y += s.vy / hz
    if (s.vy >= 0) {
      for (const r of roofs) {
        if (!ground(s.x, r.index) || oldY > r.y || s.y < r.y) continue
        s.y = r.y
        s.vy = 0
        s.ground = r.index
        s.checkpoint = r.index
        s.landed = s.tick
        s.air = 0
        emit(s, 'land')
        break
      }
    }
  }
  for (const [id, box] of boxes.entries()) {
    if (!s.delivered[id] && Math.abs(s.x - box.x) < 13 && s.y <= box.y) deliver(s, id)
  }
  if (s.ground !== null && s.delivered.every(Boolean)) {
    s.arrived = true
    emit(s, 'finish')
  }
  if (s.pending > 0) s.pending--
  if (s.ground === null && s.grace > 0) s.grace--
  if (s.y > height + 27) {
    s.drop = 40
    s.attempts++
    emit(s, 'miss')
  }
}
export function firstDraft(s) {
  const r = roofs[s.ground]
  const press = !!r && r.index < roofs.length - 1 && s.x >= r.end - 10
  return { direction: 1, press, hold: true }
}
export function camera(s, width) {
  const anchor = Math.round(width * 0.34) + 0.375 + Math.round(width * 0.32) * s.turn
  return clamp(s.x - anchor, 0, Math.max(0, roofs.at(-1).end - width))
}
