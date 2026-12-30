import { gallery, loadCharacter, views, firstView, timeline, sampleRate } from './mount.mjs'

const book = __VIEW_WORDS__
const $ = (id) => document.getElementById(id),
  all = (sel) => [...document.querySelectorAll(sel)]
const board = $('board'),
  canvas = $('bird3d'),
  poster = $('poster'),
  viewer = $('viewer'),
  wide = $('wide'),
  slider = $('seek')
const poseLinks = all('[data-pose]'),
  modes = all('[data-layer]'),
  menu = $('languages'),
  trigger = menu.querySelector('summary')
const labels = ['image', 'alt1', 'alt2', 'alt3', 'alt4']
const locale = () => document.documentElement.lang
let words = book[locale()],
  digits
let stage = null,
  asset = null,
  running = false,
  dirty = false,
  request = 0,
  last = 0,
  pose = 0,
  phase = 'loading',
  lost = false
let id = 0,
  speed = 1,
  reference = false
const view = { ...firstView, layer: 'color', locked: false }
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const wrap = (y) => ((((y + 180) % 360) + 360) % 360) - 180

function label(button, key, icon = key) {
  button.title = words[key]
  button.setAttribute('aria-label', words[key])
  button.querySelector('use').setAttribute('href', '#i-' + icon)
}

function time() {
  const value = digits.format(view.frame / sampleRate)
  $('clock').textContent = value
  slider.value = String(Math.round(view.frame))
  slider.setAttribute(
    'aria-valuetext',
    value +
      ' / ' +
      digits.format(timeline / sampleRate) +
      ' · ' +
      words.numbered.replace('{n}', String(Math.round(view.frame))),
  )
  $('frame').textContent = '#' + String(Math.round(view.frame)).padStart(4, '0')
  slider.style.setProperty('--done', (100 * view.frame) / timeline + '%')
  $('prev').disabled = view.frame <= 0
  $('next').disabled = view.frame >= timeline
}

function playback() {
  label(
    $('play'),
    running ? 'pause' : view.frame >= timeline ? 'replay' : 'run',
    running ? 'pause' : 'run',
  )
}

function toolbar() {
  playback()
  label($('expand'), expanded() ? 'shrink' : 'expand')
  for (const m of modes) m.setAttribute('aria-pressed', String(m.dataset.layer === view.layer))
  $('lock').checked = view.locked
  $('minus').disabled = view.zoom <= 0.64
  $('plus').disabled = view.zoom >= 4
  for (const [i, a] of poseLinks.entries()) {
    if (i === pose) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  }
  time()
}

function updateNotice() {
  const okay = phase === 'ready'
  document.body.classList.toggle('ready', okay)
  canvas.hidden = !okay
  poster.hidden = okay
  $('notice').hidden = okay
  $('helper').hidden = !okay
  $('loading').hidden = phase !== 'loading'
  $('status').textContent =
    phase === 'ask' ? words.bytes : phase === 'fallback' ? words.fallback : words.loading
  $('retry').hidden = phase === 'loading' || okay || lost
  $('retry').textContent = phase === 'ask' ? words.embed : words.retry
  poster.alt = words[labels[pose < 0 ? 0 : pose]]
}

function translate(link) {
  if (link) {
    words = book[link.lang]
    document.documentElement.lang = link.lang
    document.title = words.subject + ' · ' + words.model + ' · Realism Lab'
    for (const node of all('[data-word]')) node.textContent = words[node.dataset.word]
    for (const node of all('[data-label]')) {
      const t = words[node.dataset.label]
      node.setAttribute('aria-label', t)
      if (node.hasAttribute('title')) node.title = t
    }
    for (const img of all('[data-alt]')) img.alt = words[img.dataset.alt]
    for (const tag of all('meta[name="description"],meta[property="og:description"]'))
      tag.content = words.meta
    document.querySelector('meta[property="og:title"]').content = document.title
    for (const a of all('#languages a')) {
      if (a === link) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
    $('watch').href = words.watch
    for (const a of all('[data-camera]')) a.href = words.gamePath
    $('viewFilm').href = words.watch
    $('engine').href = words.importTest
    $('install').href = words.github
    try {
      history.replaceState(
        history.state,
        '',
        link.getAttribute('href') + location.search + location.hash,
      )
    } catch {
      /* Optional for saved pages. */
    }
  }
  digits = new Intl.NumberFormat(locale(), { minimumFractionDigits: 3, maximumFractionDigits: 3 })
  $('total').textContent = digits.format(timeline / sampleRate)
  updateNotice()
  toolbar()
}

function plain(e) {
  return e.button === 0 && !e.altKey && !e.metaKey && !e.shiftKey && !e.ctrlKey
}
function closeMenu(focus = false) {
  menu.open = false
  if (focus) trigger.focus()
}
menu.addEventListener('click', (e) => {
  const a = e.target.closest('a')
  if (!a || !plain(e)) return
  e.preventDefault()
  translate(a)
  closeMenu(true)
})
for (const event of ['focusin', 'click'])
  document.addEventListener(event, (e) => {
    if (menu.open && !menu.contains(e.target)) closeMenu()
  })
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) {
    e.preventDefault()
    closeMenu(true)
  }
})

