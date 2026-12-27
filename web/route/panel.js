import { Waypoint } from './marker.js'
import { elapsedClock, Hz } from './courier.js'

export const q = (id) => document.getElementById(id)
export const write = (node, value) => {
  if (node.textContent !== value) node.textContent = value
}
const clamp = (k, l, h) => Math.min(h, Math.max(l, k))
const legend = {
  keyboard: [
    ['WASD', 'Drive'],
    ['Space', 'Jump'],
    ['E', 'Handle parcel'],
    ['Drag', 'Look'],
    ['C', 'Face target'],
    ['Arrows', 'Drive'],
    ['J / L', 'Turn camera'],
    ['I / K', 'Tilt camera'],
    ['Shift', 'Drive slowly'],
    ['P / Esc', 'Pause'],
    ['R', 'Restart'],
    ['B', 'Compare lighting'],
    ['G', 'Race previous run'],
    ['H', 'Toggle guide'],
    ['F', 'Fullscreen'],
  ],
  touch: [
    ['Left stick', 'Drive'],
    ['Up arrow', 'Jump'],
    ['Box', 'Handle parcel'],
    ['Drag scene', 'Look'],
    ['Crosshair', 'Face target'],
    ['Pause', 'Settings and retry'],
  ],
  gamepad: [
    ['Left stick', 'Drive'],
    ['A', 'Jump'],
    ['X', 'Handle parcel'],
    ['Right stick', 'Look'],
    ['RB', 'Face target'],
    ['Menu', 'Pause'],
    ['D-pad', 'Navigate settings'],
    ['A / B', 'Select or close'],
  ],
}
const routeName = { jump: 'Jump', bridge: 'Bridge' }
export function hintKeys(which) {
  const rows = legend[which]
  for (const [id, n] of [
    ['learn', 4],
    ['shortcuts', 5],
    ['controls', rows.length],
  ]) {
    const f = document.createDocumentFragment()
    for (const [key, label] of rows.slice(0, n)) {
      const row = document.createElement(id === 'controls' ? 'div' : 'span')
      if (id === 'controls') {
        const dt = document.createElement('dt'),
          dd = document.createElement('dd')
        dt.textContent = label
        dd.textContent = key
        row.append(dt, dd)
      } else {
        const text = document.createElement('kbd')
        text.textContent = key
        row.append(text, label)
      }
      f.appendChild(row)
    }
    q(id).replaceChildren(f)
  }
  q('prompt').firstElementChild.textContent = which === 'gamepad' ? 'X' : 'E'
}
export function ticket(shift, book, isNew, ghost) {
  const s = shift.game
  const type = s.cross
  const run = shift.drive
  q('receipt').hidden = false
  write(q('time'), elapsedClock(s.seconds))
  write(q('stamp'), run ? 'Demo complete' : 'Delivered')
  write(
    q('record'),
    run
      ? 'Scripted example · no record saved'
      : isNew
        ? 'New best on the ' + routeName[type].toLowerCase() + ' route'
        : 'Try the ' + (type === 'bridge' ? 'jump' : 'bridge') + ' route next',
  )
  write(q('taken'), routeName[type] || 'Direct')
  write(q('jumps'), String(s.boosts))
  write(q('falls'), String(s.misses))
  for (const [id, kind] of [
    ['fast', 'jump'],
    ['easy', 'bridge'],
  ])
    write(q(id), book[kind] ? elapsedClock(book[kind] / Hz) : '—')
  write(q('retry').firstElementChild, run ? 'Start run' : 'Drive again')
  q('race').hidden = !ghost || !!run
  write(q('announce'), (run ? 'Demo complete. ' : 'Delivered. ') + s.seconds.toFixed(2) + ' seconds.')
  q('retry').focus({ preventScroll: true })
}

export function objective(s) {
  if (s.phase === 'reset') return ['↺', 'Recovery', 'Back to checkpoint']
  if (s.phase === 'loading') return ['01', 'Arrivals', 'Loading parcel']
  if (s.phase === 'sending' || s.phase === 'done') return ['02', 'Dispatch', 'Parcel delivered']
  switch (s.goal.key) {
    case '01':
      return ['01', 'Arrivals', 'Collect the parcel']
    case 'A':
      return ['A', 'Sorting', 'Drive through A']
    case 'B':
      return ['B', 'Transfer', s.x > 2.5 ? 'Cross the bridge' : 'Jump or take the bridge']
    case 'C':
      return ['C', 'Sorting', 'Drive through C']
    default:
      return ['02', 'Dispatch', 'Deliver the parcel']
  }
}

