import { openMesh, clamp } from './mesh-gl.js'

const $ = (key) => document.getElementById(key)
const canvas = $('scene'),
  wipe = $('wipe')
const nf = new Intl.NumberFormat('en-US')
const count = (v) => nf.format(v)
const label = { source: 'Original', uniform: 'Uniform', guarded: 'Distance cap', count: 'Visibility' }
const names = {
  counter: 'Counter',
  front: 'Front',
  left: 'Left side',
  right: 'Right side',
  pressure: 'Gauge',
  cup: 'Espresso',
  warmer: 'Warmer',
  breakfast: 'Breakfast',
}
const series = { development: 'Calibration', views: 'Camera test', outside: 'Wide orbit' }
const cameraName = (k) => {
  if (k.startsWith('orbit')) {
    const [a, h] = k.slice(5).split(/(?<=\d)-/)
    return 'Orbit ' + a + '° · ' + h + ' mm'
  }
  const [family, i] = k.split('-')
  return names[family] + (i ? ' ' + i : '')
}
const state = {
  pose: 'counter',
  left: 'uniform',
  right: 'count',
  mode: 1,
  group: 0,
  cut: 0.48,
  yaw: 0,
  pitch: 0,
  zoom: 1,
}
const params = new URLSearchParams(location.search)
const lockUI = (v) => {
  for (const element of document.querySelectorAll('.live')) element.inert = v
}
lockUI(true)
const value = (name, initial, min, max) => {
  const raw = params.get(name)
  return raw && Number.isFinite(+raw) ? clamp(+raw, min, max) : initial
}
let meta,
  renderer,
  active = false,
  raf,
  settle,
  loading = 0,
  quality = 1,
  moved = false,
  fallbackMode = false
