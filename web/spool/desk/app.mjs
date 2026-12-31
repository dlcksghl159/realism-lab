import { defaults, pack, unpack } from './address.mjs'
import { placed, side, turn } from './carry.mjs'
import { makeScene } from './scene.mjs'
import { makeGame } from './game.mjs'
import { $, all, controls, languages, set, status, tr, translate } from './labels.mjs'

const stage = $('stage')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const scene = makeScene(stage, lost, () => refresh())
const game = makeGame(scene)
let language, frame = 0, last = 0, hashJob = 0, linkJob = 0
let initialized = false, keyboard = false, savedAt = -Infinity

const address = () => pack(language, game.options, game.foot, game.still())
function save() {
  clearTimeout(hashJob)
  if (game.press) return
  const hash = address()
  if (location.hash === hash) return
  try {
    history.replaceState(null, '', hash)
    savedAt = performance.now()
  } catch {}
}
function closeLink() {
  $('sharing').hidden = true
  $('url').hidden = true
  set('notice', '')
  linkJob++
}
function dismissLink() {
  closeLink()
  $('share').focus()
}
function changed(delay = 0) {
  closeLink()
  clearTimeout(hashJob)
  // Repeated arrow presses and rapid comparisons can exceed browser limits
  // on changes to history. The explicit copy action uses the current pose.
  const pause = Math.max(delay, savedAt + 360 - performance.now())
  if (pause > 0) hashJob = setTimeout(save, pause)
  else save()
}
async function copy() {
  save()
  const id = ++linkJob
  const base = location.protocol === 'file:' ? 'https://dlcksghl159.github.io/realism-lab/spool/' :
    location.href.split('#')[0]
  $('url').value = base + address()
  let copied = false
  try {
    await navigator.clipboard.writeText($('url').value)
    copied = true
  } catch {}
  if (id !== linkJob) return
  $('sharing').hidden = false
  $('url').hidden = copied
  set('notice', tr(copied ? 'copied' : 'copy'))
  if (!copied) {
    $('url').focus()
    $('url').select()
    $('url').scrollLeft = 0
  }
}

function refresh() {
  controls(game, scene, motion.matches)
}
function paint(ms = 0) {
  game.display(ms, motion.matches)
  status(game)
  if (game.wantsFrame && !frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  } else if (!game.wantsFrame && frame) {
    cancelAnimationFrame(frame)
    frame = 0
  }
}
function tick(t) {
  frame = 0
  paint(Math.max(0, t - last))
  if (frame) last = t
}
function resize() {
  if (!initialized) return
  const hold = game.still()
  if (scene.size()) {
    if (game.press) cancel()
    scene.draw(game.foot, game.options)
    game.resize(hold)
    paint()
  }
}
function begin({ language: tag, options, foot, hold, trial }) {
  language = tag
  translate(language)
  const desired = options.view
  options.view = scene.open(desired)
  scene.size()
  scene.draw(foot, options)
  game.reset(options, foot, options.view === desired ? hold : null)
  if (trial) {
    game.trial()
    if (game.carry) game.carry.progress = 1
  }
  refresh()
  paint()
  initialized = true
  $('loading').hidden = true
  document.body.dataset.ready = 'true'
  savedAt = -Infinity
  changed()
}
function lost() {
  if (!initialized) return
  if (scene.view === '3d') switchView('2d')
  refresh()
}
function switchView(view) {
  if (view === scene.view) return
  // End real input on a camera change. A prepared comparison can be
  // repeated as a new press, with a fresh pick on the new drawing.
  const repeat = game.carry?.prepared && !game.press
  cancel()
  game.options.view = scene.open(view)
  scene.size()
  if (repeat && !scene.unavailable) {
    scene.draw(game.foot, game.options)
    game.preview()
    if (game.carry) game.carry.progress = 1
  }
  refresh()
  paint()
  changed()
}
function release(pointer) {
  if (pointer != null && stage.hasPointerCapture(pointer)) stage.releasePointerCapture(pointer)
}
function cancel(pointer) {
  if (pointer !== undefined && game.current !== pointer) return
  const owner = game.current
  if (game.chosen || game.press) {
    game.clear({ id: 'back' })
    release(owner)
    stage.style.cursor = ''
    paint()
    changed()
  }
}
function reset() {
  cancel()
  const q = { ...defaults(), view: scene.view }
  game.reset(q, placed(-42, 0, 0), null)
  refresh()
  paint()
  changed()
}

function hover(p) {
  if (game.press) return
  const cursor = scene.pick(p, game.pose) ? game.options.method === 'tap' ? 'pointer' : 'grab' :
    game.chosen ? 'pointer' : ''
  if (stage.style.cursor !== cursor) stage.style.cursor = cursor
}
stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || game.press) return
  resize()
  keyboard = false
  const id = event.pointerId
  if (!game.down(id, scene.local(event))) {
    paint()
    changed()
    return
  }
  event.preventDefault()
  closeLink()
  stage.focus({ preventScroll: true })
  try { stage.setPointerCapture(id) } catch {
    cancel(id)
    return
  }
  stage.style.cursor = game.options.method === 'tap' ? 'pointer' : 'grabbing'
  paint()
})
function samples(event) {
  // The largest excursion can be a coalesced sample midway through a return.
  for (const p of event.getCoalescedEvents?.() || []) game.move(event.pointerId, scene.local(p))
}
stage.addEventListener('pointermove', event => {
  if (!event.isPrimary) return
  if (game.current !== event.pointerId) {
    if (event.pointerType !== 'touch') hover(scene.local(event))
    return
  }
  samples(event)
  if (game.move(event.pointerId, scene.local(event))) paint()
})
stage.addEventListener('pointerup', event => {
  const id = event.pointerId
  if (game.current !== id) return
  samples(event)
  const p = scene.local(event)
  game.up(id, p)
  release(id)
  paint()
  hover(p)
  changed()
})
for (const type of ['lostpointercapture', 'pointercancel'])
  stage.addEventListener(type, event => cancel(event.pointerId))
