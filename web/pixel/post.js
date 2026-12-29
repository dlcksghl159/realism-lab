import { newRun, advance, firstDraft, camera, hz, height, boxes, roofs } from './route.mjs'
import { effects, badge } from './effects.js'
import { survey } from './survey.js'
import { district } from './district.js'

const $ = (id) => document.getElementById(id)
const all = (q) => Array.from(document.querySelectorAll(q))
const root = $('arcade'),
  canvas = $('view'),
  menu = $('menu'),
  field = $('field')
const settings = ['grid', 'pace', 'auto', 'marks', 'full', 'gentle', 'showtime']
const render = district(),
  fx = effects()
badge(document.querySelector('.logo'))
const stopStudy = survey(render)
const keys = new Map(),
  buttons = all('[data-key]')
const query = new URLSearchParams(location.search)
const valid = (option) => Array.from($(option).options).some((el) => el.value === query.get(option))
if (valid('grid')) $('grid').value = query.get('grid')
if (valid('pace')) $('pace').value = query.get('pace')
$('gentle').checked = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('gentle')
for (const key of ['auto', 'marks', 'full']) $(key).checked = query.has(key)
let run = newRun(),
  mode = 'ready',
  stowed,
  menuKind
let zoom = 1,
  period = 0,
  previous = 0,
  autoClock = true,
  heldJump = false,
  pressed = false,
  dirty = true,
  time = 0
let seal = 0
let drawnState = null,
  prior = null,
  hasPad = false
let report = '',
  until = 0
