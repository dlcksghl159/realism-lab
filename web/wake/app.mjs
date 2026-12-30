import { drawSection } from './section.mjs'
import { renderer, small } from './renderer.mjs'
import { drawGuide, chart } from './overlay.mjs'
import { modes, defaultSettings, length } from './motion.mjs'
import { clamp, tau } from './space.mjs'
import { buildDeck, decode, encode, edit, phases, defaults, rates, ticks, limits } from './deck.mjs'

const catalog = __WAKE_TEXT__
const $ = (id) => document.getElementById(id)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const on = (id, fn) => $(id).addEventListener('click', fn)
const show = (id, visible) => ($(id).hidden = !visible)
const put = (id, txt) => {
  const el = $(id)
  if (el.textContent !== txt) el.textContent = txt
}
const pressed = (el, flag) => el.setAttribute('aria-pressed', String(flag))
const icon = (id, name) =>
  $(id)
    .querySelector('use')
    .setAttribute('href', '#i-' + name)
const site = 'https://dlcksghl159.github.io/realism-lab/'
const shareURL = () => site + 'wake/' + encode(state)
const tags = Object.keys(catalog)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const test = new URLSearchParams(location.search).has('test')
const canvas = $('scene'),
  plane = $('plane'),
  ink = $('ink'),
  stage = $('stage')
let state = decode(location.hash, tags)
let playing = !state.snapshot && !reduced.matches && !test
let useRMS = state.snapshot ? state.rms : playing
let slot = null,
  quality = 'auto',
  automaticLite = false
let failed = false,
  ctxLost = false
let last = 0,
  lastScene,
  lastView,
  spots = [],
  deck
let expanded = false,
  timer,
  drawScheduled = 0,
  resume = false,
  drag = null
let fpsSlow = 0,
  settled = 0
