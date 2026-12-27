import { Raycaster, Vector2, Box3, Vector3 } from 'three'
import { studio } from './studio.js'
import { views } from './optics.js'
import { equipment } from './pour.js'
import { Shot, Meter, recipes, shotState, maximum } from './shot.js'
import { params, t } from './strings.js'

const $ = (s) => document.querySelector(s)
const label = (s, value) => {
  const e = $(s)
  e.setAttribute('aria-label', value)
  e.title = value
}
const write = (s, value) => {
  const e = $(s)
  if (e.textContent !== value) e.textContent = value
}
const canvas = $('canvas'),
  pump = $('#pump'),
  dialog = $('#guide')
const clamp = (x, y, z) => Math.max(y, Math.min(z, x))
const game = new Shot(),
  meter = new Meter(game)
const testing = params.has('check')
const pad = (n) => String(n).padStart(2, '0')
const ml = (amount) => (amount / 1000).toFixed(2)
const live = () => game.state.phase !== 'ready' && game.time < game.state.end + 0.9
const blocked = () => document.hidden || dialog.open
let app,
  rig,
  dirty = true,
  manual = false,
  moved = 0,
  samples = 0,
  failed = false,
  light = 1
document.documentElement.lang = t.lang
document.title = t.title + ' · Realism Lab'
for (const key of ['light', 'zero', 'help', 'full', 'hide', 'restore', 'close']) label('#' + key, t[key])
label('#poses', t.camera)
label('canvas', t.scene)
for (const key of ['brief', 'restore', 'movie', 'story']) write('#' + key, t[key])
write('output', t.loading)
write('#light span', t.mode[light])
write('.brand small', t.title)
const root = '../'
$('.brand').href = root
$('#story').href = root
for (const [i, k] of [t.drag, t.wheel, ...t.keys].entries()) {
  const dt = document.createElement('dt'),
    dd = document.createElement('dd')
  dt.textContent = k
  dd.textContent = t.ops[i]
  $('dl').append(dt, dd)
}
function display() {
  const { state, recipe, pass, error, goal } = game
  const phase = state.phase
  const target = goal.target / 1000
  const delta = goal.tolerance / 1000
  const next = recipe + 1 < recipes.length
  let line = t.hint,
    cmd = t.start
  if (phase === 'brewing' || phase === 'pressure') {
    line = phase === 'pressure' ? t.warm : t.brewing
    cmd = t.stop
  } else if (phase === 'settling') {
    line = t.settle
    cmd = t.rest
  } else if (phase === 'done') {
    cmd = pass ? (next ? t.next : t.again) : t.retry
    line = pass ? (next ? t.pass : t.win) : state.auto ? t.auto : error < 0 ? t.low : t.high
  }
  write('#number', pad(recipe + 1) + ' / ' + pad(recipes.length))
  write('#task', phase === 'done' ? (pass ? t.done : t.miss) : t.task)
  write('#vol', ml(state.amount))
  const suffix =
    phase === 'done'
      ? (error >= 0 ? '+' : '−') + ml(Math.abs(error))
      : t.goal + ' ' + target + ' ± ' + delta
  write('#objective', suffix + ' mL')
  const pct = (x) => (100 * x) / maximum + '%'
  const track = $('#track').style
  track.setProperty('--lo', pct(goal.target - goal.tolerance))
  track.setProperty('--range', pct(2 * goal.tolerance))
  $('#track i').style.width = pct(state.amount)
  $('#track u').style.left = pct(state.amount)
  $('#track u').style.width = pct(Math.max(0, state.sent - state.amount))
  write('#line', line)
  write('#pump span', cmd)
  pump.disabled = phase === 'settling'
  pump.toggleAttribute('data-pouring', state.flowing)
}
function render(at) {
  rig.show(game.state)
  app.draw()
  display()
  samples = 0
  moved = at
  dirty = false
}
function tick(at) {
  if (live()) {
    meter.frame(at)
    dirty = true
  }
}
function raf() {
  if (failed || manual) return
  if (!blocked()) {
    const now = performance.now()
    tick(now)
    if (dirty) render(now)
    else if (app.quality && now - moved > 200 && samples < 16) app.draw(++samples)
  }
  requestAnimationFrame(raf)
}
function act(event) {
  if (!app || blocked()) return
  if (manual) game.action()
  else if (!meter.press(event?.timeStamp, performance.now())) return
  dirty = true
  display()
}
function select(i) {
  const s = app.status
  s.view = i
  s.angle = s.tilt = 0
  s.zoom = 1
  ;[...$('#poses').children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
  dirty = true
}
function rotate(x, y) {
  const s = app.status
  s.angle = clamp(s.angle + x, -0.54, 0.54)
  s.tilt = clamp(s.tilt + y, -0.25, [0.36, 0.33, 0.34, 0.22, 0.36][s.view])
  dirty = true
}
function zoom(f) {
  app.status.zoom = clamp(app.status.zoom * f, 0.72, 2.6)
  dirty = true
}
const ray = new Raycaster(),
  ndc = new Vector2()
function hit(x, y, occlusion = false) {
  const rect = canvas.getBoundingClientRect()
  ndc.set((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height)
  ray.setFromCamera(ndc, app.camera)
  const box = new Box3().setFromObject(app.nodes.switch, true).expandByScalar(0.004)
  const at = ray.ray.intersectBox(box, new Vector3())
  if (!at || !occlusion) return !!at
  const entries = ray.intersectObject(app.scene, true)
  const first = entries.find((m) => m.object.visible && m.object !== rig.jet.mesh)
  return !first || first.distance >= at.distanceTo(app.camera.position) - 0.003
}
function drag() {
  const points = new Map()
  let tap = null
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, [e.clientX, e.clientY])
    tap = points.size === 1 ? [e.clientX, e.clientY] : null
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    points.delete(e.pointerId)
    tap = null
  }
  canvas.onpointerup = (e) => {
    if (
      tap &&
      points.size === 1 &&
      Math.hypot(tap[0] - e.clientX, tap[1] - e.clientY) < 7 &&
      hit(e.clientX, e.clientY, true)
    )
      act(e)
    tap = null
    points.delete(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!points.has(e.pointerId)) {
      if (e.pointerType === 'mouse') canvas.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : ''
      return
    }
    const [x, y] = points.get(e.pointerId),
      dx = e.clientX - x,
      dy = e.clientY - y
    if (tap && Math.hypot(tap[0] - e.clientX, tap[1] - e.clientY) > 6) tap = null
    if (points.size === 1) rotate(-dx * 0.0028, dy * 0.0025)
    else {
      const [ox, oy] = [...points].find(([k]) => k !== e.pointerId)[1]
      zoom(Math.hypot(x + dx - ox, y + dy - oy) / Math.max(1, Math.hypot(x - ox, y - oy)))
    }
    points.set(e.pointerId, [e.clientX, e.clientY])
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 22 : 1), -210, 210) * 0.0014))
  }
  canvas.ondblclick = (e) => {
    if (!hit(e.clientX, e.clientY)) select(app.status.view)
  }
}
function compare(enabled) {
  light = +enabled
  for (const k of ['useFill', 'ambientOcclusion', 'localMirrors']) app.controls[k].value = light
  $('#light').setAttribute('aria-pressed', String(enabled))
  write('#light span', t.mode[light])
  dirty = true
}
function hide(value) {
  for (const elem of document.querySelectorAll('.chrome')) elem.hidden = value
  $('#restore').hidden = !value
}
function connect() {
  t.names.forEach((name, i) => {
    const b = document.createElement('button')
    const number = document.createElement('small')
    number.textContent = pad(i + 1)
    number.setAttribute('aria-hidden', 'true')
    b.append(number, name)
    b.onclick = () => select(i)
    $('#poses').appendChild(b)
  })
  select(app.status.view)
  drag()
  pump.onclick = act
  $('#light').onclick = () => compare(!light)
  $('#zero').onclick = () => select(app.status.view)
  $('#hide').onclick = () => hide(true)
  $('#restore').onclick = () => hide(false)
  const full = $('#full')
  full.hidden = !document.fullscreenEnabled
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      full.hidden = true
    }
  }
  function syncPause() {
    if (!manual) meter.pause(blocked(), performance.now())
    dirty = true
  }
  $('#help').onclick = () => {
    dialog.showModal()
    syncPause()
  }
  $('#close').onclick = () => dialog.close()
  dialog.onclose = syncPause
  document.addEventListener('visibilitychange', syncPause)
  addEventListener('resize', () => {
    app.resize()
    dirty = true
    if (!failed && !document.hidden) render(performance.now())
  })
  // Space belongs to the pump from the press onward. Immediately after a
  // touch a focused button can still generate a click at key release.
  // Cancel only the release paired with a handled shortcut. Keep Enter
  // and separate pointer or assistive clicks on their native paths.
  let pumpSpace = false
  const isSpace = (e) => e.code === 'Space' || e.key === ' '
  addEventListener('keyup', (e) => {
    if (!pumpSpace || !isSpace(e)) return
    pumpSpace = false
    e.preventDefault()
  })
  addEventListener('blur', () => {
    pumpSpace = false
  })
  addEventListener('keydown', (e) => {
    if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return
    const k = e.key.toLowerCase()
    const angles = {
      arrowleft: [-0.05, 0],
      arrowright: [0.05, 0],
      arrowup: [0, 0.046],
      arrowdown: [0, -0.046],
    }
    if (Object.hasOwn(angles, k)) {
      e.preventDefault()
      rotate(...angles[k])
      return
    }
    if (isSpace(e)) {
      e.preventDefault()
      if (!e.repeat) {
        pumpSpace = true
        act(e)
      }
      return
    }
    if (e.repeat) return
    if (/^[1-5]$/.test(k)) select(Number(k) - 1)
    if (k === 'b') compare(!light)
    if (k === 'r') select(app.status.view)
    if (k === 'h') hide($('#restore').hidden)
    if (k === 'f' && !full.hidden) full.click()
    if (k === '?') $('#help').click()
  })
}
function fail(msg) {
  failed = true
  write('output', msg)
  $('progress').hidden = true
  $('#load').hidden = false
}
canvas.addEventListener('webglcontextlost', () => fail(t.failed))
const ready = (async () => {
  const progress = $('progress')
  const s = await studio(canvas, (p) => (progress.value = Math.max(progress.value, 0.7 * p)))
  progress.value = 0.78
  write('output', t.warming)
  rig = await equipment(s)
  app = s
  connect()
  progress.value = 0.92
  if (!app.software) {
    rig.show(shotState(0.709))
    app.draw()
  }
  render(performance.now())
  progress.value = 1
  if (failed) return false
  $('#load').hidden = true
  meter.pause(blocked(), performance.now())
  requestAnimationFrame(raf)
  return true
})().catch((e) => {
  console.error(e)
  fail(t.error)
  return false
})
window.advanceTime = async (ms) => {
  manual = true
  if (!(await ready)) throw Error('3D unavailable')
  if (!blocked()) game.update(ms / 1000)
  if (ms > 0 || dirty) render(performance.now())
}
window.render_game_to_text = () =>
  JSON.stringify(
    failed
      ? { error: true }
      : !app
        ? { loading: true }
        : {
            coordinates: 'metres, +X right, +Y up, +Z front',
            camera: views[app.status.view].id,
            angle: app.status.angle,
            tilt: app.status.tilt,
            zoom: app.status.zoom,
            light,
            round: game.recipe + 1,
            phase: game.state.phase,
            seconds: game.time,
            ml: game.state.amount / 1000,
            airMl: (game.state.sent - game.state.amount) / 1000,
            target: game.goal.target / 1000,
            tolerance: game.goal.tolerance / 1000,
            bar: game.state.bar,
            jet: game.state.jet,
            automatic: game.state.auto,
            pass: game.pass,
            paused: blocked(),
            button: $('#pump span').textContent,
            solver: rig.field.n,
            software: app.software,
          },
  )
if (testing) {
  window.checkBar = {
    ready,
    select,
    act,
    compare,
    render,
    game,
    get app() {
      return app
    },
    get rig() {
      return rig
    },
    clean() {
      hide(true)
      $('#restore').hidden = true
    },
    pin(n) {
      for (let j = 1; j <= n; j++) app.draw(j)
    },
    switchPoint() {
      const p = new Box3()
        .setFromObject(app.nodes.switch, true)
        .getCenter(new Vector3())
        .project(app.camera)
      return [(p.x + 1) * 0.5 * innerWidth, (1 - p.y) * 0.5 * innerHeight]
    },
  }
}
