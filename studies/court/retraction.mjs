/** Measure penetration time, arm reach and joint travel after the confirmed touch. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { Bout, handInFrame } from '../../web/court/bout.js'
import { mixRoute } from './routes.mjs'
import { articulated } from './separation.mjs'
import { dummy } from './rig-fixture.mjs'
import { demonstrate } from '../../web/court/demo.js'
const rig = dummy()
const mm = (x) => Math.round(x * 1e6) / 1000

function inspect(f) {
  const h = rig.fit(f.pose, f.feet, f.flex, handInFrame(f))
  const marker = (name) =>
    rig.targets[rig.i[name]]
      .clone()
      .applyAxisAngle(new Vector3(0, 1, 0), f.yaw)
      .add(new Vector3(f.x, 0, f.z))
  const grip = marker('sword')
  const reach = Math.max(h.arm.error, rig.leftovers.armL, rig.leftovers.armR)
  return {
    grip,
    knee: [marker('shinR'), marker('shinL')],
    tip: new Vector3(0, 0.059, 0.926).applyQuaternion(f.weapon.q).add(grip),
    reach,
    leg: Math.max(rig.leftovers.footL, rig.leftovers.footR),
  }
}
function check(input, ordinal, opts) {
  const g = new Bout({ target: 'rim', ...opts })
  let event
  while (!event && g.clock.wall < 1260) {
    g.step(input(g))
    if (g.touch?.wall === g.clock.wall && ['hit', 'score'].includes(g.touch.key) && --ordinal === 0)
      event = g.touch
  }
  if (!event) return null
  const a = event.attacker
  const measure = {
    key: event.key,
    move: event.key === 'hit' ? event.kind : event.move,
    at: event.wall,
    freeze: g.clock.remaining,
    inside: 0,
    firstFree: -1,
    last: -1,
    peak: 0,
    arm: 0,
    miss: 0,
    leg: 0,
    foot: 0,
    hand: 0,
    knee: 0,
    tip: 0,
  }
  const act = g.clock.action
  let previous = inspect(g.frames()[a]),
    count = 0
  const root = []
  while (g.clock.action < act + 40) {
    g.step()
    if (g.clock.action === act) continue
    assert.equal(g.touch, event)
    const view = g.frames(),
      f = view[a]
    const elapsed = g.clock.action - act
    const item = inspect(f)
    if (articulated(f, view[1 - a])) {
      measure.inside++
      measure.last = elapsed
      measure.peak = Math.max(measure.peak, ++count)
    } else {
      if (measure.firstFree < 0) measure.firstFree = elapsed
      count = 0
    }
    measure.arm = Math.max(measure.arm, mm(item.reach))
    measure.miss += Number(item.reach > 0.001)
    measure.leg = Math.max(measure.leg, mm(item.leg))
    measure.foot += Number(item.leg > 0.001)
    measure.hand = Math.max(measure.hand, mm(item.grip.distanceTo(previous.grip)))
    measure.knee = Math.max(measure.knee, ...item.knee.map((v, i) => mm(v.distanceTo(previous.knee[i]))))
    measure.tip = Math.max(measure.tip, mm(item.tip.distanceTo(previous.tip)))
    previous = item
    root.push(view.map((actor) => [actor.x, actor.z, actor.yaw, actor.action, actor.age]))
  }
  return { measure, event, root }
}
const entries = [],
  empty = []
function pair(key, ordinal, fn, options = {}) {
  const old = check(fn, ordinal, options)
  const test = check(fn, ordinal, { ...options, resist: true })
  const revision = check(fn, ordinal, { ...options, resist: 'firm' })
  if (!old) {
    assert(!test && !revision)
    empty.push(key)
    return
  }
  assert.deepEqual(old.event, revision.event)
  assert.deepEqual(old.root, revision.root)
  assert.deepEqual(old.event, test.event)
  assert.deepEqual(old.root, test.root)
  for (const [i, a] of [old, test, revision].entries())
    entries.push({ route: key, policy: ['through', 'check', 'firm'][i], ...a.measure })
}
for (let i = 1; i <= 3; i++) {
  pair('play-' + i, i, demonstrate)
  pair('idle-' + i, i, () => ({}))
}
for (let wait = 1; wait <= 50; wait++) {
  pair('reply-' + wait, 1, (g) => {
    if (g.touch?.key === 'parry')
      return { edges: g.clock.wall + 1 === g.touch.wall + wait ? ['slash'] : [] }
    return demonstrate(g)
  })
}
for (let i = 0; i < 96; i++) {
  const tape = mixRoute(i + 4621).inputs
  pair('mix-' + i, 1, (g) => tape[g.clock.wall], { practice: true, pattern: [i % 2 ? 'cross' : 'high'] })
}
for (let i = 0; i < 144; i++) {
  const tape = mixRoute(i + 87001).inputs
  pair('more-' + i, 1, (g) => tape[g.clock.wall], {
    practice: true,
    pattern: [i % 2 ? 'cross' : 'high'],
  })
}
console.log('Tapes with no qualifying touch', empty)
const fields = Object.keys(entries[0])
const csv =
  [fields.join(','), ...entries.map((r) => fields.map((k) => r[k]).join(','))].join('\n') + '\n'
const path = new URL('withdraw.csv', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(path, csv)
else if (!process.argv.includes('--trial'))
  assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), csv)
for (const policy of ['through', 'check', 'firm']) {
  for (const subset of ['show', 'reply', 'mix', 'more']) {
    const rows = entries.filter(
      (r) =>
        r.policy === policy &&
        (subset === 'show' ? /^(play|idle)/.test(r.route) : r.route.startsWith(subset)),
    )
    const sum = (k) => rows.reduce((n, r) => n + r[k], 0)
    const max = (k) => Math.max(...rows.map((r) => r[k]))
    console.log(
      policy,
      subset,
      rows.length,
      rows.filter((r) => r.inside).length,
      sum('inside'),
      max('peak'),
      'arm',
      max('arm'),
      sum('miss'),
      'leg',
      max('leg'),
      sum('foot'),
      'jump',
      max('hand'),
      max('knee'),
      max('tip'),
    )
  }
}