const drag = new Map()
const report = $('report')
const pair = $('pair')
const part = $('part')
const pose = $('pose')
const slice = $('slice')
const hint = $('hint')
function split(x) {
  state.cut = clamp(x, 0, 1)
  const percent = Math.round(state.cut * 100)
  wipe.style.setProperty('--p', state.cut * 100 + '%')
  slice.setAttribute('aria-valuenow', percent)
  if (active) request()
}
function labelScene() {
  $('left').textContent = label[state.left]
  $('right').textContent = label[state.right]
  $('where').textContent = cameraName(state.pose)
  const big = innerWidth > 700
  hint.textContent = fallbackMode
    ? 'Drag to compare'
    : moved
      ? 'Free view · reset for the measured pose'
      : big
        ? 'Drag to orbit · tap a surface'
        : 'Drag or tap a part'
}
function readout() {
  const g = meta.groups[state.group - 1]
  const data = g?.counts || meta.total
  const a = data[state.left],
    b = data[state.right],
    diff = b - a
  $('before').textContent = count(a)
  $('after').textContent = count(b)
  $('rate').textContent = g ? 'Part ' + g.id : 'All 722 groups'
  $('diff').textContent =
    diff === 0
      ? 'Same triangle count'
      : count(Math.abs(diff)) + (diff < 0 ? ' fewer' : ' more') + (g ? ' in this part' : ' overall')
  const note = {
    source:
      'The source keeps every triangle. The clear cover counts toward the budget, but stays out of the depth test.',
    guarded: 'A common geometric tolerance gets tighter around the machine and controls.',
    uniform:
      'Uniform asks every group for the same percentage. Visibility pays for the changes the cameras pick up.',
  }
  if (g)
    $('story').textContent =
      g.name +
      ' · ' +
      g.surface +
      '. This group started with ' +
      count(data.source) +
      ' triangles. Its count stays fixed as you orbit.'
  else $('story').textContent = note[state.left]
  $('clear').hidden = !g
  part.value = String(state.group)
}
function chosen(id) {
  state.group = id
  readout()
  request()
}
function poseNote() {
  const c = meta.cameras[state.pose]
  report.hidden = false
  const explain = document.createElement('b')
  explain.textContent = (moved ? 'Saved shot · ' : '') + cameraName(state.pose)
  const lines = [explain]
  for (const k of [state.left, state.right]) {
    const el = document.createElement('span')
    const [a, b] = c.counts[k] || [0, 0]
    el.textContent = label[k] + ' ' + count(a + b) + ' / 331,776'
    lines.push(el)
  }
  report.replaceChildren(...lines)
  for (const row of document.querySelectorAll('.barRow'))
    row.setAttribute('aria-pressed', state.pose === row.dataset.worst)
}
function orbit(yaw, pitch, zoom) {
  state.yaw = clamp(yaw, -Math.PI * 0.78, Math.PI * 0.78)
  state.pitch = clamp(pitch, -1.35, 1.35)
  state.zoom = clamp(zoom, 0.52, 4)
  const updated = !!(state.yaw || state.pitch || state.zoom !== 1)
  if (updated !== moved) {
    moved = updated
    labelScene()
    poseNote()
  }
  request(true)
}
function synchronize() {
  labelScene()
  readout()
  pose.value = state.pose
  pair.value = state.left + '-' + state.right
  $('key').hidden = state.mode !== 2
  for (const b of document.querySelectorAll('[data-mode]'))
    b.setAttribute('aria-pressed', +b.dataset.mode === state.mode)
  poseNote()
  if (!renderer) return
  const token = ++loading
  if (renderer.ready(state)) return ready()
  active = false
  $('pending').hidden = false
  wipe.setAttribute('data-loading', '')
  renderer
    .prepare(state)
    .then(() => {
      if (token === loading) ready()
    })
    .catch((e) => {
      if (token === loading) fallback(e)
    })
}
function ready() {
  active = true
  canvas.hidden = false
  for (const el of wipe.querySelectorAll('img')) el.hidden = true
  wipe.removeAttribute('data-loading')
  $('pending').hidden = true
  request()
}
function refresh() {
  raf = 0
  if (!active) return
  const actual = wipe.getBoundingClientRect().width
  const width =
    quality === 1
      ? Math.round(clamp(actual * Math.max(1.65, devicePixelRatio), 800, 1792) / 16) * 16
      : Math.round(clamp(actual, 480, 960) / 16) * 16
  try {
    if (renderer.draw(state, width, quality)) {
      canvas.dataset.ready = state.pose + '-' + state.mode + '-' + quality
    }
  } catch (e) {
    fallback(e)
  }
}
function request(fast = false) {
  if (!active) return
  if (fast) {
    quality = 0
    clearTimeout(settle)
    settle = setTimeout(() => {
      quality = 1
      request()
    }, 155)
  }
  if (!raf) raf = requestAnimationFrame(refresh)
}
function camera(k) {
  state.pose = k
  state.group = 0
  state.zoom = 1
  state.yaw = state.pitch = 0
  moved = false
  synchronize()
}
function showStatic(k) {
  state.pose = k
  $('a').src = 'media/mesh/' + k + '-uniform.webp'
  $('a').alt = cameraName(k) + ' · uniform error'
  const other = wipe.querySelector('img')
  other.src = 'media/mesh/' + k + '-count.webp'
  other.alt = cameraName(k) + ' · visibility error'
  for (const b of document.querySelectorAll('[data-still]'))
    b.setAttribute('aria-pressed', b.dataset.still === k)
  labelScene()
  if (meta) poseNote()
}
function fallback(e) {
  if (fallbackMode) return
  fallbackMode = true
  loading++
  renderer = null
  active = false
  moved = false
  canvas.hidden = true
  $('pending').hidden = true
  wipe.removeAttribute('data-loading')
  for (const el of wipe.querySelectorAll('img')) el.hidden = false
  Object.assign(state, { left: 'uniform', right: 'count', mode: 2, group: 0 })
  document.body.classList.add('fallback')
  $('static').hidden = $('mask').hidden = $('key').hidden = $('alert').hidden = false
  $('alert').textContent =
    'The live model could not load. Drag across the three saved comparisons below.'
  showStatic('counter')
  if (meta) chart()
  console.info('Saved comparisons', e?.message)
}
function chart() {
  const list = []
  const mid = (values) => {
    values.sort((a, b) => a - b)
    return (values[3] + values[4]) / 2
  }
  for (const [family, title] of Object.entries(names)) {
    const cases = Array.from({ length: 8 }, (_, i) => family + '-' + (i + 1))
    const wrong = (k, m) => meta.cameras[k].counts[m].reduce((a, b) => a + b)
    const share = (k) => (100 * mid(cases.map((s) => wrong(s, k)))) / 331776
    const a = share('uniform'),
      b = share('count')
    const el = document.createElement(fallbackMode ? 'div' : 'button')
    el.className = 'barRow'
    const worst = cases.reduce((a, b) => (wrong(a, 'count') >= wrong(b, 'count') ? a : b))
    el.dataset.worst = worst
    const desc = title + ' · ' + a.toFixed(2) + '% uniform, ' + b.toFixed(2) + '% visibility'
    el.setAttribute('aria-label', desc + (fallbackMode ? '' : '. Open ' + cameraName(worst)))
    el.innerHTML =
      '<strong>' +
      title +
      '</strong><span class="scale"><i></i><i></i></span><span>' +
      a.toFixed(2) +
      ' / ' +
      b.toFixed(2) +
      '%</span>'
    el.querySelectorAll('i').forEach(
      (bar, i) => (bar.style.width = Math.min(100, ([a, b][i] * 100) / 20) + '%'),
    )
    if (!fallbackMode)
      el.addEventListener('click', () => {
        Object.assign(state, { left: 'uniform', right: 'count', mode: 2 })
        camera(worst)
        wipe.scrollIntoView({ block: 'center' })
        canvas.focus({ preventScroll: true })
      })
    list.push(el)
  }
  $('chart').replaceChildren(...list)
  $('chartCaption').textContent =
    'Median share of mismatches per family.' +
    (fallbackMode ? '' : ' Choose a row for the shot with the most remaining errors under visibility.')
}