function schedule() {
  dirty = true
  if (!request && phase === 'ready') request = requestAnimationFrame(render)
}
function render(now) {
  request = 0
  if (phase !== 'ready') return
  if (running) {
    update(Math.max(0, now - last))
    last = now
  }
  if (dirty) paint()
  if (running && !request) request = requestAnimationFrame(render)
}
function paint() {
  if (phase !== 'ready') return
  dirty = false
  const pos = stage.draw(view)
  // Modest parallax within a separate, defocused studio backdrop.
  const yaw = (view.yaw * Math.PI) / 180
  const x = (3.6 * Math.sin(yaw) - 0.0026 * pos.x).toFixed(3)
  const y = (view.pitch * 0.047 + 0.004 * pos.y).toFixed(3)
  $('bank').style.transform = 'translate(' + x + '%,' + y + '%)'
}
function resize() {
  if (phase !== 'ready') return
  stage.resize(board.clientWidth, board.clientHeight, window.devicePixelRatio || 1)
  schedule()
}
function resizeFollow() {
  new ResizeObserver(resize).observe(board)
  window.addEventListener('resize', resize)
}
function stop() {
  running = false
  playback()
}
function update(ms) {
  view.frame = Math.min(timeline, view.frame + (ms * sampleRate * speed) / 1000)
  if (view.frame === timeline) stop()
  dirty = true
  time()
}
function move() {
  if (pose < 0) return
  pose = -1
  toolbar()
}
function play() {
  if (phase !== 'ready') return
  if (running) {
    stop()
    return
  }
  if (view.frame >= timeline) view.frame = 0
  document.querySelector('video').pause()
  running = true
  last = performance.now()
  move()
  toolbar()
  schedule()
}
function seek(f) {
  stop()
  view.frame = clamp(f, 0, timeline)
  move()
  toolbar()
  schedule()
}
function setPose(i) {
  stop()
  pose = i
  Object.assign(view, views[i])
  poster.src = 'stills/view-' + i + '.webp'
  poster.alt = words[labels[i]]
  toolbar()
  schedule()
}
function reset() {
  const frame = view.frame
  Object.assign(view, firstView, { frame })
  move()
  toolbar()
  schedule()
}
function orient(yaw, pitch, zoom = view.zoom) {
  view.yaw = wrap(yaw)
  view.pitch = clamp(pitch, -80, 80)
  view.zoom = clamp(zoom, 0.64, 4)
  move()
  toolbar()
  schedule()
}
function turn(dx, dy) {
  orient(view.yaw + dx, view.pitch + dy)
}
function scale(d) {
  orient(view.yaw, view.pitch, view.zoom * d)
}
function step(delta) {
  seek(Math.round(view.frame) + delta)
}
// Keep the viewer and its controls together and return focus on Escape.
function expanded() {
  return wide.hasAttribute('data-open')
}
function expand() {
  const open = !expanded()
  const page = all('header,footer,.skip,#poses,.study')
  if (open) {
    $('dock').style.height = wide.getBoundingClientRect().height + 'px'
    closeMenu()
    document.querySelector('video').pause()
  }
  for (const el of page) el.inert = open
  wide.toggleAttribute('data-open', open)
  wide.setAttribute('role', open ? 'dialog' : 'group')
  if (open) wide.setAttribute('aria-modal', 'true')
  else {
    wide.removeAttribute('aria-modal')
    $('dock').style.removeProperty('height')
  }
  toolbar()
  if (phase === 'ready') (open ? canvas : $('expand')).focus({ preventScroll: true })
  resize()
}
document.addEventListener('keydown', (e) => {
  if (expanded() && e.key === 'Escape') {
    e.preventDefault()
    expand()
  }
})
const events = {
  left: () => turn(-15, 0),
  right: () => turn(15, 0),
  up: () => turn(0, 12),
  low: () => turn(0, -12),
  minus: () => scale(1 / 1.22),
  plus: () => scale(1.22),
  reset,
  expand,
  play,
  prev: () => step(-1),
  next: () => step(1),
}
for (const [k, fn] of Object.entries(events)) $(k).onclick = fn
$('rate').onchange = (e) => {
  speed = Number(e.target.value)
}
$('lock').onchange = (e) => {
  view.locked = e.target.checked
  schedule()
}
slider.addEventListener('input', () => seek(Number(slider.value)))
slider.addEventListener('pointerdown', stop)
for (const m of modes)
  m.addEventListener('click', () => {
    view.layer = m.dataset.layer
    toolbar()
    schedule()
  })
for (const [i, a] of poseLinks.entries())
  a.addEventListener('click', (e) => {
    if (!plain(e)) return
    e.preventDefault()
    setPose(i)
    const box = board.getBoundingClientRect()
    if (box.top < 0 || box.bottom > innerHeight) board.scrollIntoView({ block: 'start' })
  })