const txt = (key) => catalog[state.language][key]
const trialText = (suffix) => txt(state.opts.trial + suffix)
let locale = new Intl.NumberFormat(state.language, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const number = (v) => locale.format(v)
const distance = (m) => (m * 1000 < 0.005 && m > 1e-12 ? '<' + number(0.01) : number(m * 1000))
const mm = (m) => distance(m) + ' mm'
const measure = (id, m) => {
  const b = $(id)
  const n = distance(m)
  if (b.dataset.value === n) return
  const unit = document.createElement('small')
  unit.textContent = ' mm'
  b.replaceChildren(n, unit)
  b.dataset.value = n
}
const label = (el, key) => {
  el.setAttribute('aria-label', txt(key))
  if (el.tagName !== 'NAV') el.title = txt(key)
}
function notice(key) {
  clearTimeout(timer)
  put('notice', txt(key))
  timer = setTimeout(() => put('notice', ''), 3500)
}
function slider(el, x) {
  el.value = x
  el.style.setProperty('--at', (100 * (x - Number(el.min))) / (Number(el.max) - Number(el.min)) + '%')
}

function setLanguage() {
  const tag = state.language
  document.documentElement.lang = tag
  document.title = txt('title') + ' · Realism Lab'
  $('lang').value = tag
  put('lang-title', txt('name'))
  put('short-lang', tag.toUpperCase())
  $('home').href = site + (tag === 'en' ? '' : 'index.' + tag + '.html')
  for (const el of all('[data-t]')) el.textContent = txt(el.dataset.t)
  for (const el of all('[data-label]')) label(el, el.dataset.label)
  for (const el of all('[data-pick]')) el.title = txt('pathInfo')
  locale = new Intl.NumberFormat(tag, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  for (const id of ['a-score', 'b-score']) $(id).dataset.value = ''
  show('ease', reduced.matches)
  setControls()
}
function updatePlay() {
  label($('play'), playing ? 'pause' : 'play')
  icon('play', playing ? 'pause' : 'play')
}
function play(on) {
  playing = on
  last = 0
  if (playing && state.time >= length) state.time = 0
  updatePlay()
  requestDraw()
}
function setVariant(fixed) {
  state.opts.fixed = fixed
  for (const id of ['use-a', 'short-a']) pressed($(id), !fixed)
  for (const id of ['use-b', 'short-b']) pressed($(id), fixed)
  requestDraw()
}
function period(rms) {
  useRMS = rms
  state.rms = rms
  pressed($('now'), !rms)
  pressed($('rms'), rms)
  requestDraw()
}

const fields = {
  water: ['steep', 's', 0, 90, null, '%'],
  cloth: ['tick', 'hz', 0, ticks.length - 1, ticks, ' Hz'],
  camera: ['samples', 'rate', 0, rates.length - 1, rates, ' Hz'],
  marker: ['spring', 'omega', 6, 30, null, ' rad/s'],
}
function parameter() {
  const [name, key, min, max, list, unit] = fields[state.opts.trial]
  put('parameter', txt(name))
  const el = $('variable')
  el.min = min
  el.max = max
  const value = state.opts[key]
  slider(el, list ? list.indexOf(value) : value)
  put('value', value + unit)
  el.setAttribute('aria-valuetext', value + unit)
}
function changeView(view) {
  if (ctxLost && view === '3d') {
    failed = true
    view = '2d'
  }
  state.view = view
  const three = view === '3d'
  document.body.dataset.view = view
  pressed($('v2'), !three)
  pressed($('v3'), three)
  show('scene', three)
  show('plane', !three)
  show('recenter', three)
  show('zoom', three)
  pressed($('guide'), state.guide)
  put('drag-tip', txt(state.opts.trial === 'marker' ? 'target' : three ? 'turn' : 'section'))
  show('fail', failed)
  show('retry', failed && !ctxLost)
  show('automatic', automaticLite && quality === 'auto' && three)
  label($('expand'), expanded ? 'restore' : 'expand')
  icon('expand', expanded ? 'exit' : 'expand')
  requestDraw()
}
function updateReadout() {
  const { rms, maxima, curve } = deck
  put(
    'graph-summary',
    txt('rms') + '  A ' + mm(rms[0]) + ' · B ' + mm(rms[1]) + ' · ' + txt('jump') + ' ' + mm(maxima[0]),
  )
  put('max', mm(maxima[0]))
  put('sample-note', txt('legend').replace('{count}', String(curve.length)))
  put('calculation', txt('rms') + ' · A ' + mm(rms[0]) + ' / B ' + mm(rms[1]))
  const { a, b, cx, cy } = chart(deck)
  $('summit').setAttribute('cx', cx)
  $('summit').setAttribute('cy', cy)
  $('summit').setAttribute('r', maxima[0] > 0.000001 ? 3 : 0)
  $('trace-a').setAttribute('d', a)
  $('trace-b').setAttribute('d', b)
  show('replay', state.events.length > 0)
}
function setControls() {
  const { trial, fixed } = state.opts
  for (const el of all('[data-mode]')) pressed(el, el.dataset.mode === trial)
  $('watch').href = site + 'wake/watch.html#' + state.language + '/' + trial
  put('number', '0' + (1 + modes.indexOf(trial)))
  put('category', txt(trial))
  put('heading', trialText('Title'))
  put('intro', trialText('Intro'))
  put('summary', trialText('Intro'))
  put('legend', trialText('Legend'))
  put('error-name', trialText('Error'))
  put('a-label', trialText('A'))
  put('b-label', trialText('B'))
  put('explain', trialText('Method'))
  put('boundary', trialText('Cost'))
  show('toggle', trial === 'water')
  show('targets', trial === 'marker')
  show('record', trial === 'marker')
  $('cross').checked = !!state.opts.angle
  $('speed').value = String(state.speed)
  put('multiplier', state.speed + '×')
  changeView(state.view)
  parameter()
  updatePlay()
  period(useRMS)
  setVariant(fixed)
  if (deck) updateReadout()
}
function rebuild() {
  deck = buildDeck(state.opts, state.events, deck)
  updateReadout()
  requestDraw()
}

function configure(trial, reset = false) {
  if (reset) {
    state.opts = { ...defaultSettings, trial }
    state.events = []
    state.guide = false
    state.speed = 1
    state.orbit = { ...defaults }
    useRMS = false
    play(false)
  }
  state.opts.trial = trial
  state.time = phases[trial]
  last = 0
  rebuild()
  setControls()
}

function pick(id) {
  if (state.opts.trial !== 'marker') return
  const events = edit(state.events, state.time, id)
  if (!events) {
    notice('pathFull')
    return
  }
  state.events = events
  state.time = events.at(-1)[0]
  rebuild()
}

function jump(seconds) {
  play(false)
  state.time = clamp(seconds, 0, length)
  period(false)
}
function step(sign) {
  const { rate } = deck
  const tick =
    state.opts.trial === 'camera'
      ? Math.round(state.time * rate) + sign
      : sign > 0
        ? Math.floor(state.time * rate + 1e-7) + 1
        : Math.ceil(state.time * rate - 1e-7) - 1
  jump(tick < 0 ? length - 1 / rate : tick > length * rate ? 0 : tick / rate)
}

function dispose() {
  if (slot && !ctxLost) {
    if (slot.pending) slot.gfx.gl.deleteSync(slot.pending)
    slot.gfx.destroy()
  }
  slot = null
}
function downgrade() {
  dispose()
  failed = true
  changeView('2d')
  notice('missing')
}
function qualityForScene() {
  if (quality === 'auto' && !slot && !automaticLite) {
    // Prefer a small target on touch devices and software WebGL. No vendor
    // string or device identifier is needed, and the decision can be overridden.
    const capable = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    })
    automaticLite = !capable || matchMedia('(pointer:coarse)').matches
  }
  if (quality === 'minimal') return 0
  return quality === 'lite' || (quality === 'auto' && automaticLite) ? 2 : 1
}
function size(surface, w, h, area) {
  const ratio = Math.min(2, devicePixelRatio || 1, Math.sqrt(area / (w * h)), 3840 / w, 2400 / h)
  const width = Math.max(1, Math.round(w * ratio)),
    height = Math.max(1, Math.round(h * ratio))
  if (surface.width !== width) surface.width = width
  if (surface.height !== height) surface.height = height
}
function render() {
  const { time, opts } = state
  const scene = deck.frame(time, opts.fixed)
  lastScene = scene
  const w = stage.clientWidth,
    h = stage.clientHeight
  if (!(w && h)) return
  let cam
  if (state.view === '3d' && !ctxLost) {
    try {
      const detail = qualityForScene()
      size(canvas, w, h, detail === 1 ? 2200000 : 260000)
      if (!slot || slot.detail !== detail) {
        dispose()
        slot = { gfx: renderer(canvas, detail === 2 ? { ...small, lens: 5 } : detail), detail }
        failed = false
        settled = 0
        fpsSlow = 0
      }
      cam = slot.gfx.draw(scene, state.orbit)
      if (!cam) downgrade()
      else if (!slot.checked && playing && quality === 'auto' && detail === 1) {
        // Hold the opening frame until the first full draw retires. Waiting
        // here is asynchronous. A slow renderer need not queue another copy.
        slot.checked = true
        const gl = slot.gfx.gl
        slot.start = performance.now()
        slot.pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        gl.flush()
      }
    } catch {
      if (quality === 'auto' && !automaticLite) {
        automaticLite = true
        dispose()
        return render()
      }
      downgrade()
    }
  }
  if (!cam) {
    size(plane, w, h, 1728000)
    cam = drawSection(plane, scene)
  }
  size(ink, w, h, 2000000)
  lastView = cam
  spots = drawGuide(ink, scene, cam, state.guide)
  for (const el of all('[data-pick]')) pressed(el, Number(el.dataset.pick) === scene.marker.id)
  slider($('seek'), time)
  put('second', number(scene.t))
  $('hairline').style.left = (100 * scene.t) / length + '%'
  const values = useRMS ? deck.rms : scene.errors
  measure('a-score', values[0])
  measure('b-score', values[1])
}
function requestDraw() {
  if (!drawScheduled) drawScheduled = requestAnimationFrame(frame)
}
function frame(stamp) {
  drawScheduled = 0
  if (document.hidden) return
  if (playing && state.view === '3d' && slot?.pending) {
    const gl = slot.gfx.gl
    const elapsed = performance.now() - slot.start
    const ready = gl.clientWaitSync(slot.pending, 0, 0)
    if (ready === gl.TIMEOUT_EXPIRED && elapsed < 360) {
      last = 0
      requestDraw()
      return
    }
    gl.deleteSync(slot.pending)
    slot.pending = null
    if (elapsed >= 360 && quality === 'auto' && document.hasFocus()) {
      automaticLite = true
      notice('low')
    }
    last = 0
  }
  if (playing) {
    const delay = last ? Math.max(0, stamp - last) : 0
    last = last ? stamp : Math.max(stamp, performance.now())
    state.time = (state.time + (delay * state.speed) / 1000) % length
    // Skip setup, then watch for persistent slow callbacks. Never downgrade
    // an explicitly chosen quality, and never change the simulation rate.
    if (state.view === '3d' && quality === 'auto' && !automaticLite && ++settled > 2) {
      fpsSlow = delay > 48 ? fpsSlow + (delay > 140 ? 3 : 1) : Math.max(0, fpsSlow - 2)
      if (fpsSlow >= 6) {
        automaticLite = true
        notice('low')
      }
    }
  }
  render()
  if (playing) requestDraw()
}
function rotate(a, b, zoom = 0) {
  if (state.view !== '3d') return
  const orbit = state.orbit
  orbit.azimuth = ((((orbit.azimuth + a + Math.PI) % tau) + tau) % tau) - Math.PI
  orbit.elevation = clamp(orbit.elevation + b, ...limits.elevation)
  orbit.distance = clamp(orbit.distance + zoom, ...limits.distance)
  requestDraw()
}
function resetCamera() {
  state.orbit = { ...defaults }
  requestDraw()
}
function enlarge(on) {
  expanded = on
  document.body.dataset.expanded = String(expanded)
  document.querySelector('header').inert = on
  document.querySelector('aside').inert = on
  changeView(state.view)
  $('expand').focus({ preventScroll: true })
}
function panel(id, title) {
  const modal = $('detail')
  put('detail-title', title)
  for (const name of ['directions', 'how', 'performance', 'manual']) show(name, id === name)
  resume = playing
  play(false)
  modal.showModal()
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value)
    notice('copied')
  } catch {
    $('result').value = value
    panel('manual', txt('fallback'))
    $('result').focus()
    $('result').select()
  }
}
function capture() {
  render()
  let src = state.view === '3d' ? canvas : plane
  // Focus rings are part of the interaction. The optional comparison
  // annotations are independent of the player's selected fitting.
  const annotate = $('save-lines').checked
  if (state.opts.trial === 'marker' || annotate) {
    const out = document.createElement('canvas')
    out.width = src.width
    out.height = src.height
    out.getContext('2d').drawImage(src, 0, 0)
    drawGuide(out, lastScene, lastView, annotate, stage.clientWidth)
    src = out
  }
  const filename =
    'wake-' +
    state.opts.trial +
    '-' +
    (state.opts.fixed ? 'B' : 'A') +
    '-' +
    state.view +
    '-' +
    lastScene.t.toFixed(3) +
    '.png'
  src.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    notice('saving')
  }, 'image/png')
}