const watching = () => mode === 'watch'
const running = () => mode === 'play' || watching()
const any = (key) => Array.from(keys.values()).includes(key)
const pad = (n) => String(n).padStart(2, '0')
const timeText = (t) => Math.floor(t / 60) + ':' + pad(Math.floor(t % 60))
function say(msg, duration = 145) {
  report = msg
  until = run.tick + duration
  $('report').textContent = msg
  dirty = true
}
function resize() {
  const rect = field.getBoundingClientRect()
  const d = Math.min(3, devicePixelRatio || 1)
  const windowHeight = window.innerHeight
  const freeH =
    windowHeight -
    document.querySelector('header').offsetHeight -
    document.querySelector('.dock').offsetHeight -
    2
  const width = Math.floor(rect.width * d + 0.001)
  const maxWidth = rect.width < 490 ? (d <= 1.05 ? 176 : 224) : 266
  const preferred = Math.max(1, Math.round(width / (rect.width < 490 ? 233 : 328)))
  zoom = Math.max(1, Math.min(preferred, Math.floor(width / maxWidth), Math.floor((freeH * d) / height)))
  if (rect.width < 490 && d === 1 && width >= 352 && freeH >= 360) zoom = 2
  const w = Math.max(1, Math.min(width, zoom * 512))
  if (canvas.width !== w || canvas.height !== height * zoom) {
    canvas.width = w
    canvas.height = height * zoom
  }
  canvas.style.width = w / d + 'px'
  canvas.style.height = (height * zoom) / d + 'px'
  if (w < width) field.style.background = '#0e1024'
  dirty = true
  paint()
}
function info() {
  for (const [i, mark] of all('.journey i').entries()) {
    mark.style.left = (100 * boxes[i].x) / boxes.at(-1).x + '%'
    mark.classList.toggle('sent', run.delivered[i])
  }
  const n = run.delivered.filter(Boolean).length
  $('count').textContent = n + ' / 3'
  $('paws').style.width = Math.min(100, (run.x / boxes.at(-1).x) * 100) + '%'
  $('clock').textContent = timeText(run.tick / hz)
  $('clock').hidden = !$('showtime').checked
  $('pause').disabled = !running()
  $('watch').disabled = run.arrived
  $('watch').querySelector('span').textContent = watching() ? 'Take over' : 'Watch route'
  const readyMessage = $('auto').checked
    ? 'Press Jump or Right to start running.'
    : 'Run right to deliver 3 letters.'
  const hint = run.arrived
    ? 'All three letters delivered!'
    : watching()
      ? 'Watch the jumps or take over with any game control.'
      : mode === 'ready'
        ? readyMessage + ($('full').checked ? ' Tap for a full leap.' : ' Hold jump for distance.')
        : $('marks').checked
          ? 'Move right. Hold Jump on the green marks.'
          : $('full').checked
            ? 'Tap Jump for a full leap. Deliver to each red box.'
            : 'Hold Jump to clear a gap. Tap for a short hop.'
  if ($('rules').textContent !== hint) $('rules').textContent = hint
  const message = run.drop ? 'Missed! Back to the last roof.' : run.tick < until ? report : ''
  $('subtitle').textContent = message
  $('subtitle').hidden = !message
  for (const button of buttons) button.classList.toggle('down', any(button.dataset.key))
}
function paint() {
  const alone = $('gentle').checked
  const frame = { ...run }
  if (mode === 'ready') frame.tick = alone ? 0 : Math.floor(time)
  if (run.arrived) {
    frame.tick += Math.floor(seal)
    frame.vx = 0
  }
  if (prior && !menu.open && running() && !run.drop && !prior.drop && autoClock) {
    for (const k of ['x', 'y', 'turn', 'run'])
      frame[k] = prior[k] + (run[k] - prior[k]) * Math.min(1, Math.max(0, period))
  }
  const now = running() ? run.tick : time
  drawnState = render(canvas, frame, zoom, {
    mode: $('grid').value,
    still: alone,
    time: now,
    guide: $('marks').checked && !watching(),
  })
  info()
  dirty = false
}
function release() {
  keys.clear()
  pressed = false
  heldJump = false
  previous = 0
  dirty = true
}
function replace(phase = 'ready', s = newRun()) {
  release()
  run = s
  mode = phase
  period = seal = 0
  prior = null
  report = ''
  until = 0
  if (menu.open) menu.close()
  if (running()) {
    stopStudy()
    canvas.focus({ preventScroll: true })
  }
  paint()
}
function watch() {
  if (watching()) {
    takeOver()
    paint()
    return
  }
  stowed = { run, mode }
  replace('watch')
}
function takeOver() {
  if (!watching()) return
  mode = 'play'
  stowed = null
  canvas.focus({ preventScroll: true })
  say('Your turn', 86)
}
function leavePreview() {
  const hold = stowed
  stowed = null
  replace(hold?.mode || 'ready', hold?.run)
}
function reset() {
  stowed = null
  replace()
  canvas.focus({ preventScroll: true })
}
function openMenu(kind) {
  if (menu.open) return
  release()
  stopStudy()
  menuKind = kind
  const done = kind === 'arrival',
    inspect = kind === 'settings'
  const viewer = watching() || mode === 'watched'
  $('menu-title').textContent = done
    ? viewer
      ? 'Route complete'
      : 'Letters delivered!'
    : inspect
      ? 'Game settings'
      : 'Paused'
  $('summary').textContent = done
    ? viewer
      ? 'Miso delivered all three letters. Take a turn on the same route.'
      : `3 of 3 letters · ${timeText(run.tick / hz)} · ${run.attempts} ${run.attempts === 1 ? 'fall' : 'falls'}`
    : 'Hold Jump to cross each gap. Pass a red box to deliver its letter.'
  $('settings').hidden = done
  $('continue').textContent = done ? 'Play again' : running() ? 'Resume' : 'Done'
  $('again').hidden = mode === 'ready'
  $('again').textContent = done ? 'Watch route' : 'Restart'
  $('return').hidden = !viewer
  $('return').textContent = stowed?.mode === 'play' ? 'Return to my run' : 'Leave preview'
  $('close').hidden = done
  $('menu-hint').hidden = done
  menu.showModal()
  $('continue').focus({ preventScroll: true })
  if (done) menu.scrollTop = 0
}
function resume() {
  if (menuKind === 'arrival') {
    reset()
    return
  }
  menu.close()
  release()
  dirty = true
  if (running()) canvas.focus({ preventScroll: true })
}
function pause() {
  if (menu.open) resume()
  else if (running()) openMenu('pause')
}
menu.addEventListener('cancel', (e) => {
  e.preventDefault()
  resume()
})
$('continue').onclick = $('close').onclick = resume
$('again').onclick = () => {
  const play = menuKind === 'arrival'
  reset()
  if (play) watch()
}
$('return').onclick = leavePreview
$('watch').onclick = watch
$('pause').onclick = pause
$('options').onclick = () => openMenu('settings')
for (const id of settings)
  $(id).onchange = () => {
    dirty = true
    paint()
  }
