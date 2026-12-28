import { setup, choices, descriptions, rates, phases, paths, layout } from './replay.js'
import { start, turn } from './stroke.js'
import { frame, rig } from './rig.js'
import { addGuard, readGuard, timing } from './guard.js'
import { ink } from './lines.js'

const $ = (id) => document.getElementById(id)
const form = $('jump')
const scene = $('scene'),
  canvas = $('rig'),
  overlay = $('overlay')
const draw = ink(overlay)
const replay = $('time')
const modeButtons = [
  ['tilted', 'tilt'],
  ['zoomed', 'zoom'],
  ['paths', 'paths'],
]
const rateButtons = document.querySelectorAll('[data-rate]')
const clamp = (x) => Math.min(1, Math.max(0, x))
const near = (a, b) => Math.abs(a - b) < 1e-7
const ms = (x) => x.toFixed(2) + ' ms'
const pct = (x) => x * 100 + '%'
function sep(x) {
  if (Math.abs(x) < 1e-11) return '0.00 mm'
  if (Math.abs(x) < 0.00001) return (x > 0 ? 'gap ' : 'overlap ') + '<0.01 mm'
  return (1000 * x).toFixed(2).replace('-', '−') + ' mm'
}
const mark = (el, val) => el.setAttribute('aria-pressed', String(Boolean(val)))
const examples = [
  [144, 0, 'seven'],
  [24, 0, 'seven'],
  [24, 0, 'pose'],
  [24, 0.23, 'pose'],
  [24, 0, 'pose'],
  [24, 0, 'wide'],
]
function select(id) {
  const [hz, phase, test] = examples[paths.indexOf(id)] || [60, 0, 'seven']
  return { id, hz, phase, test, tilt: layout[id].y > 0.18, zoom: false, paths: true }
}
function read() {
  const q = new URLSearchParams(location.search)
  const get = (k, fallback, list = null) => {
    const v = q.get(k)
    if (!v || !/^(?:\d+\.?\d*|\.\d+)$/.test(v) || !Number.isFinite(+v) || (list && !list.includes(+v)))
      return fallback
    return +v
  }
  const id = get('case', 340)
  const seed = select(Number.isInteger(id) && id < layout.length ? id : 340)
  const hz = get('hz', seed.hz, rates)
  const phase = get('offset', seed.phase, phases)
  const test = choices.includes(q.get('test')) ? q.get('test') : seed.test
  const tilt = ['top', 'tilt'].includes(q.get('view')) ? q.get('view') === 'tilt' : seed.tilt
  const at = get('at', null)
  return {
    id: seed.id,
    hz,
    phase,
    test,
    tilt,
    zoom: q.get('zoom') === '1',
    paths: q.get('paths') !== '0',
    at,
  }
}
let e,
  view,
  now = 0,
  playing = false,
  loop = 0,
  previous = 0,
  device = null,
  failure = false,
  drag = null,
  revert = 0
function address() {
  const u = new URL(location.href)
  // Keep experiment controls and discard unrelated query parameters.
  u.search = ''
  u.hash = ''
  const values = {
    case: e.id,
    hz: e.hz,
    test: e.test,
    offset: e.phase,
    at: +(e.total * now).toFixed(9),
    view: view.tilt ? 'tilt' : 'top',
  }
  if (!view.paths) values.paths = 0
  if (view.zoom) values.zoom = 1
  for (const [key, value] of Object.entries(values)) u.searchParams.set(key, String(value))
  addGuard(u)
  return u.href
}
function resetCopy() {
  $('shared').hidden = true
  $('copy').querySelector('span').textContent = 'Copy link'
  clearTimeout(revert)
}
function sync() {
  resetCopy()
  if (location.protocol.startsWith('http')) {
    try {
      history.replaceState(null, '', address())
    } catch {}
  }
}

function nearest() {
  return clamp((e.row.angle - start) / turn)
}
function interesting() {
  if (e.actual != null) return e.actual / e.total
  if (e.marked != null) return e.marked / e.total
  return nearest()
}
function exact(p) {
  // Restore samples after serializing in milliseconds. A rounded value just below a
  // sample would otherwise hold the previous pose.
  for (const t of [...e.times, ...(e.window || [])]) if (Math.abs(t - p) * e.total < 1e-9) return t
  return clamp(p)
}