for (const tag of tags) $('lang').add(new Option(catalog[tag].name, tag))
$('lang').addEventListener('change', () => {
  state.language = $('lang').value
  setLanguage()
  // Keep a currently open file usable in browsers that restrict file history.
  try {
    history.replaceState(null, '', encode(state))
  } catch {}
})
$('speed').addEventListener('change', () => {
  state.speed = Number($('speed').value)
  put('multiplier', state.speed + '×')
})
$('seek').addEventListener('input', () => jump(Number($('seek').value)))
$('variable').addEventListener('input', () => {
  const [, key, , , values] = fields[state.opts.trial]
  const n = Number($('variable').value)
  state.opts[key] = values ? values[n] : n
  parameter()
  rebuild()
})
$('cross').addEventListener('change', () => {
  state.opts.angle = $('cross').checked ? 60 : 0
  rebuild()
})
for (const el of all('[name=quality]'))
  el.addEventListener('change', () => {
    if (!el.checked) return
    quality = el.value
    automaticLite = false
    if (quality === 'auto') dispose()
    changeView(state.view)
    render()
    show('automatic', automaticLite && quality === 'auto' && state.view === '3d')
  })
for (const el of all('[data-mode]')) el.addEventListener('click', () => configure(el.dataset.mode))
for (const el of all('[data-pick]')) el.addEventListener('click', () => pick(Number(el.dataset.pick)))
on('clear', () => configure(state.opts.trial, true))
on('replay', () => {
  state.events = []
  state.time = phases.marker
  rebuild()
})
on('prev', () => step(-1))
on('next', () => step(1))
on('peak', () => jump(deck.at))
on('play', () => play(!playing))
on('now', () => period(false))
on('rms', () => period(true))
for (const name of ['use-', 'short-']) {
  on(name + 'a', () => setVariant(false))
  on(name + 'b', () => setVariant(true))
}
on('v2', () => changeView('2d'))
on('v3', () => {
  if (ctxLost) notice('missing')
  else changeView('3d')
})
on('retry', () => {
  $('detail').close()
  $('v3').click()
})
on('guide', () => {
  state.guide = !state.guide
  pressed($('guide'), state.guide)
  requestDraw()
})
on('expand', () => enlarge(!expanded))
on('recenter', resetCamera)
on('reset-camera', resetCamera)
on('in', () => rotate(0, 0, -0.32))
on('out', () => rotate(0, 0, 0.32))
on('help', () => panel('directions', txt('tips')))
on('method', () => panel('how', trialText('Title')))
on('settings', () => {
  changeView(state.view)
  panel('performance', txt('adjust'))
})
on('save', capture)
on('share', () => copy(shareURL()))
on('project', () => copy(txt('prompt').replace('{url}', shareURL())))
on('dismiss', () => $('detail').close())
$('detail').addEventListener('close', () => {
  if (resume) play(true)
  resume = false
})
$('detail').addEventListener('click', (e) => {
  if (e.target === $('detail')) $('detail').close()
})