$('sound').onclick = () => {
  const on = fx.toggle()
  $('sound').setAttribute('aria-pressed', String(on))
  $('sound')
    .querySelector('use')
    .setAttribute('href', on ? '#loud' : '#quiet')
  if (running()) canvas.focus({ preventScroll: true })
}
function screen(open) {
  root.classList.toggle('expanded', open)
  $('size').setAttribute('aria-pressed', String(open))
  $('size').title = open ? 'Leave full screen (F)' : 'Full screen (F)'
  $('size')
    .querySelector('use')
    .setAttribute('href', open ? '#small' : '#wide')
  resize()
}
async function fullscreen() {
  const open = !root.classList.contains('expanded')
  screen(open)
  try {
    if (open && root.requestFullscreen) await root.requestFullscreen()
    if (!open && document.fullscreenElement === root) await document.exitFullscreen()
  } catch {
    /* Keep the page-sized view when native full screen is unavailable. */
  }
  if (running()) canvas.focus({ preventScroll: true })
}
$('size').onclick = fullscreen
document.addEventListener('fullscreenchange', () => screen(document.fullscreenElement === root))

function down(id, key) {
  if (menu.open || keys.has(id)) return
  if (mode === 'ready') {
    mode = 'play'
    report = ''
    until = 0
    previous = 0
    stopStudy()
  } else if (watching()) takeOver()
  if (mode !== 'play') return
  if (key === 'jump' && !any('jump')) pressed = true
  keys.set(id, key)
  heldJump = any('jump')
  if (document.activeElement !== canvas) canvas.focus({ preventScroll: true })
  dirty = true
}
function up(id) {
  keys.delete(id)
  heldJump = any('jump')
  dirty = true
}
function point(el, key) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    down('point' + e.pointerId, key)
  })
  for (const kind of ['lostpointercapture', 'pointerup', 'pointercancel'])
    el.addEventListener(kind, (e) => up('point' + e.pointerId))
  el.addEventListener('contextmenu', (e) => e.preventDefault())
  if (el !== canvas)
    el.onclick = (e) => {
      if (e.detail === 0) {
        down('assist', key)
        up('assist')
      }
    }
}
for (const b of buttons) point(b, b.dataset.key)
point(canvas, 'jump')
const codes = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
}
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return
  if (menu.open) {
    if (e.code === 'KeyP' && !e.repeat) resume()
    return
  }
  if (e.target.closest?.('#study,footer') || field.getBoundingClientRect().bottom <= 0) return
  const key = codes[e.code]
  if (e.target.matches('button,a') && ['Space', 'Enter'].includes(e.code)) return
  if (key) {
    e.preventDefault()
    if (!e.repeat) down(e.code, key)
  } else if (!e.repeat) {
    if (e.code === 'KeyF') fullscreen()
    if (e.code === 'KeyP') pause()
    if (e.code === 'Escape') {
      if (root.classList.contains('expanded')) fullscreen()
      else pause()
    }
  }
})
window.addEventListener('keyup', (e) => {
  if (codes[e.code]) up(e.code)
})
const away = () => {
  if (!offscreen && running() && !menu.open) openMenu('pause')
  release()
}
window.addEventListener('blur', away)
window.addEventListener('pagehide', away)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) away()
})
new IntersectionObserver(([item]) => {
  offscreen = !item.isIntersecting
  if (offscreen) release()
  previous = 0
}).observe(field)
let padState = null,
  connected = null,
  offscreen = false
function padInput() {
  if (!navigator.getGamepads || offscreen) return
  let ctl
  try {
    ctl = Array.from(navigator.getGamepads()).find((g) => g?.mapping === 'standard')
  } catch {
    return
  }
  if (!ctl) {
    if (hasPad) {
      const held = keys.has('pad-left') || keys.has('pad-right') || keys.has('pad-jump')
      hasPad = false
      connected = null
      padState = null
      if (held) away()
    }
    return
  }
  const key = (i) => !!ctl.buttons[i]?.pressed
  const x = ctl.axes[0] ?? 0,
    y = ctl.axes[1] ?? 0
  const next = {
    left: key(14) || x < -0.5,
    right: key(15) || x > 0.5,
    jump: key(0),
    up: key(12) || y < -0.5,
    down: key(13) || y > 0.5,
    start: key(9),
    back: key(1),
  }
  if (connected !== ctl.index) {
    padState = next
    connected = ctl.index
    hasPad = true
    return
  }
  const old = padState
  const hit = (k) => next[k] && !old[k]
  padState = next
  if (hit('start') || hit('back')) {
    if (mode === 'ready' && !menu.open) openMenu('settings')
    else pause()
    return
  }
  if (menu.open) {
    const active = document.activeElement
    const move = hit('down') ? 1 : hit('up') ? -1 : 0
    if (move) {
      const options = all('dialog button,dialog input,dialog select').filter(
        (el) => el.getClientRects().length,
      )
      options[(options.indexOf(active) + move + options.length) % options.length]?.focus()
      document.body.classList.add('using-pad')
    } else if (active.tagName === 'SELECT' && (hit('left') || hit('right'))) {
      const n = active.options.length
      active.selectedIndex = (active.selectedIndex + (hit('left') ? -1 : 1) + n) % n
      active.dispatchEvent(new Event('change'))
    } else if (hit('jump') && active.tagName !== 'SELECT') active.click()
    return
  }
  for (const action of ['left', 'right', 'jump']) {
    if (hit(action)) down('pad-' + action, action)
    else if (!next[action] && old[action]) up('pad-' + action)
  }
}
for (const evt of ['keydown', 'pointerdown'])
  document.addEventListener(evt, () => document.body.classList.remove('using-pad'), true)