function narrate() {
  const { id, test, hz, phase, window: band, total, actual, marked, delta, extra, miss } = e
  const both = actual != null && marked != null
  const span = band ? ms((band[1] - band[0]) * total) : ''
  const howFar = both ? ms(Math.abs(delta)) + (delta > 0 ? ' late' : ' early') : ''
  const same = both && Math.abs(delta) < 0.005
  const headline = miss
    ? 'The test misses a hit.'
    : extra
      ? 'A false hit.'
      : !band
        ? 'Both are clear.'
        : same
          ? 'A match within 0.005 ms.'
          : 'Contact ' + howFar + '.'
  let why,
    swap = { test: 'turn' }
  if (test === 'turn') {
    why = band
      ? 'The test follows the full blade through the turn. It narrows down first contact and checks for overlap inside that interval.'
      : 'The arc test can rule out contact throughout the swing. No sampled part of the blade needs to be made wider.'
    swap = { test: select(id).test }
  } else if (test === 'pose') {
    why = miss
      ? 'Contact lasts ' +
        span +
        '. The blade has already left the target by the next sample. Step through the poses to see the gap.'
      : !band
        ? 'The blade misses at every sample. Here the continuous path also stays clear of the target.'
        : same
          ? 'A sample lands on contact. The same method can lose a hit between samples if the target is narrower.'
          : 'The blade touches first. The test waits for a sampled pose inside the ' +
            span +
            ' contact window.'
    if (id === 8320 && hz === 24 && phase === 0.23)
      why =
        'The sample at 92.9167 ms arrives just before the blade. A guard raised at 110 ms would beat this test to the hit.'
    if (id === 9040)
      why =
        'The bottom of this raised target grazes the blade. The test waits for a sample inside the ' +
        span +
        ' contact window.'
    if (hz !== 144 && miss && setup(id, 144, phase, test).marked != null) swap = { hz: 144 }
  } else if (test === 'tip') {
    why = miss
      ? 'The test connects tip positions with straight lines. It ignores the rest of the blade and the curve between poses.'
      : both
        ? 'This target reaches the tip path. Between samples the tip takes a straight shortcut through the arc.'
        : 'Only the last point on the blade is tested. Try the other six to check the inside of the turn.'
    if (!miss) swap = { test: 'seven' }
  } else if (test === 'wide') {
    why = extra
      ? 'Expanding each point can help find candidates. Treating that broad check as a hit would damage a safe target.'
      : both
        ? 'The padded points check more space than the blade occupies. Confirm the time with the actual shape before dealing damage.'
        : 'Even the padded sweep stays clear. Use this as a quick way to skip more expensive checks.'
    if (id === 1438)
      why =
        'At its closest the target clears the blade by 0.51 mm in height. The wider points count empty space as a hit.'
  } else {
    why = miss
      ? 'Each point sweeps a straight line. The space between neighbouring points can still hide a real hit.'
      : extra
        ? 'The straight lines between poses cut inside the turn. One of these shortcuts reaches a target the blade misses.'
        : both
          ? 'A sample path intersects the target. The line between two poses can reach it at a different time from the blade.'
          : 'The target stays out of reach of the blade and the straight lines between samples.'
    if (id === 340) {
      const other = miss ? (phase === 0.5 ? 30 : 24) : 144
      why =
        'The target sits between paths. ' +
        (miss
          ? 'The test leaves a gap. At ' + other + ' Hz a step cuts inside the curve and scores a hit.'
          : 'A straight step cuts inside the curve and reaches it. Shorter steps can pass on either side.')
      swap = { hz: other }
    }
    if (id === 8) {
      why =
        'The target sits 2 mm inside the blade’s inner limit. ' +
        (extra
          ? 'The first straight step cuts through that safe space.'
          : 'The sampled paths also stay clear at this setting.')
      const other = extra ? 144 : 24
      if (setup(id, other, phase, test).extra !== extra) swap = { hz: other }
    }
  }
  $('headline').textContent = headline
  $('why').textContent = why
  $('swap').textContent =
    'Try ' + (swap.hz ? swap.hz + ' Hz' : descriptions[choices.indexOf(swap.test)].toLowerCase())
  $('swap').onclick = () => adjust(swap)
}

