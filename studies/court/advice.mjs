/** Paired action probes. A result includes a new command and its own consequence. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { preview, decision, directed, room } from '../../web/court/coach.js'
import { Bout, cue, openToCut, stepClearance } from '../../web/court/bout.js'
import { actions, angleTo, gap, yawAngle } from '../../web/court/motion.js'

const base = { target: 'rim', resist: 'firm' }
const expected = { ward: 'parry', slip: 'miss', slash: 'score' }
const original = { crossNow: 'ward', highNow: 'slip', opening: 'slash' }

function copy(source, fields = source) {
  return Object.assign(Object.create(Object.getPrototypeOf(source)), fields)
}
function fork(g) {
  // Frame records, past events, attack curves and queued values are immutable here.
  // Do not serialize functions, Three.js objects or control prototypes.
  const actor = (f) => ({ ...f, walk: copy(f.walk, structuredClone(f.walk)) })
  return Object.assign(copy(g), {
    clock: copy(g.clock),
    reply: copy(g.reply),
    player: actor(g.player),
    enemy: actor(g.enemy),
    inputs: [],
    events: [],
    pendingFeet: g.pendingFeet.slice(),
  })
}
export function run(g, axes, key, tap) {
  let fired = false
  const first = g.ordinal
  for (let d = 0; d < 130; d++) {
    const n = g.ordinal
    g.step(tap && d === 0 ? { ...axes, edges: [key] } : axes)
    const firedNow = g.ordinal - n
    for (const e of g.events.slice(g.events.length - firedNow)) {
      if (e.id < first) continue
      if (e.key === 'command' && d === e.wait)
        fired = e.cmd === key || (key === 'slash' && e.cmd === 'counter')
      const ended =
        key === 'slash' ? ['score', 'blocked', 'short', 'hit', 'windup'] : ['hit', 'parry', 'miss']
      if (ended.includes(e.key)) {
        assert.equal(g.unsure, 0)
        return { out: e.key, fired: +fired, due: d + 1, ok: +(fired && e.key === expected[key]) }
      }
    }
    if (key === 'slash' && !openToCut(g.enemy)) break
  }
  return { out: 'closed', fired: +fired, due: 0, ok: 0 }
}
function record(g) {
  const a = g.player,
    b = g.enemy
  return {
    wall: g.clock.wall,
    move: b.action,
    age: b.age,
    hero: a.action || '-',
    held: a.age,
    pending: g.reply.pending?.value.cmd || '-',
    stop: g.clock.remaining,
    dist: gap(a, b),
    r: Math.hypot(a.x, a.z),
    incoming: yawAngle(angleTo(b, a) - b.yaw),
    facing: yawAngle(angleTo(a, b) - a.yaw),
    drift: a.vx * Math.cos(a.yaw) - a.vz * Math.sin(a.yaw),
    push: a.vx * Math.sin(a.yaw) + a.vz * Math.cos(a.yaw),
    boost: b.boost,
  }
}
function probe(g, route, key, axes, inputs, full) {
  const sample = { route: route.id, key, side: axes.side, forward: axes.forward, ...record(g) }
  const state = decision(g, axes)
  assert.equal(state.key, key)
  const rules = {
    preview: +preview(state),
    directed: +directed(state),
    room: +room(g, state),
    space: key === 'slip' ? stepClearance(g, state) : -1,
  }
  const tap = run(fork(g), axes, key, true)
  const wait = key === 'slip' ? run(fork(g), axes, key, false).out : '-'
  if (full) {
    const h = new Bout({ ...base, pattern: [route.attack] })
    for (const input of inputs) h.step(input)
    assert.deepEqual(record(h), record(g))
    assert.deepEqual(run(h, axes, key, true), tap)
  }
  return { ...sample, old: +(original[cue(g)] === key), ...tap, wait, replay: +full, ...rules }
}

function* keyboard() {
  for (const attack of ['cross', 'high']) {
    let k = 0
    const add = (side, forward, start, end, at = -1, cmd, after = Infinity) => ({
      id: attack[0] + k++,
      attack,
      axes: (t) => (t >= start && t < end ? { side, forward } : { side: 0, forward: 0 }),
      press: (t) =>
        t === at ? [cmd || (attack === 'high' ? 'slip' : 'ward')] : t === after ? ['slash'] : [],
    })
    const signal = actions[attack].signal
    yield add(0, 0, 0, 0)
    yield add(0, 0, 0, 0, signal)
    yield add(0, 0, 0, 0, signal, undefined, attack === 'high' ? 136 : 89)
    yield add(0, 0, 0, 0, signal - 22)
    yield add(0, 0, 0, 0, signal, 'slash')
    yield add(0, 0, 0, 0, signal, attack === 'high' ? 'ward' : 'slip')
    for (const [side, forward] of [
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      yield add(side, forward, 0, 400)
      yield add(side, forward, signal + 5, 400)
      yield add(side, forward, 2, signal - 4, signal + 6)
      yield add(side, forward, signal - 14, signal + 30, signal + 9)
      yield add(side, forward, signal + 38, signal + 92, signal)
    }
  }
}
function* analog(begin, n) {
  for (let i = begin; i < begin + n; i++) {
    let s = i
    const rng = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
    const pick = (a) => a[Math.floor(rng() * a.length)]
    for (let j = 0; j < 6; j++) rng()
    const attack = i % 2 ? 'high' : 'cross'
    const neutral = { side: 0, forward: 0 }
    function axis() {
      const th = Math.PI * 2 * rng(),
        r = 0.24 + 0.76 * rng()
      return rng() < 0.32 ? neutral : { side: r * Math.cos(th), forward: r * Math.sin(th) }
    }
    const one = axis(),
      two = axis(),
      three = axis()
    const onset = Math.round(rng() * 92) - 48
    const signal = actions[attack].signal
    const change = Math.max(onset + 4, signal + Math.round(47 * rng()) - 14)
    const next = change + Math.round(91 * rng()) + 8
    const cmd = pick(['ward', 'slip', 'slash', '-', '-', attack === 'high' ? 'slip' : 'ward'])
    const at = signal + Math.round(66 * rng()) - 29
    const reply = at + (attack === 'high' ? 59 : 39) + Math.floor((rng() - 0.5) * 31)
    yield {
      attack,
      id: 'a' + i,
      axes: (t) => (t < onset ? neutral : t < change ? one : t < next ? two : three),
      press: (t) => (t === at && cmd !== '-' ? [cmd] : t === reply && i % 4 <= 1 ? ['slash'] : []),
    }
  }
}

function gather(route) {
  const g = new Bout({ ...base, pattern: [route.attack] })
  const rows = [],
    tape = []
  const start = actions[route.attack].signal - 20
  let origin
  while (g.clock.wall < 650) {
    const b = g.enemy
    if (g.number > 1 || (origin !== undefined && !['cross', 'high', 'open'].includes(b.action))) break
    if (b.action && origin === undefined) origin = g.clock.wall
    const t = origin === undefined ? Math.min(-1, g.clock.wall - 96) : g.clock.wall - origin
    const axes = origin === undefined && g.clock.wall >= 240 ? { side: 0, forward: 0 } : route.axes(t),
      edges = origin === undefined ? [] : route.press(t)
    if (origin !== undefined) {
      if (b.hit) break
      const key = openToCut(b)
        ? 'slash'
        : b.age >= start && b.age <= actions[route.attack].end
          ? route.attack === 'high'
            ? 'slip'
            : 'ward'
          : null
      if (key)
        rows.push({
          ...probe(g, route, key, axes, tape, rows.length % 79 === 13 || rows.length === 0),
          change: edges[0] || '-',
        })
    }
    const input = { ...axes, edges }
    tape.push(input)
    g.step(input)
  }
  assert.notEqual(origin, undefined, route.id)
  return rows
}
function save(name, rows) {
  const cols = Object.keys(rows[0])
  const csv = cols.join(',') + '\n' + rows.map((r) => cols.map((k) => r[k]).join(',')).join('\n') + '\n'
  const path = new URL('advice-' + name + '.csv.gz', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(path, gzipSync(csv, { level: 9 }))
  else assert(gunzipSync(readFileSync(path)).equals(Buffer.from(csv)), path.href)
}
if (process.argv[1]?.endsWith('advice.mjs')) {
  const name = process.argv.includes('--transfer')
    ? 'transfer'
    : process.argv.includes('--fresh')
      ? 'fresh'
      : process.argv.includes('--analog')
        ? 'analog'
        : 'keys'
  const routes =
    name === 'keys'
      ? keyboard()
      : name === 'transfer'
        ? analog(20701, 384)
        : analog(name === 'analog' ? 14001 : 17001, 144)
  const rows = []
  let count = 0
  for (const route of routes) {
    rows.push(...gather(route))
    if (++count % 24 === 0) console.log(name, count, rows.length)
  }
  save(name, rows)
  console.log(name, count, rows.length, rows.filter((r) => r.replay).length)
}