function tick() {
  const left = any('left')
  const direction = (left ? -1 : 0) + (any('right') || ($('auto').checked && !left) ? 1 : 0)
  const input = watching()
    ? firstDraft(run)
    : { direction, press: pressed, hold: heldJump || $('full').checked }
  pressed = false
  prior = { x: run.x, y: run.y, turn: run.turn, run: run.run, drop: run.drop }
  advance(run, input)
  for (const e of run.events) {
    if (e.tick !== run.tick) continue
    if (e.type !== 'finish') fx.play(e.type)
    if (e.type === 'letter') say('Delivered!  ' + run.delivered.filter(Boolean).length + ' / 3', 115)
    if (e.type === 'retry') say('Hold Jump near the edge.', 96)
  }
  if (run.arrived) {
    mode = watching() ? 'watched' : 'done'
    release()
    seal = 0
  }
}
function update(seconds) {
  if (offscreen || document.hidden) return
  if (!menu.open) {
    time += seconds * hz
    if (running()) {
      period += seconds * hz * Number($('pace').value)
      while (period >= 1 - 1e-9 && running()) {
        period--
        tick()
      }
      dirty = true
    } else if (run.arrived) {
      period += seconds * hz
    } else if (!$('gentle').checked && Math.floor(time / 4) !== Math.floor((time - seconds * hz) / 4))
      dirty = true
    if (run.arrived) {
      seal = Math.min(90, seal + period)
      period = 0
      dirty = true
      if (seal >= 90 || $('gentle').checked) openMenu('arrival')
    }
  }
  if (dirty) paint()
}
function loop(t) {
  padInput()
  const dt = previous ? Math.max(0, Math.min((t - previous) / 1000, 0.1)) : 0
  previous = t
  if (autoClock) update(dt)
  requestAnimationFrame(loop)
}
new ResizeObserver(resize).observe(document.querySelector('header'))
window.addEventListener('resize', resize)
resize()
if (query.has('watch')) watch()
window.render_game_to_text = () =>
  JSON.stringify({
    name: 'Rooftop Post',
    mode,
    dialog: menu.open ? menuKind : null,
    clock: run.tick,
    offscreen,
    coordinates:
      'Art pixels from the upper left, x right and y down. The courier position is the foot anchor.',
    x: run.x,
    y: run.y,
    vx: run.vx,
    vy: run.vy,
    roof: run.ground,
    grace: run.grace,
    buffer: run.pending,
    falls: run.attempts,
    mail: boxes.map((b, i) => ({ ...b, delivered: run.delivered[i] })),
    roofs: roofs.map((r) => [r.x, r.end, r.y]),
    options: Object.fromEntries(
      settings.map((id) => [id, $(id).type === 'checkbox' ? $(id).checked : $(id).value]),
    ),
    display: { ...drawnState, zoom, canvas: [canvas.width, canvas.height] },
    input: Array.from(keys.values()),
    actions:
      'Right or D to run, left or A to return. Hold jump with Space, W or Up. P pauses. F expands.',
  })
window.advanceTime = (ms) => {
  if (!Number.isFinite(ms) || ms < 0 || ms > 300000)
    throw RangeError('Advance from zero to five minutes')
  autoClock = false
  update(ms / 1000)
  paint()
}
window.resumeGameTime = () => {
  previous = 0
  autoClock = true
}
requestAnimationFrame(loop)
