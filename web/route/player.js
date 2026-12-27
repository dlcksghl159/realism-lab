import { preferences, defaults } from './shift.js'
import { Run } from './run.js'
import { mapping } from './mapping.js'
import { controls } from './controls.js'
import { Effects } from './sound.js'
import { makeStage } from './stage.js'
import { cover, posterPose } from './post.js'
import { q, write, ticket, runPanel, objective } from './panel.js'

const storageKey = 'realism-lab.dispatch.v1'
function read() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {}
  } catch {
    return {}
  }
}
const store = read()
const prefs = preferences({
  ...defaults,
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  ...store.preferences,
})
const book = {}
for (const route of ['jump', 'bridge']) {
  const n = store?.times?.[route]
  if (Number.isSafeInteger(n) && n > 0) book[route] = n
}
function save() {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ preferences: prefs, times: book, mapping: map.snapshot() }),
    )
  } catch {}
}
const query = new URL(location.href).searchParams
const shift = new Run(prefs)
const fx = new Effects(prefs)
const canvas = q('canvas'),
  sheet = q('settings')
const state = () => document.body.dataset.state
const set = (mode) => (document.body.dataset.state = mode)
const home = () => state() === 'home'
const playing = () => state() === 'run' && !sheet.open && !shift.drive
const active = () => state() === 'run' && !sheet.open
let stage,
  failed = false,
  manual = query.has('manual'),
  lastRun = null,
  lastNotice = -1,
  lite = false,
  autoLite = false
let input = '',
  baseline = false,
  activeMs = 0,
  begin = 0,
  dirty = true,
  slow = 0,
  sampled = 0,
  previous = 0,
  angle = null