function configure() {
  const { test, marked, id, window: band, total, phase, hz, actual, row } = e
  const i = paths.indexOf(id)
  $('case').value = i < 0 ? 'custom' : String(id)
  $('count').textContent = i < 0 ? '#' + id : '0' + (i + 1) + ' / 06'
  $('method').value = test
  for (const [el, k] of modeButtons) mark($(el), view[k])
  for (const el of rateButtons) mark(el, Number(el.dataset.rate) === hz)
  $('number').value = id
  $('phase').value = phase
  $('activeCase').textContent =
    'Case ' + id + (phase ? ' · ' + Math.round(phase * 100) + '% offset' : '')
  $('duration').textContent = total + ' ms'
  $('sceneInfo').textContent =
    'The blade turns 136° in ' +
    total +
    ' ms. Its centre line spans 190 to 1,090 mm from the pivot, with a 16 mm radius. The target has a ' +
    Math.round(row.radius * 1000) +
    ' mm radius. Its centre is ' +
    Math.round(row.d * 1000) +
    ' mm out at ' +
    ((row.angle * 180) / Math.PI).toFixed(3) +
    '° and ' +
    Number((row.y * 1000).toFixed(2)) +
    ' mm above the swing plane. Its axis extends 180 mm each way.'
  for (const [el, v] of [
    ['truth', actual],
    ['guess', marked],
  ]) {
    $(el).textContent = v != null ? 'Hit' : 'Miss'
    $(el).dataset.hit = String(v != null)
    $(el + 'Time').textContent = v != null ? ms(v) : 'No contact'
  }
  $('hitBand').hidden = !band
  if (band) {
    $('hitBand').style.left = pct(band[0])
    $('hitBand').style.width = pct(band[1] - band[0])
  }
  $('testTick').hidden = marked == null
  if (marked != null) $('testTick').style.left = pct(marked / total)
  narrate()
}
function fail() {
  failure = true
  $('tag').textContent = '2D diagram'
  canvas.hidden = true
  $('status').textContent =
    'Using a 2D diagram. All replay controls and contact calculations still work.'
  device?.dispose()
  device = null
}
function paint() {
  if (!scene.clientWidth || !scene.clientHeight) return
  const fr = frame(scene.clientWidth, scene.clientHeight, e, now, view)
  if (device)
    try {
      device.render(e, now, fr, view)
    } catch {
      fail()
    }
  const info = draw(e, fr, view, !device)
  const b = sep(info.trueGap),
    t = sep(info.best.gap)
  $('bladeGap').textContent = 'Blade ' + b
  $('testGap').textContent = 'Test ' + t
  $('ms').textContent = (now * e.total).toFixed(2)
  replay.value = String(Math.round(now * 100000))
  replay.setAttribute(
    'aria-valuetext',
    ms(now * e.total) + ' of ' + e.total + ' ms. Blade gap ' + b + '. Test gap ' + t + '.',
  )
  $('prevFrame').disabled = now === 0
  $('nextFrame').disabled = now === 1
  const aim = eventPoint()
  $('event').textContent = aim.label
  $('event').title = aim.label + ' at ' + ms(aim.t * e.total)
}
function eventPoint() {
  const a = e.actual != null,
    b = e.marked != null
  if (
    b &&
    ((!a && !near(now, e.marked / e.total)) ||
      (a && near(now, e.actual / e.total) && Math.abs(e.delta) >= 0.005))
  )
    return { label: 'Test contact', t: e.marked / e.total }
  if (a && (!near(now, e.actual / e.total) || near(nearest(), now)))
    return { label: 'Blade contact', t: e.actual / e.total }
  return { label: 'Nearest pass', t: nearest() }
}
function playState(on) {
  playing = on
  $('play').setAttribute('aria-label', on ? 'Pause the swing' : 'Play the swing at one sixteenth speed')
  $('play')
    .querySelector('use')
    .setAttribute('href', on ? '#suspend' : '#begin')
  if (!on) {
    cancelAnimationFrame(loop)
    previous = null
  }
}
function stop() {
  if (playing) {
    playState(false)
    sync()
  }
}
function load(options, write = true) {
  const { id, hz, phase, test, at } = options
  $('status').textContent = failure ? '2D diagram. The replay controls and calculations still work.' : ''
  playState(false)
  e = setup(id, hz, phase, test)
  if (e.stats[6] !== 0) throw Error('Unresolved case')
  view = { tilt: options.tilt, zoom: options.zoom, paths: options.paths }
  now = exact(at == null ? interesting() : at / e.total)
  configure()
  paint()
  if (write) sync()
}
function adjust(options) {
  load({ id: e.id, hz: e.hz, phase: e.phase, test: e.test, at: now * e.total, ...view, ...options })
}
function seek(t, remember = true) {
  if (playing) playState(false)
  now = exact(t)
  paint()
  if (remember) sync()
}
function tick(time) {
  if (!playing) return
  if (previous != null) now = clamp(now + (time - previous) / (16 * e.total))
  previous = time
  paint()
  if (now >= 1) stop()
  else loop = requestAnimationFrame(tick)
}
$('play').onclick = () => {
  if (playing) return stop()
  if (now >= 1) now = 0
  playState(true)
  loop = requestAnimationFrame(tick)
}
$('prevFrame').onclick = () => seek(e.times.findLast((t) => t < now) ?? 0)
$('nextFrame').onclick = () => seek(e.times.find((t) => t > now) ?? 1)
$('event').onclick = () => seek(eventPoint().t)
$('case').onchange = (event) => load(select(Number(event.target.value)))
$('back').onclick = () =>
  load(select(paths[(paths.length + Math.max(0, paths.indexOf(e.id)) - 1) % paths.length]))
