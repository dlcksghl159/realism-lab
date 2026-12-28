/** Local, deterministic sparring rules. The wall and action clocks advance at 120 Hz. */
import { Vector3 } from 'three'
import { FightClock, Reply } from '../../skills/realism-lab/scripts/hitstop.mjs'
import { Walk, impulse, local, floorHeight } from './step.js'
import {
  actions,
  checkStroke,
  poseAt,
  pointAt,
  clamp,
  angleTo,
  yawAngle,
  gap,
  translated,
} from './motion.js'
import { chain, handInFrame, upper } from './rig.js'
import { gloveTurn } from './grip.js'
import { poses, mixPose } from './poses.js'
import { armour } from './plates.js'
import { cutSpan } from './contact.js'

export const HZ = 120
export const radius = 4.85
export { handInFrame }
const lerp = (a, b, t) => a + (b - a) * t
const yawMix = (a, b, t) => a + yawAngle(b - a) * t
const listMix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
const rootAt = (f) => new Vector3(f.x, 0, f.z)
const schedule = ['cross', 'high', 'cross', 'cross', 'high', 'high', 'cross', 'high']

function fighter(npc, Legs, grasp, bend) {
  const a = {
    x: 0,
    z: npc ? -1.32 : 1.32,
    yaw: npc ? 0 : Math.PI,
    npc,
    grasp,
    bend,
    action: '',
    age: 0,
    blend: 0,
    from: poses.ready,
    vx: 0,
    vz: 0,
    hp: 3,
    wait: npc ? 96 : 0,
    serial: 0,
    step: 0,
    boost: 0,
    hit: false,
    move: [0, 0],
    open: false,
    attack: null,
  }
  a.walk = new Legs(a)
  a.frame = current(a, 0)
  return a
}
function current(a, elapsed) {
  const source = poseAt(a, a.age)
  const f = a.walk.pose(a, source, elapsed)
  const moving = a.walk.swings?.map(Boolean) ?? [0, 1].map((i) => a.walk.step?.i === i)
  return {
    ...f,
    bend: a.bend,
    twist: a.grasp
      ? gloveTurn(
          f.pose,
          a.frame ? handInFrame(a.frame) : null,
          a.action ? (i) => poseAt(a, a.age + i) : null,
          upper,
          chain,
        )
      : undefined,
    moving,
    move: a.action === 'slip' ? a.move : undefined,
    action: a.action,
    age: a.age,
    x: a.x,
    z: a.z,
    yaw: a.yaw,
    weapon: pointAt(a, f.pose),
  }
}

export function blendFrame(a, b, t) {
  if (t >= 1) return b
  if (t <= 0) return a
  const x = lerp(a.x, b.x, t),
    z = lerp(a.z, b.z, t),
    yaw = yawMix(a.yaw, b.yaw, t)
  const feet = a.feet.map((p, i) => {
    const q = b.feet[i]
    if (!b.lockFloor) return listMix(p, q, t)
    const u = translated(a, a.yaw, p[0], p[2])
    const v = translated(b, b.yaw, q[0], q[2])
    return local(
      { x, z, yaw },
      {
        x: lerp(u.x, v.x, t),
        y: lerp(p[1], q[1], t),
        z: lerp(u.z, v.z, t),
        yaw: yawMix(p[3] + a.yaw, q[3] + b.yaw, t),
        roll: lerp(p[4], q[4], t),
      },
    )
  })
  return {
    action: b.action,
    move: b.move,
    moving: a.moving.map((x, i) => x || b.moving[i]),
    age: b.age,
    x,
    z,
    yaw,
    lockFloor: b.lockFloor,
    bend: b.bend,
    twist: a.twist === undefined ? undefined : yawMix(a.twist, b.twist, t),
    flex: lerp(a.flex, b.flex, t),
    pose: mixPose(a.pose, b.pose, t),
    feet,
    weapon: { p: a.weapon.p.clone().lerp(b.weapon.p, t), q: a.weapon.q.clone().slerp(b.weapon.q, t) },
  }
}