const map = mapping(store?.mapping, save)
function kind(device) {
  if (input === device) return
  input = device
  document.body.dataset.input = device
  map.legend(device)
  dirty = true
}
kind(matchMedia('(pointer:coarse)').matches ? 'touch' : 'keyboard')
const configuration = {
  guidance: 'guide',
  auto: 'auto',
  align: 'align',
  reduced: 'motion',
  clock: 'clock',
  ghost: 'ghost',
  quality: 'quality',
  speed: 'sensitivity',
  sfx: 'sound',
  volume: 'volume',
}
function soundButton() {
  const sound = prefs.sound && prefs.volume > 0
  q('audio').firstElementChild.firstElementChild.setAttribute('href', sound ? '#sound' : '#mute')
  const label = sound ? 'Mute effects' : 'Enable effects'
  q('audio').setAttribute('aria-label', label)
  q('audio').title = label
}
function configure() {
  for (const [id, prop] of Object.entries(configuration)) {
    const f = q(id)
    if (f.type === 'checkbox') f.checked = id === 'reduced' ? !prefs[prop] : prefs[prop]
    else if (f.type === 'range') f.value = Math.round(prefs[prop] * 100)
    else f.value = prefs[prop]
  }
  soundButton()
}
for (const [id, prop] of Object.entries(configuration)) {
  const f = q(id)
  const change = () => {
    if (f.type === 'checkbox') prefs[prop] = id === 'reduced' ? !f.checked : f.checked
    else if (f.type === 'range') prefs[prop] = Number(f.value) / 100
    else prefs[prop] = f.value
    if (id === 'quality') {
      autoLite = false
      sampled = slow = 0
    }
    save()
    soundButton()
    dirty = true
  }
  f.addEventListener('input', change)
  f.addEventListener('change', change)
}
configure()
function show(message, ticks = 202) {
  if (!active()) return
  write(q('toast'), message)
  lastNotice = shift.game.tick + ticks
}
function start(path = null) {
  if (!stage || failed) return
  if (sheet.open) sheet.close()
  q('receipt').hidden = true
  q('inGame').removeAttribute('inert')
  q('chrome').removeAttribute('inert')
  document.body.toggleAttribute('data-watch', !!path)
  q('backToGame').hidden = !path
  q('pauseBtn').hidden = !!path
  q('shortcuts').hidden = !!path
  keys.release()
  shift.reset(path)
  set('run')
  canvas.focus({ preventScroll: true })
  lastNotice = -1
  baseline = false
  dirty = true
  activeMs = 0
  previous = 0
  begin = performance.now()
  if (path === 'bridge') shift.yaw = 0.479
  fx.enable()
  if (!path && prefs.ghost && lastRun) show('Cyan courier · your last run', 171)
  write(q('announce'), path ? 'Scripted route preview' : 'Collect the parcel from 01.')
  frame(0)
}
function title() {
  if (sheet.open) sheet.close()
  set('home')
  q('chrome').removeAttribute('inert')
  document.body.removeAttribute('data-watch')
  q('receipt').hidden = true
  keys.release()
  shift.reset()
  fx.mute()
  baseline = false
  activeMs = 0
  dirty = true
  q('start').focus({ preventScroll: true })
}
function finish() {
  const g = shift.game
  let isNew = false
  if (!shift.drive) {
    if (!book[g.cross] || book[g.cross] > g.steps) {
      book[g.cross] = g.steps
      isNew = true
      save()
    }
    lastRun = shift.track.rows.length < 5400 ? shift.track : null
  }
  set('result')
  q('inGame').setAttribute('inert', '')
  q('chrome').setAttribute('inert', '')
  keys.release()
  fx.motor(g)
  ticket(shift, book, isNew, lastRun)
}
function pause() {
  if (sheet.open) {
    closeSheet()
    return
  }
  if (state() === 'result') return
  if (shift.drive) {
    title()
    return
  }
  keys.release()
  shift.wipe()
  fx.mute()
  q('inPause').hidden = home()
  write(q('sheetTitle'), home() ? 'Settings' : 'Paused')
  configure()
  sheet.showModal()
  sheet.querySelector('.scroll').scrollTop = 0
  q(home() ? 'close' : 'resume').focus({ preventScroll: true })
}
function closeSheet() {
  if (!sheet.open) return
  sheet.close()
  if (active()) {
    begin = performance.now() - activeMs
    previous = 0
    fx.enable()
    canvas.focus({ preventScroll: true })
  } else q('prefs').focus({ preventScroll: true })
  dirty = true
}
function halt() {
  if (active()) {
    if (shift.drive) title()
    else pause()
  }
}
function light() {
  if (!active()) return
  baseline = !baseline
  show(
    baseline
      ? 'Flat fill · direct shadows kept'
      : lite
        ? 'Baked bounce restored'
        : 'Local light restored',
  )
  q('compare').blur()
  dirty = true
}
async function expand() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    show('Fullscreen unavailable')
  }
}
if (!document.fullscreenEnabled) q('expandBtn').hidden = true
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
  q('expandBtn').setAttribute('aria-label', label)
  map.legend()
  dirty = true
})
function toggle(action) {
  switch (action) {
    case 'start':
    case 'restart':
      return start()
    case 'new':
      return shift.drive ? title() : start()
    case 'pause':
      return pause()
    case 'full':
      return expand()
    case 'lighting':
      return light()
    case 'ghost':
      if (!lastRun) {
        show('Finish a run first')
        break
      }
      prefs.ghost = !prefs.ghost
      show(prefs.ghost ? 'Racing your last run' : 'Previous run hidden')
      save()
      break
    case 'guidance':
      prefs.guide = !prefs.guide
      show(prefs.guide ? 'Route markers on' : 'Route markers off')
      save()
      break
  }
}
function send(value, e) {
  if (!playing()) return
  const stamp = !e || e.timeStamp > 1e12 ? performance.now() : e.timeStamp
  shift.put(manual ? activeMs : Math.max(0, stamp - begin), value)
}
const keys = controls({
  map,
  kind,
  send,
  playing,
  home,
  panel: () => (sheet.open ? sheet : null),
  halt,
  toggle,
})
sheet.addEventListener('cancel', (e) => {
  e.preventDefault()
  closeSheet()
})
for (const [id, f] of Object.entries({
  prefs: pause,
  pauseBtn: pause,
  close: closeSheet,
  resume: closeSheet,
  expandBtn: expand,
  compare: light,
  audio: () => {
    if (prefs.volume <= 0) {
      prefs.volume = 0.36
      prefs.sound = true
    } else prefs.sound = !prefs.sound
    if (active()) fx.enable()
    fx.update()
    save()
    soundButton()
    if (active()) canvas.focus({ preventScroll: true })
  },
  start: () => start(),
  retry: () => start(),
  restartBtn: () => start(),
  quit: title,
  menu: title,
  demo: () => start(query.get('demo') === 'bridge' ? 'bridge' : 'jump'),
  backToGame: title,
  race: () => {
    prefs.ghost = true
    save()
    start()
  },
}))
  q(id).addEventListener('click', f)