function point(e) {
  const rect = wipe.getBoundingClientRect()
  return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }
}
let pinch
function distance() {
  const [a, b] = [...drag.values()]
  return Math.hypot(a.x - b.x, ((a.y - b.y) * 9) / 16)
}
// Handle gestures in the viewport with Pointer Events. A synthesized click
// after a touch slide can otherwise absorb the next tap on a mode button.
wipe.addEventListener(
  'touchstart',
  (e) => {
    if (active && e.cancelable) e.preventDefault()
  },
  { passive: false },
)
wipe.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  const { x, y } = point(e)
  const divide = slice.contains(e.target) || fallbackMode
  if (!divide && !active) return
  const anchor = divide ? slice : canvas
  anchor.focus({ preventScroll: true })
  anchor.setPointerCapture(e.pointerId)
  drag.set(e.pointerId, { x, y, x0: x, y0: y, divide, swipe: false, yaw: state.yaw, pitch: state.pitch })
  if (divide) split(x)
  if (drag.size === 2 && active) {
    pinch = { spread: Math.max(0.01, distance()), zoom: state.zoom }
    for (const cursor of drag.values()) cursor.swipe = true
  }
})
wipe.addEventListener('pointermove', (e) => {
  const s = drag.get(e.pointerId)
  if (!s) return
  Object.assign(s, point(e))
  if (drag.size > 1 && active)
    return orbit(state.yaw, state.pitch, (pinch.zoom * distance()) / pinch.spread)
  if (s.divide) return split(s.x)
  if (!active || pinch) return
  const dx = s.x - s.x0,
    dy = s.y - s.y0
  if (Math.hypot(dx, dy) > 0.007) s.swipe = true
  if (s.swipe) orbit(s.yaw - (dx * 2.3) / state.zoom, s.pitch + (dy * 1.25) / state.zoom, state.zoom)
})
function finish(e) {
  const s = drag.get(e.pointerId)
  if (!s) return
  drag.delete(e.pointerId)
  if (!drag.size) pinch = null
  if (e.type !== 'pointerup' || !active || s.divide || s.swipe) return
  const { x, y } = point(e)
  if (x < 0 || x > 1 || y < 0 || y > 1) return
  const key = x < state.cut ? state.left : state.right
  const id = renderer.pick(key, x, y)
  chosen(state.group === id ? 0 : id)
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  wipe.addEventListener(event, finish)
window.addEventListener('blur', () => {
  drag.clear()
  pinch = null
})
function zoom(factor) {
  orbit(state.yaw, state.pitch, state.zoom * factor)
}
slice.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 0.1 : 0.02
  const v = {
    ArrowRight: state.cut + step,
    ArrowUp: state.cut + step,
    ArrowLeft: state.cut - step,
    ArrowDown: state.cut - step,
    Home: 0,
    End: 1,
  }
  if (Object.hasOwn(v, e.key)) {
    e.preventDefault()
    split(v[e.key])
  }
})
canvas.addEventListener('keydown', (e) => {
  if (!active || e.altKey || e.ctrlKey || e.metaKey) return
  const step = (e.shiftKey ? 0.15 : 0.035) / state.zoom
  switch (e.key) {
    case 'ArrowRight':
      orbit(state.yaw + step, state.pitch, state.zoom)
      break
    case 'ArrowLeft':
      orbit(state.yaw - step, state.pitch, state.zoom)
      break
    case 'ArrowUp':
      orbit(state.yaw, state.pitch + step, state.zoom)
      break
    case 'ArrowDown':
      orbit(state.yaw, state.pitch - step, state.zoom)
      break
    case '+':
    case '=':
      zoom(1.18)
      break
    case '-':
      zoom(1 / 1.18)
      break
    case 'r':
    case 'R':
      camera(state.pose)
      break
    default:
      return
  }
  e.preventDefault()
})
canvas.addEventListener(
  'wheel',
  (e) => {
    if (!active || e.ctrlKey || e.metaKey || document.activeElement !== canvas) return
    e.preventDefault()
    zoom(Math.exp(clamp(-e.deltaY * 0.0016, -0.18, 0.18)))
  },
  { passive: false },
)
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fallback(Error('Context lost'))
})
$('in').onclick = () => zoom(1.24)
$('out').onclick = () => zoom(1 / 1.24)
$('reset').onclick = () => camera(state.pose)
$('clear').onclick = () => {
  chosen(0)
  part.focus()
}
pose.onchange = () => camera(pose.value)
part.onchange = () => chosen(+part.value)
pair.onchange = () => {
  ;[state.left, state.right] = pair.value.split('-')
  synchronize()
}
for (const btn of document.querySelectorAll('[data-mode]'))
  btn.onclick = () => {
    state.mode = +btn.dataset.mode
    synchronize()
  }