function play(a, action, blend = 7) {
  a.action = action
  a.returning = null
  a.age = 0
  a.serial++
  a.from = a.frame.pose
  a.blend = blend
  a.hit = false
  a.boost = 0
  a.open = action === 'open'
}

function onFloor(a) {
  const d = Math.hypot(a.x, a.z)
  if (d > radius) {
    a.x *= radius / d
    a.z *= radius / d
  }
}
function separate(a, b) {
  for (let i = 0; i < 5; i++) {
    onFloor(a)
    onFloor(b)
    const d = gap(a, b)
    if (d >= 1.183) break
    const t = ((1.185 - d) * 0.5) / (d || 1),
      x = (a.x - b.x) * t,
      z = (a.z - b.z || (!d ? 1 : 0)) * t
    a.x += x
    a.z += z
    b.x -= x
    b.z -= z
  }
  onFloor(a)
  onFloor(b)
}
function face(a, b, amount) {
  const t = yawAngle(angleTo(a, b) - a.yaw)
  a.yaw += clamp(t, -amount, amount)
}
function shove(a) {
  const p = translated(a, a.yaw, ...impulse(a, a.age - 1, a.age))
  a.x = p.x
  a.z = p.z
}
function walk(a, dx, dz, speed) {
  const t = translated({ x: 0, z: 0 }, a.yaw, dx, dz)
  a.vx = lerp(a.vx, (t.x * speed) / HZ, 0.26)
  a.vz = lerp(a.vz, (t.z * speed) / HZ, 0.26)
  a.x += a.vx
  a.z += a.vz
}

export function openToCut(a) {
  if (a.hit) return false
  if (a.action === 'open') return true
  const k = actions[a.action]
  return !!(k?.recover && a.age >= k.recover)
}
export function legal(a, recovery = 9) {
  if (!a.action) return true
  if (a.action === 'answer') return a.age >= recovery
  if (a.action === 'slip') return a.age >= 28
  return false
}
export function guardActive(a) {
  return a.action === 'ward' && a.age >= actions.ward.start && a.age <= actions.ward.end
}
function active(a) {
  const move = actions[a.action]
  return (
    a.action !== 'ward' &&
    !a.hit &&
    move?.start !== undefined &&
    a.age >= move.start &&
    a.age <= move.end
  )
}
function threat(kind) {
  return kind === 'cross' || kind === 'high'
}
export function cue(game) {
  const { enemy: b, player: a } = game
  if (game.status !== 'fight') return 'result'
  if (openToCut(b)) return 'opening'
  if (!b.hit && threat(b.action)) {
    const attack = actions[b.action]
    if (b.age <= attack.end) return b.action + (b.age >= attack.signal ? 'Now' : '')
  }
  if (a.action === 'hurt') return 'hurt'
  return 'read'
}

function begin(a) {
  a.age++
  const k = actions[a.action]
  if (k && a.age >= k.finish) {
    a.wait = a.npc ? 51 : 0
    play(a, '')
  }
}