function eventOutput() {
  for (const [event] of shift.events) {
    fx.event(event)
    if (event === 'respawn') show('Checkpoint restored', 106)
    if (event === 'across') show(shift.game.shortcut ? 'Belt cleared' : 'Bridge crossed', 101)
    if (event === 'bump' && shift.game.phase === 'pickup' && shift.game.z < 4.9)
      show('Collect the parcel on the left', 154)
    if (['loading', 'deliver', 'reset', 'respawn', 'sending', 'across'].includes(event))
      write(q('announce'), objective(shift.game)[2])
  }
}
function viewport() {
  const w = Math.max(1, innerWidth),
    h = Math.max(1, innerHeight)
  const force = prefs.quality
  lite =
    query.has('lite') ||
    force === 'lite' ||
    (force === 'auto' && (autoLite || matchMedia('(pointer:coarse)').matches))
  const target = lite ? 1036800 : 2177280
  const scale = Math.min(devicePixelRatio || 1, Math.sqrt(target / (w * h)), lite ? 1.17 : 1.67)
  stage.resize(Math.round(w * scale), Math.round(h * scale))
  return w / h
}
function frame(elapsed) {
  if (!stage || failed) return
  const aspect = viewport()
  const g = shift.game
  const hero = home()
  const pose = hero ? posterPose(shift.pose) : shift.pose
  angle = hero ? cover(aspect, 0, true) : shift.camera(aspect, elapsed)
  if (!angle) throw Error('No usable camera anchor')
  const ghost = active() && prefs.ghost && lastRun && !shift.drive ? lastRun.get(g.steps) : null
  stage.draw(g, pose, angle, { base: baseline, lite, comfort: !prefs.motion || hero, ghost })
  if (state() === 'run') runPanel(shift, stage, prefs, input, baseline, lastNotice, map.guide)
  dirty = false
}
function advance(time) {
  if (!active()) return
  const elapsed = Math.max(0, time - activeMs)
  activeMs = Math.max(time, activeMs)
  let count = 0
  for (;;) {
    const result = shift.advance(activeMs)
    eventOutput()
    count += result.count
    if (result.backlog <= 0 || count > HzLimit) break
  }
  const g = shift.game
  fx.motor(g)
  frame(Math.min(0.2, elapsed / 1000))
  if (g.phase === 'done') finish()
}
const HzLimit = 1200
function update() {
  if (failed || !stage) return
  if (!manual) {
    keys.poll()
    const now = performance.now()
    if (active()) {
      if (prefs.quality === 'auto' && !lite && previous && !shift.drive) {
        const lag = now - previous
        if (lag > 43 && lag < 250) slow++
        if (++sampled >= 58) {
          if (slow > 30) autoLite = true
          sampled = slow = 0
        }
      }
      previous = now
      advance(Math.max(0, now - begin))
    } else if (dirty) frame(0)
  } else if (dirty) frame(0)
  requestAnimationFrame(update)
}
addEventListener('resize', () => (dirty = true))
function fail(e) {
  failed = true
  fx.mute()
  if (sheet.open) sheet.close()
  set('home')
  q('receipt').hidden = true
  document.body.setAttribute('data-failed', '')
  q('loadtext').hidden = q('fallback').hidden = false
  write(q('loadtext'), 'This 3D scene needs WebGL 2. Reload to retry or watch the film.')
  if (e) console.warn('Last Dispatch', e.message || e)
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fail()
})
const ready = makeStage(canvas, (n, m) => {
  write(q('loadtext'), 'Loading depot · ' + Math.round((n * 94) / m) + '%')
})
  .then((s) => {
    stage = s
    if (failed) return false
    frame(0)
    q('loadtext').hidden = true
    write(q('start').firstElementChild, 'Start run')
    q('start').disabled = q('demo').disabled = false
    document.body.dataset.ready = ''
    if (query.get('run') === '1') start()
    update()
    return true
  })
  .catch((e) => {
    fail(e)
    return false
  })

window.advanceTime = async (ms) => {
  if (!Number.isFinite(ms) || ms < 0 || ms > 60000) throw RangeError('Advance by 0 to 60000 ms')
  manual = true
  if (!(await ready)) throw Error('WebGL 2 unavailable')
  keys.poll()
  if (active()) advance(activeMs + ms)
  else if (dirty) frame(0)
}
window.render_game_to_text = () => {
  const g = shift.game
  const { x, y, z, body, wheel } = shift.pose
  return JSON.stringify({
    ready: !!stage && !failed,
    failed,
    mode: sheet.open ? 'pause' : state(),
    route: shift.route,
    phase: g.phase,
    axes: 'Metres. +Y up, −Z toward dispatch, +X to the right of the sorting gate.',
    x,
    y,
    z,
    heading: body,
    wheel,
    velocity: [g.vx, g.vy, g.vz],
    goal: g.goal,
    near: g.near,
    carried: g.carrying,
    ground: g.grounded,
    falls: g.misses,
    jumps: g.boosts,
    crossing: g.cross,
    gate: g.gate,
    tick: g.tick,
    late: shift.queue.late,
    seconds: g.seconds,
    device: input,
    ghost: !!lastRun && prefs.ghost,
    camera: angle && {
      eye: angle.eye,
      anchor: angle.anchor,
      yaw: shift.yaw,
      pitch: shift.pitch,
      distance: angle.distance,
      held: angle.held,
    },
    light: baseline ? 'flat' : 'local',
    quality: lite ? 'light' : 'full',
    prefs,
    bests: book,
  })
}