const keys = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'low',
  '+': 'plus',
  '=': 'plus',
  '-': 'minus',
  r: 'reset',
  R: 'reset',
  ' ': 'play',
  ',': 'prev',
  '.': 'next',
}
canvas.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || !Object.hasOwn(keys, e.key)) return
  e.preventDefault()
  if (e.key === ' ' && e.repeat) return
  events[keys[e.key]]()
})
const fingers = new Map()
let drag
function anchor() {
  const [a, b] = [...fingers.values()]
  if (!a) {
    drag = null
    return
  }
  const distance = b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  drag = { x: a.x, y: a.y, distance, yaw: view.yaw, pitch: view.pitch, zoom: view.zoom }
}
const pointer = (e) => ({ x: e.clientX, y: e.clientY })
canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || fingers.size >= 2) return
  canvas.focus({ preventScroll: true })
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId, pointer(e))
  anchor()
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag || !fingers.has(e.pointerId)) return
  fingers.set(e.pointerId, pointer(e))
  const [a, b] = [...fingers.values()]
  if (b) {
    const d = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
    if (drag.distance <= 1) {
      anchor()
      return
    }
    orient(drag.yaw, drag.pitch, (drag.zoom * d) / drag.distance)
  } else {
    const scale = 166 / Math.min(board.clientWidth, board.clientHeight)
    orient(drag.yaw - (a.x - drag.x) * scale, drag.pitch + (a.y - drag.y) * scale)
  }
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  canvas.addEventListener(type, (e) => {
    if (fingers.delete(e.pointerId)) anchor()
  })
canvas.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || e.metaKey || (!expanded() && document.activeElement !== canvas)) return
    e.preventDefault()
    scale(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -125, 125) * 0.0018))
  },
  { passive: false },
)

function compare(locked) {
  reference = locked
  document.querySelector('.samples').dataset.old = String(locked)
  $('old').setAttribute('aria-pressed', String(locked))
  $('follow').setAttribute('aria-pressed', String(!locked))
}
$('old').onclick = () => compare(true)
$('follow').onclick = () => compare(false)
$('try').onclick = () => {
  stop()
  pose = -1
  Object.assign(view, {
    frame: 1113,
    zoom: 1.54,
    yaw: -4,
    pitch: 4,
    layer: 'color',
    locked: reference,
    eye: false,
  })
  toolbar()
  schedule()
  viewer.scrollIntoView({ block: 'start' })
  $('lock').focus({ preventScroll: true })
}

document.querySelector('video').addEventListener('play', stop)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('blur', () => {
  drag = null
  fingers.clear()
})
function state() {
  return JSON.stringify({
    phase,
    language: locale(),
    running,
    speed,
    pose,
    frame: view.frame,
    layer: view.layer,
    locked: view.locked,
    focus: view.eye ? 'eye' : 'body',
    orbit: { yaw: view.yaw, pitch: view.pitch, zoom: view.zoom },
    units: 'mm, Y up, bill toward -X',
    expanded: expanded(),
    reference,
    vertices: asset?.vertices ?? 0,
    triangles: asset?.triangles ?? 0,
  })
}
window.render_game_to_text = state
window.advanceTime = (ms) => {
  if (phase === 'ready') {
    if (running) update(Math.max(0, ms))
    last = performance.now()
    paint()
  }
}
function failed() {
  stop()
  if (expanded()) expand()
  phase = 'fallback'
  updateNotice()
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  lost = true
  ++id
  failed()
})
canvas.addEventListener('webglcontextrestored', () => {
  lost = false
  if (stage) {
    phase = 'ready'
    stage.refresh()
    updateNotice()
    resize()
  } else boot()
})

async function source() {
  const response = await fetch('kingfisher.glb')
  if (!response.ok) throw Error('Model unavailable')
  const length = Number(response.headers.get('Content-Length'))
  if (!length || !response.body) return response.arrayBuffer()
  const reader = response.body.getReader()
  const chunks = []
  let received = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    received += value.length
    $('loading').value = Math.min(0.95, (received / length) * 0.95)
  }
  return new Blob(chunks).arrayBuffer()
}
async function boot() {
  if (lost) return
  const attempt = ++id
  const focusOnReady = document.activeElement === $('retry')
  phase = 'loading'
  $('loading').removeAttribute('value')
  updateNotice()
  try {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    })
    if (!gl) throw Error('No WebGL 2')
    asset ??= await loadCharacter(await source())
    if (lost || attempt !== id) return
    stage ??= gallery(canvas, asset)
    stage.resize(board.clientWidth, board.clientHeight, devicePixelRatio || 1)
    // Keep the fallback visible until the first full render has succeeded.
    stage.draw(view)
    if (lost || attempt !== id) return
    phase = 'ready'
    updateNotice()
    resize()
    if (focusOnReady) canvas.focus({ preventScroll: true })
  } catch (error) {
    if (attempt === id) failed()
  }
}
$('retry').onclick = boot
document.body.classList.add('js')
translate()
resizeFollow()
if (navigator.connection?.saveData || matchMedia('(prefers-reduced-data: reduce)').matches) {
  phase = 'ask'
  updateNotice()
} else boot()