stage.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('button,.right,.split')) return
  stage.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, distance: 0 }
})
stage.addEventListener('pointermove', (e) => {
  if (drag?.id !== e.pointerId) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  drag.distance += Math.hypot(dx, dy)
  drag.x = e.clientX
  drag.y = e.clientY
  rotate(-dx * 0.006, dy * 0.0036)
})
stage.addEventListener('pointerup', (e) => {
  if (drag?.id !== e.pointerId) return
  if (drag.distance < 8 && state.opts.trial === 'marker') {
    const rect = ink.getBoundingClientRect()
    const x = e.clientX - rect.left,
      y = e.clientY - rect.top
    const d = spots.map(([a, b]) => Math.hypot(a - x, b - y))
    const min = Math.min(...d)
    if (min <= 25) pick(d.indexOf(min))
  }
  drag = null
})
stage.addEventListener('lostpointercapture', () => {
  drag = null
})
function keyAction(key) {
  if (key === 'escape' && expanded) enlarge(false)
  else if (key === 'a') setVariant(false)
  else if (key === 'b') setVariant(true)
  else if (key === 'g') $('guide').click()
  else if (key === 'd') $(state.view === '3d' ? 'v2' : 'v3').click()
  else if (key === ' ') play(!playing)
  else if (key === 'arrowleft') step(-1)
  else if (key === 'arrowright') step(1)
  else if (state.opts.trial === 'marker' && ['1', '2', '3'].includes(key)) pick(Number(key) - 1)
  else if (document.activeElement === stage) {
    if (key === 'j') rotate(0.09, 0)
    else if (key === 'l') rotate(-0.09, 0)
    else if (key === 'i') rotate(0, 0.04)
    else if (key === 'k') rotate(0, -0.04)
    else if (key === '+' || key === '=') rotate(0, 0, -0.25)
    else if (key === '-') rotate(0, 0, 0.25)
    else if (key === 'r') resetCamera()
    else return false
  } else return false
  return true
}
window.addEventListener('keydown', (e) => {
  if ($('detail').open || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.defaultPrevented)
    return
  const key = e.key.toLowerCase()
  const seek = e.target === $('seek')
  if (e.target.matches('input,textarea,select') && !seek) return
  if (key === ' ' && e.target.matches('button,a')) return
  if (keyAction(key)) e.preventDefault()
})
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  ctxLost = true
  slot = null
  if (state.view === '3d') downgrade()
})
canvas.addEventListener('webglcontextrestored', () => {
  ctxLost = false
  failed = false
  notice('recovered')
  changeView(state.view)
})
window.addEventListener('hashchange', () => {
  state = decode(location.hash, tags)
  play(false)
  useRMS = state.rms
  rebuild()
  setLanguage()
})
document.addEventListener('visibilitychange', () => {
  last = 0
  if (!document.hidden) requestDraw()
})
reduced.addEventListener('change', () => {
  show('ease', reduced.matches)
  if (reduced.matches) {
    resume = false
    play(false)
  }
})
new ResizeObserver(requestDraw).observe(stage)
window.addEventListener('resize', requestDraw)