$('next').onclick = () => load(select(paths[(paths.indexOf(e.id) + 1) % paths.length]))
$('method').onchange = (event) => adjust({ test: event.target.value })
for (const el of rateButtons) el.onclick = () => adjust({ hz: Number(el.dataset.rate) })
for (const [el, k] of modeButtons)
  $(el).onclick = () => {
    view[k] = !view[k]
    mark($(el), view[k])
    paint()
    sync()
  }
form.onsubmit = (ev) => {
  ev.preventDefault()
  const id = Number($('number').value)
  if (!Number.isInteger(id) || !layout[id]) return
  const phase = Number($('phase').value)
  if (!phases.includes(phase)) return
  const next = id === e.id ? { ...view, at: now * e.total } : select(id)
  load({ ...next, id, phase, hz: e.hz, test: e.test })
  $('status').textContent =
    'Loaded case ' + id + ' at ' + e.hz + ' Hz, ' + Math.round(phase * 100) + '% offset.'
}
form.onreset = (ev) => {
  ev.preventDefault()
  load(select(340))
  $('status').textContent = 'Restored the first example.'
}
replay.oninput = () => seek(Number(replay.value) / 100000, false)
replay.onchange = () => sync()
replay.onkeydown = (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const key = event.key
  const direction = ['ArrowRight', 'ArrowUp'].includes(key)
    ? 1
    : ['ArrowLeft', 'ArrowDown'].includes(key)
      ? -1
      : 0
  if (!direction) return
  event.preventDefault()
  seek(now + (direction * (event.shiftKey ? 0.01 : 1)) / e.total)
}
overlay.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0) return
  stop()
  drag = { id: event.pointerId, x: event.clientX, t: now }
  overlay.setPointerCapture(event.pointerId)
}
overlay.onpointermove = (event) => {
  if (event.pointerId !== drag?.id) return
  seek(drag.t + (event.clientX - drag.x) / (overlay.clientWidth * 0.76), false)
}
overlay.onlostpointercapture = (event) => {
  if (event.pointerId !== drag?.id) return
  drag = null
  sync()
}
$('copy').onclick = async () => {
  stop()
  const value = address()
  const el = $('copy').querySelector('span')
  try {
    await navigator.clipboard.writeText(value)
    el.textContent = 'Copied'
    $('status').textContent = 'Replay link copied.'
    clearTimeout(revert)
    revert = setTimeout(() => (el.textContent = 'Copy link'), 2600)
  } catch {
    $('shared').hidden = false
    $('link').value = value
    $('link').select()
    $('status').textContent = 'Copy the selected link.'
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('pagehide', stop)
window.addEventListener('popstate', () => {
  readGuard()
  load(read(), false)
})
timing(resetCopy)
load(read(), false)
new ResizeObserver(() => {
  stop()
  paint()
}).observe(scene)
document.fonts.ready.then(paint)

canvas.addEventListener('webglcontextlost', (ev) => {
  ev.preventDefault()
  fail()
  paint()
})
async function connect() {
  try {
    const gpu = await rig(canvas)
    if (failure) {
      gpu.dispose()
      return
    }
    device = gpu
    $('tag').textContent = ''
  } catch {
    fail()
  }
  paint()
}
connect()
$('startFilm').onclick = (ev) => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return
  ev.preventDefault()
  const start = ev.currentTarget
  stop()
  const player = document.createElement('video')
  player.controls = true
  player.playsInline = true
  player.muted = true
  player.width = 1280
  player.height = 720
  player.poster = start.querySelector('img').src
  player.setAttribute('aria-label', 'Did it hit? Two versions of the same swing')
  player.setAttribute('aria-describedby', 'transcript')
  const status = $('filmStatus')
  const suggest = () => {
    status.textContent = 'Playback has not started. Use the player controls or Save MP4.'
  }
  const timer = setTimeout(suggest, 6000)
  player.onplaying = () => {
    clearTimeout(timer)
    status.textContent = ''
  }
  player.onerror = () => {
    clearTimeout(timer)
    status.textContent = 'This player could not open the film. Use Save MP4.'
  }
  start.replaceWith(player)
  player.src = start.href
  player.focus({ preventScroll: true })
  player.play().catch(suggest)
}
