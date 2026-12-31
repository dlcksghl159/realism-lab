// Fixed paths from before.md. Distances are millimetres, time is in 60 Hz ticks.
import assert from 'node:assert/strict'
import { camera, grip } from '../pin/bench.mjs'
import { localGrip, pin, worldGrip } from '../pin/pin.mjs'

export const methods = ['Hover','Seat','Reserve','Distance']
export const views = ['overhead','oblique']
export const gestures = {
  pause: [[12,42],[20,42],[21,42]],
  away: [[12,42],[20,42],[26,24],[32,24],[33,24]],
  slow: [[12,30],[24,42],[25,42]],
  correct: [[12,37],[20,37],[23,40],[24,40]],
  fast: [[5,51],[6,48]],
  miss: [[5,51],[6,48.25]]
}

function interpolate(path,t) {
  let start = 0, from = -42
  for (const [end,to] of path) {
    if (t<=end) return from + (to-from)*(t-start)/(end-start)
    start = end
    from = to
  }
  throw Error('Missing endpoint')
}

export function point(view, q) {
  return view.project(q+grip.x, grip.y, grip.z)
}

function rest(view, q, h=0) {
  const pointer = point(view,q)
  const pose = pin(view.project, grip, pointer, {h,yaw:0})
  assert.ok(pose, 'No solution for '+q+' at height '+h)
  return {pointer, pose}
}

// The next press comes from the intended destination, independently of the
// carried pose. Hit the paper in the cap plane and capture a new local point.
function press(view, state, expected) {
  if (state.owner!==null || state.pose.h!==0) return false
  const pointer = point(view,expected)
  const hit = view.ray(pointer,grip.y)
  const onPaper = localGrip(hit,state.pose)
  if (!onPaper || Math.hypot(onPaper.x-grip.x,onPaper.z-grip.z)>1e-6) return false
  const next = pin(view.project,onPaper,pointer,{h:0,yaw:0})
  if (!next || next.limited || next.error>1e-6 ||
      Math.hypot(next.x-state.pose.x,next.z-state.pose.z)>1e-6) return false
  state.owner = 2
  return true
}

function difference(a,b) {
  return [a.u-b.u,a.v-b.v]
}

function advance(clock, inside, previous) {
  if (!inside) return Math.max(0,clock-1)
  return previous ? Math.min(6,clock+1) : clock
}

function height(method,clock,q) {
  if (method==='Hover') return 12
  const floor = method==='Seat' ? 0 : 3
  const p = method==='Distance' ? Math.max(0,6-Math.abs(q-42))/6 : clock/6
  return 12 + (floor-12)*p*p*(3-2*p)
}

function replay(view,method,name) {
  const path = gestures[name], end = path.at(-1)[0]
  const state = {owner:1,commits:0}
  let clock = 0, previous = false, stops = 0, error = 0, entries = 0, exits = 0, slide = 0
  const frames = []
  for (let tick=0; tick<=end; tick++) {
    const q = interpolate(path,tick)
    const {pointer,pose: seated} = rest(view,q)
    const inside = Math.hypot(seated.x-42,seated.z)<=6+1e-9
    const held = tick<end, up = !held && name!=='away'
    const success = up && inside
    if (held) clock = advance(clock,inside,previous)
    previous = inside
    const h = held ? height(method,clock,q) : 0
    const pose = h===0 ? seated : rest(view,q,h).pose
    const actual = worldGrip(grip,pose)
    const at = view.project(actual.x,actual.y,actual.z)
    error = Math.max(error,seated.error,pose.error,Math.hypot(at.u-pointer.u,at.v-pointer.v))
    stops += Number(seated.limited || pose.limited)
    state.pose = pose
    if (!held) {
      state.owner = null
      if (success) state.commits++
      else state.pose = {x:-42,z:0,h:0,yaw:0}
    }
    if (!held && !success) break // Exclude the reset from both motion records.
    const before = frames.at(-1)
    if (held && before) {
      const old = before.pose
      if (old.h>0 && h===0) entries++
      if (old.h===0 && h>0) exits++
      if (old.h===0 && h===0) slide += Math.hypot(pose.x-old.x,pose.z-old.z)
    }
    const {x,z} = pose, ref = view.project(seated.x,0,seated.z)
    const base = difference(view.project(x,h,z),ref)
    const cast = difference(view.project(x+.72*h,0,z+.36*h),ref)
    frames.push({tick,q,pointer,pose,held,base,cast})
  }
  const expected = name==='miss' || name==='away' ? -42 : path.at(-1)[1]
  const final = state.pose
  const fresh = press(view,state,expected)
  assert.equal(state.commits,Number(expected!==-42))
  assert.ok(Math.hypot(final.x-expected,final.z,final.h)<1e-6)
  assert.ok(fresh && state.owner===2)
  function measure(key) {
    const steps = frames.slice(1).map((f,i) => {
      const a = f[key], b = frames[i][key]
      return Math.hypot(a[0]-b[0],a[1]-b[1])
    })
    const peak = Math.max(...steps)
    const tick = 1 + steps.findIndex(x => peak-x<=1e-6)
    return [peak,tick,state.commits ? steps.at(-1) : '-']
  }
  const stats = [...measure('cast'),...measure('base'),entries,exits,slide,
    state.commits,final.x,Number(fresh),stops,error]
  return {frames,stats}
}

export function run() {
  const lines = [['view','width','method','path','castPeak','castTick','castUp',
    'basePeak','baseTick','baseUp','entries','exits','slide','commits','finalX','grab','stops','error']]
  const art = {}
  for (const kind of views) for (const [width,height] of [[288,216],[960,600]]) {
    const view = camera(kind,width,height), routes = {}
    for (const method of methods) {
      const cases = routes[method] = {}
      for (const name of Object.keys(gestures)) {
        const {frames,stats} = replay(view,method,name)
        cases[name] = frames
        lines.push([kind,width,method,name,...stats.map((x,i) => i===stats.length-1 ?
          x.toExponential(3) : typeof x==='number' ? +x.toFixed(8) : x)])
      }
      assert.deepEqual(cases.pause.slice(0,21),cases.away.slice(0,21))
    }
    assert.deepEqual(routes.Reserve.slow,routes.Distance.slow)
    if (width===288) {
      const ref = {}
      for (const q of [-42,37,42,48]) ref[q] = rest(view,q)
      for (const h of [3,12]) ref['h'+h] = rest(view,42,h)
      art[kind] = {routes,ref}
    }
  }
  return {motion:lines.map(row=>row.join('\t')).join('\n')+'\n',art}
}
