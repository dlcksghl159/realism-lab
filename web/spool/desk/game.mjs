import { Pickup } from '../../../skills/realism-lab/scripts/pickup.mjs'
import { localGrip } from '../../../skills/realism-lab/scripts/pin.mjs'
import { capOffset, carryPose, limit, locate, offset, onPlate, opposite, placed, radius, side, turn } from './carry.mjs'

const item = 'spool'
const away = [0, -6], near = [0, 6]
const spots = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: away, ArrowDown: near }
const nudges = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
const distance = (p, q) => Math.hypot(p.u - q.u, p.v - q.v)
const touch = (pointer, revision, p) => ({ pointer, revision, x: p.u, y: p.v })

export function makeGame(scene) {
  const project = scene.project
  let picker, revision = 0
  let spot = near
  const game = {
    carry: null, motion: null, press: null, keyFocus: false, result: null,
    get pose() { return game.motion?.pose || game.foot },
    get target() { return opposite(game.foot) },
    get current() { return picker.owner },
    get chosen() { return Boolean(game.carry) },
    get settled() { return Boolean(game.carry && game.carry.kind !== 'drag') },
    get wantsFrame() {
      return Boolean(game.carry && (game.motion?.descending ||
        (!game.press && game.carry.progress < 1)))
    },
    get seatOffset() { return offset(game.foot, side(game.foot)) },
    get spot() { return spot },
    reset, clear, display, down, move, up, trial, preview, key, point, still, resize,
  }
  function clear(result = null) {
    picker?.cancel()
    game.press = game.motion = game.carry = null
    game.result = result
    revision++
  }
  function reset(options, foot, hold) {
    clear()
    game.options = options
    game.foot = foot
    spot = near
    picker = new Pickup({ method: options.method, travel: 6 })
    if (hold) {
      const origin = locate(project, hold.grip, foot)
      select(origin)
      game.carry = {
        ...start(hold.grip, origin, foot),
        kind: hold.kind, prepared: hold.prepared, pointer: scene.toScreen(hold), progress: 1,
      }
    }
  }
  function still() {
    if (!game.settled) return null
    const { pointer, grip } = game.carry
    return { grip, kind: game.carry.kind, prepared: game.carry.prepared, ...scene.fromScreen(pointer) }
  }
  function resize(prior) {
    if (game.press) clear({ id: 'back' })
    else if (prior && game.carry) {
      const origin = locate(project, prior.grip, game.foot)
      game.carry.pointer = scene.toScreen(prior)
      game.carry.delta = capOffset(project, game.foot, origin)
    }
  }
  function point() {
    return project(game.foot.x + spot[0], 26, game.foot.z + spot[1])
  }
  function start(grip, origin, pose) {
    return {
      source: game.foot, grip, delta: capOffset(project, pose, origin), target: game.target,
      kind: 'tap', pointer: origin, progress: 0, clock: 0, inside: false,
    }
  }
  function display(ms, reduced) {
    const { carry, options } = game
    if (carry) {
      if (!game.press) carry.progress = reduced ? 1 : Math.min(1, carry.progress + ms / 175)
      game.motion = carryPose(project, carry, options, ms, reduced)
      if (!game.motion) clear({ id: 'back' })
    }
    scene.draw(game.pose, options)
    const cursor = game.press?.begin ? game.press.down : game.keyFocus ? point() : null
    scene.marks(game.carry, game.motion, options, game.chosen ? null : cursor)
  }
  function select(p) {
    // Keyboard and prepared holds also allow the second, destination tap
    // when the player's pointer setting permits it. No live press is kept.
    if (picker.method === 'drag') return
    const event = { ...touch('keys', revision, p), item }
    picker.begin(event)
    picker.finish(event)
  }
  function choose() {
    const p = point()
    const grip = localGrip(scene.pick(p, game.foot), game.foot)
    if (!grip) return
    select(p)
    game.result = null
    game.carry = start(grip, p, game.foot)
  }
  function trial() {
    if (game.chosen || game.press) {
      clear({ id: 'back' })
      return
    }
    game.options.lift = 12
    game.options.angle = 90
    preview()
  }
  function preview() {
    spot = near
    choose()
    if (game.carry) game.carry.prepared = true
  }
  function key(name, shift, repeat) {
    if (game.press) return false
    const confirm = name === ' ' || name === 'Enter'
    if (!confirm && !Object.hasOwn(spots, name)) return false
    if (confirm && repeat) return true
    game.keyFocus = true
    const { carry } = game
    if (!carry) {
      if (confirm) choose()
      else {
        spot = spots[name]
        game.result = null
      }
      return true
    }
    if (confirm) {
      release(game.motion)
      return true
    }
    carry.kind = 'keys'
    carry.prepared = false
    carry.progress = 1
    let { x, z } = game.motion.seat
    if (!shift && (name === 'ArrowLeft' || name === 'ArrowRight')) {
      x = name === 'ArrowLeft' ? -42 : 42
      z = 0
    } else {
      const [dx, dz] = nudges[name]
      x = limit(x + dx, -57, 57)
      z = limit(z + dz, -26, 26)
    }
    carry.pointer = scene.destination(carry, game.options)(x, z)
    return true
  }
  function down(pointer, p) {
    if (game.press) return false
    game.keyFocus = false
    const pose = game.pose
    const hit = scene.pick(p, pose)
    const site = hit ? null : onPlate(project, p, game.target)
    if (!picker.begin({ ...touch(pointer, revision, p), item: hit ? item : null, site })) {
      if (game.chosen && picker.method === 'drag') clear({ id: 'back' })
      return false
    }
    game.result = null
    const begin = hit ? start(localGrip(hit, pose), p, pose) : null
    if (begin && game.carry) begin.progress = 1
    game.press = { down: p, begin, phase: 'press' }
    return true
  }
  function move(pointer, p) {
    if (!game.press || picker.owner !== pointer) return false
    const a = game.press
    a.phase = picker.move(pointer, p.u, p.v)
    if (a.phase === 'cancel') clear({ id: 'back' })
    if (a.phase === 'blocked') game.motion = game.carry = null
    if (a.phase === 'drag') {
      const c = game.carry = a.begin
      c.kind = 'drag'
      c.pointer = p
      // Let travel drive the twist. A quick delivery and a slow one have
      // the same final orientation, even with only a release sample.
      c.progress = Math.max(c.progress, Math.min(1, distance(p, a.down) / (scene.scale * 28)))
    }
    return true
  }
  function up(pointer, p) {
    if (!move(pointer, p) || !game.press) return
    const { phase, begin } = game.press
    const dragging = phase === 'drag'
    const attempt = dragging ? carryPose(project, game.carry, game.options, 0, false) : null
    const onItem = phase === 'press' && scene.pick(p, game.pose)
    const response = picker.finish({
      ...touch(pointer, revision, p), item: onItem ? item : null,
      site: onItem ? null : onPlate(project, p, game.target),
      drop: attempt?.fits ? game.target : null,
    })
    game.press = null
    if (response?.action === 'select') {
      game.carry = begin
    } else if (response?.action === 'drop' && response.site === game.target) {
      if (response.method === 'tap') {
        const yaw = game.foot.yaw + game.options.angle * turn
        commit({ x: game.target, z: 0, yaw })
      } else release(attempt)
    } else if (dragging) reject(attempt)
    else clear({ id: phase === 'blocked' ? 'blocked' : 'back' })
  }
  function commit({ x, z, yaw }) {
    game.foot = placed(x, z, yaw)
    clear({ id: 'placed' })
  }
  function release(attempt) {
    if (attempt?.fits) commit(attempt.seat)
    else reject(attempt)
  }
  function reject(attempt) {
    // A deliberate return to the original stand is just a cancellation.
    // In either case the exact prior x, z and yaw survive for the next grab.
    const back = !attempt || offset(attempt.seat, side(game.foot)) <= radius + 1e-9
    clear(back ? { id: 'back' } : { id: 'miss', distance: Math.max(0, attempt.distance - radius) })
  }
  return game
}