// Deterministic stepping also works on the local file. No state leaves the page.
window.advanceTime = (milliseconds) => {
  if (!Number.isFinite(milliseconds) || milliseconds < 0)
    throw RangeError('Expected nonnegative milliseconds')
  play(false)
  if (milliseconds > 0) state.time = (state.time + milliseconds / 1000) % length
  render()
}
window.render_game_to_text = () => {
  const { opts, events, view, time, speed, guide, language, orbit } = state
  const value = deck.frame(time, opts.fixed)
  const { t, body, m1, m2, marker, ribbons, errors, camera } = value
  return JSON.stringify({
    language,
    playing,
    view,
    opts,
    events,
    time,
    speed,
    guide,
    orbit,
    quality: slot?.detail === 1 ? 'full' : slot?.detail === 2 ? 'lite' : slot ? 'minimal' : null,
    qualityChoice: quality,
    automaticLite,
    expanded,
    failed,
    ctxLost,
    units:
      'World XYZ metres Y up, points in CSS pixels from the upper left corner of the image. Time in seconds.',
    displayed: t,
    rate: deck.rate,
    initial: phases[opts.trial],
    peak: deck.at,
    maxima: deck.maxima,
    rms: deck.rms,
    useRMS,
    errors,
    center: body.p,
    height: value.referenceY,
    tip: value.ribbon.at(-1),
    camera,
    x: value.driven.x,
    refCamera: value.driven.ref,
    marker: { selected: marker.id, a: m1.p, b: m2.p, point: marker.p },
    points: spots,
    referenceTip: ribbons.fine.at(-1),
    image: view === '3d' ? [canvas.width, canvas.height] : [plane.width, plane.height],
    share: shareURL(),
  })
}
rebuild()
setLanguage()
render()
document.body.dataset.page = 'wake'
requestDraw()