export class Bout {
  constructor({
    practice = false,
    pattern = schedule,
    policy = 'bounded',
    hold = 6,
    park = false,
    recovery = 9,
    landing = 'resume',
    target = 'end',
    resist = false,
    Legs = Walk,
    grasp = false,
    bend = false,
  } = {}) {
    this.practice = practice
    this.park = park
    this.player = fighter(false, Legs, grasp, bend)
    this.enemy = fighter(true, Legs, grasp, bend)
    this.clock = new FightClock()
    this.reply = new Reply(10, policy, 4)
    this.hold = hold
    this.recovery = recovery
    this.landing = landing
    this.target = target
    this.resist = resist
    this.pendingFeet = []
    this.events = []
    this.ordinal = 0
    this.resultAge = 0
    this.pattern = pattern
    this.number = 0
    this.status = 'fight'
    this.previous = this.frames()
    this.touch = null
    this.checks = 0
    this.unsure = 0
    this.inputs = []
    this.touches = 0
    this.errors = 0
    this.replies = 0
  }
  frames() {
    return [this.player.frame, this.enemy.frame]
  }
  event(key, props = {}) {
    const data = { key, id: this.ordinal++, wall: this.clock.wall, tick: this.clock.action, ...props }
    this.events.push(data)
    if (this.events.length > 96) this.events.shift()
    return data
  }
  interrupt() {
    this.reply.clear()
    this.player.vx = this.player.vz = 0
  }
  command(a, b, { value, wall, action }) {
    const { cmd, side, forward } = value
    let key = cmd
    if (cmd === 'slash' && a.action === 'answer' && a.age < 22) key = 'counter'
    play(a, key, key === 'ward' ? 4 : key === 'counter' ? 5 : 8)
    if (key === 'slip') {
      const n = Math.hypot(side, forward)
      a.move = n > 0.23 ? [-side / n, forward / n] : [1, 0]
    }
    if (key === 'slash' || key === 'counter')
      a.boost = clamp(gap(a, b) - 1.44, 0, key === 'slash' ? 0.73 : 0.47)
    this.event('command', {
      cmd: key,
      wait: this.clock.wall - wall,
      actionAge: this.clock.action - action,
    })
  }
  hero(a, b, side, forward) {
    const offer = this.reply.take(this.clock, legal(a, this.recovery))
    if (offer) this.command(a, b, offer)
    const key = a.action
    const facing = actions[key]?.lock
    if (key !== 'slip' && (!facing || a.age <= facing || a.age > actions[key].end + 10)) {
      face(a, b, key === 'slash' || key === 'counter' ? 0.143 : 0.109)
    }
    if (!key) {
      const n = Math.max(1, Math.hypot(side, forward))
      walk(a, -side / n, forward / n, 2.67)
      return
    }
    walk(a, 0, 0, 0)
    shove(a)
  }
  challenger(b, a) {
    if (this.park) return
    if (!b.action) {
      face(b, a, 0.069)
      const d = gap(b, a)
      if (b.wait > 0) b.wait--
      if (b.wait <= 0 && d <= 2.03) {
        const type = this.pattern[this.number % this.pattern.length]
        this.number++
        play(b, type)
        b.attack = this.number
        this.event('windup', { kind: type, number: this.number })
      } else {
        walk(b, 0, clamp((d - 1.941) * 2.87, -0.67, 1), 1.92)
        return
      }
    }
    walk(b, 0, 0, 0)
    if (threat(b.action)) {
      const move = actions[b.action]
      if (b.age <= move.lock) face(b, a, 0.084)
      if (b.age === move.lock) b.boost = clamp(gap(b, a) - 1.485, 0, 0.875)
      if (b.age === move.signal) this.event('commit', { kind: b.action, number: b.attack })
      if (b.age > move.lock) shove(b)
      if (!b.hit && b.age === move.recover) this.event('miss', { kind: b.action, number: b.attack })
      if (b.age > move.recover + 24) face(b, a, 0.041)
    } else shove(b)
  }
  contact(a, b, from, to, guard, attacker, priority) {
    const k = actions[a.action]
    const other = guard ? [from[1].weapon, to[1].weapon] : [{ p: rootAt(from[1]) }, { p: rootAt(to[1]) }]
    const start = a.age === k.start || (guard && b.age === actions.ward.start) ? 1 : 0
    const result =
      !guard && this.target !== 'end'
        ? armour(from[0].weapon, to[0].weapon, from[1], to[1], start, this.target, true)
        : cutSpan(from[0].weapon, to[0].weapon, ...other, guard, start)
    this.checks += result.samples
    if (result.unresolved) this.unsure++
    if (!result.first) return null
    return { attacker, priority, guard, ...result.first }
  }
  resolve(entry, old, now) {
    const a = this.player,
      b = this.enemy,
      clock = this.clock
    const contact = old.map((f, i) => blendFrame(f, now[i], entry.phase))
    if (this.landing === 'anchor' && entry.phase < 1) {
      // The soles finish their transfers. Root, arms and sword stay at
      // the collision time. Never mutate a previous pose at phase zero.
      for (const { npc, side } of this.pendingFeet) {
        const i = Number(npc)
        const held = contact[i]
        const feet = held.feet.slice()
        feet[side] = local(held, (npc ? b : a).walk.feet[side])
        const moving = held.moving.slice()
        moving[side] = false
        contact[i] = { ...held, feet, moving }
      }
    }
    const impact = entry.bladePoint || entry.targetPoint || contact[entry.attacker].weapon.p.toArray()
    const info = {
      attacker: entry.attacker,
      at: impact,
      phase: entry.phase,
      part: entry.part,
      kind: b.action,
      move: a.action,
      number: b.attack,
    }
    // A presentation frame can show the physical witness before the hit reaction.
    a.frame = contact[0]
    b.frame = contact[1]
    this.previous = contact
    const incoming = entry.attacker === 1
    const mover = incoming ? b : a
    const stroke = mover.action,
      age = mover.age
    if (entry.guard) {
      this.replies++
      this.touch = this.event('parry', info)
      clock.hold(this.hold)
      play(a, 'answer', 6)
      play(b, 'open', 11)
    } else if (incoming) {
      this.errors++
      this.touch = this.event('hit', info)
      clock.hold(5)
      a.hp--
      this.reply.clear()
      play(a, 'hurt', 9)
      b.hit = true
      if (!a.hp) {
        if (this.practice) a.hp = 3
        else this.finish('lost', a, b)
      }
    } else if (openToCut(b)) {
      this.touches++
      b.hp--
      this.touch = this.event('score', info)
      clock.hold(7)
      this.reply.clear()
      play(b, 'hurt', 10)
      a.hit = true
      if (!b.hp) {
        if (this.practice) b.hp = 3
        else this.finish('won', b, a)
      }
    } else {
      this.touch = this.event('blocked', info)
      a.hit = true
      play(a, 'recoil', 8)
      clock.hold(3)
    }
    if (this.resist && (this.touch.key === 'hit' || this.touch.key === 'score')) {
      checkStroke(mover, stroke, age, entry.normal, this.resist === 'firm')
    }
  }
  finish(key, loser, winner) {
    this.reply.clear()
    this.status = key
    this.resultAge = 0
    play(loser, 'bow', 41)
    play(winner, 'salute', 47)
    this.event(key)
  }
  step({ side = 0, forward = 0, edges = [] } = {}) {
    const a = this.player,
      b = this.enemy,
      clock = this.clock
    const moved = clock.advance()
    if (this.status === 'fight')
      for (const cmd of edges) {
        if (!['slash', 'ward', 'slip'].includes(cmd)) continue
        const kept = this.reply.put(clock, { cmd, side, forward })
        this.inputs.push({ wall: clock.wall, tick: clock.action, cmd, kept })
        if (this.inputs.length > 128) this.inputs.shift()
      }
    this.previous = this.frames()
    if (!moved) return
    // A fractional contact froze the legs just before the sole landed.
    // Release those markers on the first tick that can complete the action.
    const due = this.pendingFeet.length ? this.pendingFeet : null
    if (due) {
      for (const step of due) this.event('foot', step)
      this.pendingFeet = []
    }
    const live = this.status === 'fight'
    if (live) {
      begin(a)
      begin(b)
      this.hero(a, b, side, forward)
      this.challenger(b, a)
      separate(a, b)
    } else {
      this.resultAge++
      a.age++
      b.age++
    }
    for (const f of [a, b]) {
      f.walk.advance(f)
      if (live) {
        // The rehearsal solver exposes one index. Live play can finish two
        // transfers together. Copy world coordinates before another step.
        const plants =
          f.walk.plants ??
          (f.walk.footfall >= 0 ? [{ i: f.walk.footfall, end: f.walk.feet[f.walk.footfall] }] : [])
        for (const { i, end, from, age, lift } of plants) {
          const { x, z, yaw } = end
          const velocity = from ? [((x - from.x) * HZ) / age, ((z - from.z) * HZ) / age] : [0, 0]
          // About halfway between the heel and the ball of the foot.
          this.pendingFeet.push({
            npc: f.npc,
            side: i,
            at: [x + 0.036 * Math.sin(yaw), 0, z + 0.036 * Math.cos(yaw)],
            yaw,
            velocity,
            lift: lift ?? 0.04,
          })
        }
      }
      f.frame = current(f, clock.action)
    }
    if (due && this.landing === 'resume') {
      // A new transfer can already be in progress on this update.
      // Give the omitted plant one pose, without delaying the solver.
      for (const { npc, side, at, yaw } of due) {
        const f = (npc ? b : a).frame
        if (!f.moving[side]) continue
        f.feet[side] = local(f, {
          x: at[0] - 0.036 * Math.sin(yaw),
          z: at[2] - 0.036 * Math.cos(yaw),
          y: floorHeight,
          yaw,
          roll: 0,
        })
        f.moving[side] = false
      }
    }
    if (!live) return
    const now = this.frames(),
      [x, y] = this.previous
    const claims = []
    if (active(b)) {
      const from = [y, x],
        to = [b.frame, a.frame]
      if (b.action === 'cross' && guardActive(a)) claims.push(this.contact(b, a, from, to, true, 1, 0))
      claims.push(this.contact(b, a, from, to, false, 1, 1))
    }
    if (active(a)) {
      const strike = this.contact(a, b, this.previous, now, false, 0, 2)
      if (strike) claims.push(strike)
      else if (a.age === actions[a.action].end) this.event('short', { kind: a.action })
    }
    const first = claims.filter(Boolean).sort((l, r) => l.phase - r.phase || l.priority - r.priority)[0]
    if (first) this.resolve(first, this.previous, now)
    if ((this.landing !== 'late' && this.landing !== 'resume') || !first || first.phase >= 1) {
      for (const step of this.pendingFeet) this.event('foot', step)
      this.pendingFeet.length = 0
    }
  }
  image(fraction = 1) {
    return this.frames().map((f, i) => blendFrame(this.previous[i], f, fraction))
  }
}
// Preview only root movement for an immediate step against the overhead.
// No queued inputs, IK, sound, hit resolution, timer changes or future RNG.
// Call only while idle in a live attack with time remaining before impact.
export function stepClearance(g, { side = 0, forward = 0 }) {
  const a = { ...g.player },
    b = { ...g.enemy }
  if (a.action || b.action !== 'high' || b.age >= 122 || b.hit || g.clock.remaining || g.reply.pending)
    return -1
  const test = Object.create(Bout.prototype)
  test.event = () => {}
  test.reply = { take: () => null }
  test.clock = { wall: 0, action: 0 }
  let clearance = Infinity
  for (let i = 0; b.age < 129; i++) {
    begin(a)
    begin(b)
    if (!i) test.command(a, b, { value: { cmd: 'slip', side, forward }, wall: 0, action: 0 })
    test.hero(a, b, side, forward)
    test.challenger(b, a)
    separate(a, b)
    if (b.age < 123) continue
    const dx = a.x - b.x,
      dz = a.z - b.z
    const ca = Math.cos(b.yaw),
      sa = Math.sin(b.yaw)
    const offset = dx * ca - dz * sa
    const range = dx * sa + dz * ca
    clearance = Math.min(clearance, Math.max(Math.abs(offset + 0.04), range - 1.67))
  }
  return clearance
}