export function placeMarker(shift, stage, rect) {
  const s = shift.game
  const goal = s.goal
  const distance = Math.hypot(goal.x - s.x, goal.z - s.z)
  const height = goal.key === 'B' ? 0.82 : 1.266
  const [nx, ny, front] = stage.project(goal.x, height, goal.z)
  const w = rect.w,
    h = rect.h
  let dx = (nx * w) / 2,
    dy = (-ny * h) / 2
  if (!front) {
    const a = goal.x - s.x,
      b = goal.z - s.z
    dx = (a * Math.cos(shift.yaw) - b * Math.sin(shift.yaw)) * w
    dy = (a * Math.sin(shift.yaw) + b * Math.cos(shift.yaw)) * h * 0.63
  }
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
    dx = 0
    dy = h
  }
  const horizontal = Math.max(1, w * 0.5 - rect.inset)
  const lift = h / 2 - rect.top
  const drop = h / 2 - rect.bottom
  const scale = Math.max(1, Math.abs(dx) / horizontal, -dy / Math.max(1, lift), dy / Math.max(1, drop))
  const edge = !front || scale > 1
  if (edge && !front && scale === 1) {
    const factor = Math.max(1, Math.abs(dx) / horizontal + Math.abs(dy) / Math.max(1, drop))
    dx /= factor
    dy = drop
  }
  const x = clamp(w / 2 + dx / scale, rect.inset, w - rect.inset)
  const y = clamp(h / 2 + dy / scale - (edge ? 0 : 42), rect.top, Math.max(rect.top, h - rect.bottom))
  return { x, y, edge, angle: edge ? Math.atan2(-dx, dy) : 0, distance }
}
const waypoint = new Waypoint()
export function runPanel(shift, stage, prefs, input, baseline, until, layout = waypoint) {
  const g = shift.game,
    goal = g.goal
  const [code, place, instruction] = objective(g)
  const watch = !!shift.drive
  const touch = input === 'touch'
  const small = innerWidth <= 780 && innerHeight > 540
  const short = innerHeight <= 540
  const near = !g.busy && g.near && g.grounded
  q('prompt').hidden = !near || !!prefs.auto
  const drop = g.phase === 'deliver'
  const reset = g.phase === 'reset'
  q('use').classList.toggle('near', near)
  write(q('prompt').lastElementChild, drop ? 'Deliver parcel' : 'Load parcel')
  write(q('badge'), code)
  write(q('leg'), watch ? 'Demo · ' + routeName[shift.route] : place)
  write(q('jobLabel'), instruction)
  document.body.toggleAttribute(
    'data-cool',
    ['C', '02'].includes(code) || goal.kind === 'Take the bridge',
  )
  q('timer').hidden = !prefs.clock && !watch
  const clock = elapsedClock(g.seconds)
  write(q('timer').firstChild, clock.slice(0, -4))
  write(q('timer').lastChild, clock.slice(-4))
  q('landing').style.opacity = prefs.motion ? Math.max(g.land, g.bump * 0.62, g.blink * 0.206) : 0
  q('recovery').hidden = !reset
  write(q('recovery'), g.pick ? 'Parcel safe · retrying' : 'Back to the start')
  const hide = watch || near || g.busy || !prefs.guide
  q('guide').hidden = hide
  const active = !!prefs.guide && !reset && !near
  let hint = ''
  if (active && g.phase === 'pickup' && !g.started)
    hint = touch
      ? 'Drive with the left stick'
      : input === 'gamepad'
        ? 'Move the left stick to start'
        : 'Drive to the parcel to start'
  if (active && g.phase === 'deliver' && goal.key === 'B' && g.grounded && g.x < 2.5) {
    const press = touch ? '↑' : input === 'gamepad' ? 'A' : 'Space'
    hint =
      g.z < -2.32
        ? 'Press ' + press + ' to jump'
        : g.misses
          ? 'Try the blue bridge on the right'
          : 'Jump at the chevrons or take the blue bridge'
  }
  if (active && g.phase === 'deliver' && goal.key === 'C' && g.x > 1.42) hint = 'Turn left toward gate C'
  if (g.phase === 'loading') hint = 'Parcel secured'
  if (g.phase === 'sending') hint = 'Dispatching…'
  if (g.blink > 0.42 && !g.busy && !near) hint = 'Move closer to bay ' + (drop ? '02' : '01')
  if (touch && short && hint.length > 35) hint = 'Jump ↑ or take the bridge'
  q('hint').hidden = !hint
  write(q('hint'), hint)
  q('toast').hidden = until < g.tick
  q('compare').setAttribute('aria-pressed', String(baseline))
  write(q('compare').lastElementChild, baseline ? 'Flat fill' : 'Lighting')
  if (hide || g.tick < 2) layout?.reset()
  if (!hide) {
    const top = short ? 79 : touch || small ? 134 : 107
    const bottom = touch && !short ? Math.min(243, innerHeight * 0.383) : short ? 83 : 138
    const ideal = placeMarker(shift, stage, {
      w: innerWidth,
      h: innerHeight,
      top,
      bottom,
      inset: touch && short ? 89 : 72,
    })
    const mark = q('guide')
    const a = layout ? layout.place(shift, stage, ideal, innerWidth, innerHeight) : ideal
    if (!a) {
      mark.hidden = true
      return
    }
    mark.classList.toggle('compact', !!a.compact)
    mark.style.left = Math.round(a.x) + 'px'
    mark.style.top = Math.round(a.y) + 'px'
    mark.style.setProperty('--angle', a.angle.toFixed(4) + 'rad')
    mark.style.setProperty(
      '--radius',
      a.edge ? Math.round(28 + 22 * Math.abs(Math.sin(a.angle))) + 'px' : '28px',
    )
    write(q('distance'), (a.distance < 3 ? a.distance.toFixed(1) : Math.round(a.distance)) + ' m')
  }
}