stage.addEventListener('contextmenu', e => { if (game.press) e.preventDefault() })
window.addEventListener('blur', () => cancel())
window.addEventListener('pagehide', () => cancel())
document.addEventListener('visibilitychange', () => { if (document.hidden) cancel() })
window.addEventListener('pointerdown', () => { keyboard = false }, true)
document.addEventListener('focusin', event => {
  const note = $('sharing')
  if (!note.hidden && !note.contains(event.target) && event.target !== $('share')) closeLink()
})
stage.addEventListener('focus', () => {
  if (!initialized || !keyboard) return
  game.keyFocus = true
  paint()
})
stage.addEventListener('blur', () => {
  if (!initialized) return
  game.keyFocus = false
  paint()
})
function key(name, shift = false, repeat = false) {
  if (!game.key(name, shift, repeat)) return false
  paint()
  changed(80)
  return true
}
stage.addEventListener('click', e => {
  // Some browsers deliver a zero-detail click at the end of a real tap.
  // Only an activation without a pointing device needs a second path.
  if (e.detail !== 0 || e.pointerType || e.pointerId > 0 || game.press) return
  if (game.chosen) key(game.target < 0 ? 'ArrowLeft' : 'ArrowRight')
  key(' ')
})
async function fullscreen() {
  if (!document.fullscreenEnabled) return
  cancel()
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {}
}
function help() {
  cancel()
  $('instructions').showModal()
  $('instructions').scrollTop = 0
}
document.addEventListener('keydown', event => {
  keyboard = true
  if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing ||
      $('instructions').open) return
  if (event.key === 'Escape') {
    if (!$('sharing').hidden) {
      dismissLink()
      return
    }
    cancel()
    closeLink()
    return
  }
  if (event.target === stage && key(event.key, event.shiftKey, event.repeat)) {
    event.preventDefault()
    return
  }
  if (event.target.closest('input, select, textarea, [contenteditable]') || event.repeat) return
  const action = { f: fullscreen, r: reset, '?': help }[event.key.toLowerCase()]
  if (typeof action === 'function') {
    event.preventDefault()
    action()
  }
})
document.addEventListener('fullscreenchange', () => { resize(); refresh() })
$('fullscreen').onclick = fullscreen
$('help').onclick = help
$('close').onclick = () => $('instructions').close()
$('reset').onclick = reset
$('share').onclick = copy
$('dismiss').onclick = dismissLink
$('lang').onchange = event => {
  if (game.press) cancel()
  language = event.target.value
  translate(language)
  refresh()
  paint()
  resize()
  changed()
}
for (const b of all('[data-view]')) b.onclick = () => switchView(b.dataset.view)
for (const b of all('[data-mode]')) b.onclick = () => {
  if (game.press) cancel()
  game.options.mode = b.dataset.mode
  refresh()
  paint()
  changed()
}
$('trial').onclick = () => {
  if (game.press) cancel()
  game.trial()
  refresh()
  paint()
  changed()
}
for (const id of ['lift', 'angle', 'contact', 'cast', 'guides', 'approach', 'method']) {
  const input = $(id)
  const range = input.type === 'range'
  input.addEventListener(range ? 'input' : 'change', () => {
    if (game.press || id === 'method') cancel()
    game.options[id] = range ? input.valueAsNumber : input.type === 'checkbox' ? input.checked : input.value
    if (id === 'method') game.reset(game.options, game.foot, null)
    refresh()
    paint()
    changed(range ? 130 : 0)
  })
}
motion.addEventListener('change', () => { refresh(); paint() })
window.addEventListener('resize', resize)
new ResizeObserver(resize).observe(stage)
window.addEventListener('hashchange', () => {
  const next = unpack(location.hash, languages)
  if (game.press) cancel()
  begin(next)
})

// A compact snapshot of the physical state, the two coordinate systems and
// useful interaction points. No readback or network is required.
function describe() {
  const { foot, pose, target, options, carry, motion, result } = game
  const yaw = foot.yaw + options.angle * turn
  const cap = scene.capAt(pose)
  return {
    coordinates: 'mm from table center, x right, z near, h up. Yaw in radians, +x turns toward -z. ' +
      'u,v in CSS pixels from board top left, right and down.',
    language, view: scene.view, fallback: scene.unavailable, options, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    board: scene.dimensions, pixels: scene.pixels, state: document.body.dataset.state,
    owner: game.current, selected: game.settled, result,
    foot, ring: side(foot), offset: game.seatOffset, pose, cap,
    handle: scene.project(pose.x, 26 + pose.h, pose.z + 6),
    target: { x: target, z: 0, point: scene.project(target, 0, 0), radius: 6 },
    cursor: game.keyFocus && !carry ? game.point() : null,
    hold: carry && {
      grip: carry.grip, pointer: carry.pointer, progress: carry.progress, kind: carry.kind,
      aim: scene.destination(carry, options)(target, 0), yaw,
      seat: motion.seat, distance: motion.distance, fits: motion.fits, descending: motion.descending,
    },
    message: $('hand').textContent, hint: $('hint').textContent,
  }
}
window.advanceTime = ms => {
  if (!Number.isFinite(ms) || ms < 0) return
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  paint(ms)
}
window.render_game_to_text = () => JSON.stringify(describe())

begin(unpack(location.hash, languages))