for (const btn of document.querySelectorAll('[data-still]'))
  btn.onclick = () => showStatic(btn.dataset.still)
function expand() {
  const on = $('board').classList.toggle('expanded')
  $('open').setAttribute('aria-pressed', on)
  const label = on ? 'Close expanded view' : 'Expand comparison'
  $('open').title = label
  $('open').setAttribute('aria-label', label)
  for (const el of document.querySelectorAll(
    'header,footer,.skip,main>div,main>section:not(#inspect),.panel,.images>:not(#board)',
  ))
    el.inert = on
  if (!on) $('open').focus()
  request()
}
$('open').onclick = expand
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('board').classList.contains('expanded')) expand()
})
window.addEventListener('resize', () => {
  labelScene()
  request()
})
new ResizeObserver(() => request()).observe(wipe)
let copied
$('share').onclick = async () => {
  const url = new URL(location.href)
  url.hash = 'inspect'
  url.search = new URLSearchParams({
    pose: state.pose,
    pair: pair.value,
    mode: state.mode,
    id: state.group,
    cut: state.cut.toFixed(4),
    yaw: state.yaw.toFixed(5),
    pitch: state.pitch.toFixed(5),
    zoom: state.zoom.toFixed(5),
  })
  try {
    await navigator.clipboard.writeText(url.href)
    $('share').lastElementChild.textContent = 'Copied'
    clearTimeout(copied)
    copied = setTimeout(() => ($('share').lastElementChild.textContent = 'Copy link'), 1700)
  } catch {
    window.prompt('Copy this comparison', url.href)
  }
}
function choices() {
  const order = Object.keys(names)
  for (const bucket of Object.keys(series)) {
    const head = document.createElement('optgroup')
    head.label = series[bucket]
    let keys = Object.keys(meta.cameras).filter((key) => meta.cameras[key].region === bucket)
    if (bucket === 'outside') keys.sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)))
    else keys.sort((a, b) => order.indexOf(a.split('-')[0]) - order.indexOf(b.split('-')[0]))
    for (const k of keys) head.append(new Option(cameraName(k), k))
    pose.append(head)
  }
  for (const g of meta.groups)
    if (g.vertices) part.add(new Option(g.name + ' · ' + g.surface, String(g.id)))
  const k = params.get('pose')
  if (Object.hasOwn(meta.cameras, k)) state.pose = k
  if ([...pair.options].some((o) => o.value === params.get('pair')))
    [state.left, state.right] = params.get('pair').split('-')
  const id = Math.round(value('id', 0, 0, meta.groups.length))
  if (meta.groups[id - 1]?.vertices) state.group = id
  state.mode = Math.round(value('mode', 1, 0, 2))
  state.yaw = value('yaw', 0, -Math.PI * 0.78, Math.PI * 0.78)
  state.pitch = value('pitch', 0, -1.35, 1.35)
  state.zoom = value('zoom', 1, 0.52, 4)
  moved = !!(state.yaw || state.pitch || state.zoom !== 1)
  split(value('cut', 0.48, 0, 1))
}
try {
  $('pending').hidden = false
  const r = await fetch('media/mesh/table.json')
  if (!r.ok) throw Error('Camera data unavailable')
  meta = await r.json()
  chart()
  choices()
  renderer = openMesh(canvas, meta)
  lockUI(false)
  synchronize()
} catch (e) {
  fallback(e)
}
