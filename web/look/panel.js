import { MAX, bytes, methods, measure, append, clamp, example, parseCSV, traceCSV } from './trace.mjs'
import { inputPoint, dial, curve } from './plots.js'
const $ = (id) => document.getElementById(id)
function label(id, text) {
  const el = $(id)
  if (el.textContent !== text) el.textContent = text
}
const tell = (s) => label('notice', s)
const names = { radial: 'Radial', axes: 'Per axis', twice: 'Double', cut: 'Cutoff' }
const descriptions = {
  radial: 'Filter by distance from center. Keep the direction of each movement.',
  axes: 'Filter each axis independently. A diagonal can turn into a straight line.',
  twice: 'Run the same radial filter twice. Check what disappears after a second pass.',
  cut: 'Stop each component below the threshold. Keep the rest and limit the final length to one.',
}
const instructions = {
  spiral:
    'Follow the spiral from center to rim. Raise the exponent to slow small corrections. Check how much room remains for a fast turn.',
  circle:
    'At one quarter of full travel, switch to Per axis. Some diagonals go quiet. Double can silence the whole circle. Which numbers changed?',
  ledge:
    'Imagine walking a narrow ledge to the right. A little vertical motion might be a mistake. Which filter keeps the line perfectly horizontal?',
  drift:
    'These small motions imitate a released stick. Lower the inner dead zone until the output moves. Try the same test with the stick at rest on your controller.',
  rim: 'The stick reaches only 0.80 to the right. Reduce the outer limit to 0.80. Check where full output starts on the healthy side.',
  trace:
    'Try a straight push, a slow circle and a small correction. Check when the output begins to move. Record rest and travel separately.',
}
const aboutFile = 'Files stay in this tab. Use x,y as the first line.'
const padInfo = 'Press a button on a standard gamepad, then choose a stick.'
const mapRows = {}
const arrows = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  Home: [0, 0],
}
const compass = []
let method = 'radial',
  zoom = 1,
  trace = [],
  report,
  position = 0,
  title = '',
  caseName = '',
  pending = 0
let prefs = { inner: 0.18, outer: 0.94, power: 1.4 }
let fresh = true,
  running = false,
  startAt = 0,
  offset = 0,
  cursor = null,
  recording = null,
  tick = 0,
  ports = '',
  pollId = 0
function element(type, parent, text) {
  const el = document.createElement(type)
  if (text != null) el.textContent = text
  parent.append(el)
  return el
}
for (const key of methods) {
  const tr = element('tr', $('compare'))
  const th = element('th', tr)
  th.scope = 'row'
  const button = element('button', th, names[key])
  button.dataset.map = key
  mapRows[key] = [element('td', tr), element('td', tr), element('td', tr)]
}
for (const cells of Object.values(mapRows))
  cells.forEach((cell, i) => (cell.dataset.name = ['Silent', 'Max error', 'Peak'][i]))
for (const dir of ['Right', 'Down-right', 'Down', 'Down-left', 'Left', 'Up-left', 'Up', 'Up-right']) {
  const el = element('span', $('compass'), dir)
  compass.push(element('b', el))
}
const buttons = Array.from(document.querySelectorAll('[data-map]'))
function bar(id) {
  const el = $(id),
    f = (el.valueAsNumber - Number(el.min)) / (Number(el.max) - Number(el.min) || 1)
  el.style.setProperty('--value', 100 * clamp(f, 0, 1) + '%')
}
const signed = (v) => (v < -0.0005 ? '−' : '+') + Math.abs(v).toFixed(3)
const pair = (x, y) => 'X ' + signed(x) + '   Y ' + signed(y)
const degrees = (v) => (v == null ? '—' : Math.abs(v).toFixed(1) + '°')
function draw() {
  const rows = report[method].rows
  $('point').max = rows.length
  const d = rows[position]
  dial($('input'), true, rows, position, prefs, method, zoom)
  dial($('output'), false, rows, position, prefs, method, zoom)
  label('raw', d.src.toFixed(3))
  label('processed', d.dst.toFixed(3))
  label('before', pair(d.x, d.y))
  label('after', pair(d.u, d.v))
  label('delta', d.angle == null ? (d.src ? 'Silent' : 'Centered') : 'Error ' + degrees(d.angle))
  label('counter', position + 1 + ' / ' + rows.length)
  $('point').value = position + 1
  $('point').setAttribute(
    'aria-valuetext',
    'Reading ' +
      (position + 1) +
      ' of ' +
      rows.length +
      '. Input ' +
      pair(d.x, d.y) +
      '. Output ' +
      pair(d.u, d.v) +
      '.',
  )
  bar('point')
}
function summary() {
  for (const key of methods) {
    const m = report[key]
    const [silent, error, peak] = mapRows[key]
    silent.textContent = String(m.stopped)
    error.textContent = degrees(m.peak)
    peak.textContent = m.output.toFixed(3)
  }
  compass.forEach((el, i) => {
    const max = report.radial.reach[i]
    el.textContent = max ? max.toFixed(3) : '—'
  })
}
function transport() {
  const locked = !!recording || cursor !== null
  $('point').max = trace.length
  $('point').disabled = $('go').disabled = locked || trace.length === 1
  $('go')
    .querySelector('use')
    .setAttribute('href', running ? '#pause' : '#start')
  $('go').setAttribute('aria-label', running ? 'Pause path' : 'Play path')
  label('source', title)
  label(
    'hint',
    recording
      ? 'Move the stick. Stop to inspect the path.'
      : caseName === 'trace'
        ? 'Drag on the input dial to start a new path.'
        : 'Drag on the input dial or play the path.',
  )
}
function select(key) {
  method = key
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.map === key)))
  label('explain', descriptions[method])
  $('outer').disabled = $('power').disabled = key === 'cut'
  label('outv', key === 'cut' ? 'Off' : prefs.outer.toFixed(2))
  label('pow', key === 'cut' ? 'Off' : prefs.power.toFixed(2))
  curve($('curve'), prefs, method)
  draw()
}
function rebuild() {
  report = Object.fromEntries(methods.map((key) => [key, measure(trace, prefs, key)]))
  summary()
  select(method)
}
function update(event) {
  const a = $('inner'),
    b = $('outer')
  if (a.valueAsNumber >= b.valueAsNumber) {
    if (event?.target === b) a.value = b.valueAsNumber - 1
    else b.value = a.valueAsNumber + 1
  }
  for (const id of ['inner', 'outer', 'power']) {
    prefs[id] = $(id).valueAsNumber / 100
    $(id).setAttribute('aria-valuetext', prefs[id].toFixed(2))
    bar(id)
  }
  label('inn', prefs.inner.toFixed(2))
  rebuild()
}
function defaults(linear = false) {
  $('inner').value = 18
  $('outer').value = 94
  $('power').value = linear ? 100 : 140
  method = 'radial'
  zoom = 1
  $('loupe').setAttribute('aria-pressed', 'false')
  update()
}
function stop() {
  running = false
  cancelAnimationFrame(tick)
  tick = 0
  transport()
}
function replace(points, name, kind = 'trace', index = 0) {
  fresh = true
  trace = points
  title = name
  caseName = kind
  position = index
  label('prompt', instructions[kind])
  $('sample').value = kind === 'trace' ? 'other' : kind
  stop()
  rebuild()
}
function sample(key, at) {
  const val = example(key)
  zoom = key === 'circle' || key === 'drift' ? 3 : 1
  $('loupe').setAttribute('aria-pressed', String(zoom === 3))
  $('sample').value = key
  replace(
    val,
    'Sample · ' + $('sample').selectedOptions[0].textContent,
    key,
    at ?? Math.floor((val.length - 1) * (key === 'spiral' ? 0.926 : key === 'circle' ? 0.119 : 0.5)),
  )
}
function playback(now) {
  if (!running) return
  const n = Math.min(
    trace.length - 1,
    offset + Math.floor((Math.max(0, now - startAt) * (trace.length - 1)) / 5500),
  )
  position = n
  draw()
  if (n === trace.length - 1) stop()
  else tick = requestAnimationFrame(playback)
}
$('go').addEventListener('click', () => {
  if (running) return stop()
  position = fresh || position === trace.length - 1 ? 0 : position
  fresh = false
  draw()
  startAt = performance.now()
  offset = position
  running = true
  transport()
  tick = requestAnimationFrame(playback)
})
$('point').addEventListener('input', () => {
  fresh = false
  position = $('point').valueAsNumber - 1
  stop()
  draw()
})
for (const b of buttons) b.addEventListener('click', () => select(b.dataset.map))
for (const id of ['inner', 'outer', 'power']) $(id).addEventListener('input', update)
$('reset').addEventListener('click', () => defaults())
$('loupe').addEventListener('click', () => {
  zoom = zoom === 1 ? 3 : 1
  $('loupe').setAttribute('aria-pressed', String(zoom !== 1))
  draw()
})
function pointNext(point, refresh = true) {
  if (trace.length >= MAX) return
  trace.push(point)
  for (const key of methods) append(report[key], point, prefs, key)
  position = trace.length - 1
  if (refresh) {
    $('point').max = trace.length
    draw()
    summary()
  }
}
function endPad(text = '') {
  if (recording) {
    recording = null
    label('record', 'Record')
    $('port').disabled = $('which').disabled = false
    transport()
    summary()
    draw()
  }
  if (text) tell(text)
}
function closePad() {
  cancelAnimationFrame(pollId)
  endPad()
  ports = ''
  $('port').replaceChildren()
  $('live').hidden = true
  $('pad').setAttribute('aria-expanded', 'false')
}
function available() {
  const all = Array.from(navigator.getGamepads())
  return all.filter((p) => p?.connected && p.mapping === 'standard' && p.axes?.length >= 4)
}
function chosen(pads) {
  return pads.find((p) => String(p.index) === $('port').value)
}
function samplePad(p) {
  const i = Number($('which').value)
  const pair = [p.axes[i], p.axes[i + 1]]
  if (!pair.every((v) => Number.isFinite(v) && Math.abs(v) <= 1)) throw new RangeError('Invalid axis')
  return pair
}
function padError() {
  closePad()
  tell('Controller access is unavailable here. Try a secure page with gamepad access, or open a CSV.')
}
function poll(now) {
  if ($('live').hidden) return
  try {
    const pads = available()
    const list = pads.map((p) => p.index).join(',') || 'none'
    if (recording) {
      const p = chosen(pads)
      if (!p || recording.index !== p.index || recording.id !== p.id)
        endPad('Controller changed. Trace stopped.')
      else {
        const refresh = now - recording.draw >= 32
        pointNext(samplePad(p), refresh)
        if (refresh) recording.draw = now
        if (trace.length === MAX) endPad('8,192 readings captured. Recording stopped.')
      }
    }
    if (ports !== list) {
      const old = $('port').value
      const wasWaiting = ports === 'none'
      ports = list
      $('port').replaceChildren()
      if (pads.length === 0) {
        element('option', $('port'), 'Waiting…').value = ''
        tell('No standard gamepad detected. ' + padInfo)
      } else {
        for (const p of pads) element('option', $('port'), 'Pad ' + (p.index + 1)).value = p.index
        if (pads.some((p) => String(p.index) === old)) $('port').value = old
        if (wasWaiting || $('notice').textContent === padInfo) tell('Ready. Record starts a new trace.')
      }
      $('record').disabled = !pads.length
    }
  } catch {
    return padError()
  }
  pollId = requestAnimationFrame(poll)
}
function disarm() {
  pending++
  release()
  closePad()
  tell('')
}
$('pad').setAttribute('aria-expanded', 'false')
$('pad').setAttribute('aria-controls', 'live')
$('pad').addEventListener('click', () => {
  const opening = $('live').hidden
  disarm()
  if (opening) {
    stop()
    tell(padInfo)
    $('live').hidden = false
    $('pad').setAttribute('aria-expanded', 'true')
    poll(performance.now())
  }
})
$('record').addEventListener('click', () => {
  if (recording) return endPad('Recording stopped. Use the slider to inspect it.')
  try {
    const p = chosen(available())
    if (!p) {
      tell(padInfo)
      return
    }
    const xy = samplePad(p)
    pending++
    release()
    tell('')
    recording = { index: p.index, id: p.id, draw: performance.now() }
    $('port').disabled = $('which').disabled = true
    label('record', 'Stop')
    replace([xy], 'Pad ' + (p.index + 1) + ' · ' + ($('which').value === '2' ? 'Right' : 'Left'))
  } catch {
    padError()
  }
})
$('close').addEventListener('click', () => {
  disarm()
  $('pad').focus()
})
window.addEventListener('gamepaddisconnected', (e) => {
  if (recording?.index === e.gamepad?.index && recording)
    endPad('Gamepad disconnected. Recording stopped.')
})
function interrupt() {
  release()
  if (!$('live').hidden) {
    const text = recording ? 'Recording stopped.' : 'Polling stopped.'
    closePad()
    tell(text + ' Choose Gamepad to reconnect.')
  }
  stop()
}
window.addEventListener('blur', interrupt)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) interrupt()
})

const pad = $('input')
function release() {
  if (cursor === null) return
  const id = cursor
  cursor = null
  if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id)
  transport()
}
function finger(e) {
  return inputPoint(pad, e.clientX, e.clientY, zoom)
}
pad.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || cursor !== null || recording) return
  disarm()
  try {
    pad.setPointerCapture(e.pointerId)
  } catch {
    return
  }
  cursor = e.pointerId
  replace([finger(e)], 'Hand · Drag')
})
pad.addEventListener('pointermove', (e) => {
  if (e.pointerId !== cursor) return
  pointNext(finger(e))
  if (trace.length >= MAX) {
    release()
    tell('Trace full. Drag again for a new path.')
  }
})
for (const type of ['lostpointercapture', 'pointerup', 'pointercancel'])
  pad.addEventListener(type, (e) => {
    if (e.pointerId !== cursor) return
    if (type === 'pointerup') {
      const p = finger(e),
        last = trace.at(-1)
      if (p[0] !== last[0] || p[1] !== last[1]) pointNext(p)
    }
    release()
  })
pad.addEventListener('keydown', (e) => {
  if (
    cursor !== null ||
    recording ||
    !Object.hasOwn(arrows, e.key) ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return
  e.preventDefault()
  disarm()
  stop()
  if (title !== 'Hand · Keys' || e.key === 'Home' || trace.length >= MAX)
    replace([[0, 0]], 'Hand · Keys')
  if (e.key !== 'Home') {
    const speed = e.shiftKey ? 0.1 : 0.01
    const p = trace
      .at(-1)
      .map((v, i) => Math.round(clamp(v + speed * arrows[e.key][i], -1, 1) * 100) / 100)
    pointNext(p)
    transport()
  }
})
$('sample').addEventListener('change', () => {
  disarm()
  sample($('sample').value)
})
$('demo').addEventListener('click', () => {
  disarm()
  defaults(true)
  sample('circle')
  select('axes')
  document.querySelector('.instrument').scrollIntoView({ block: 'start' })
  $('point').focus({ preventScroll: true })
})
$('help').addEventListener('click', () => {
  interrupt()
  $('manual').showModal()
})
$('manual').addEventListener('close', () => $('help').focus({ preventScroll: true }))
$('dismiss').addEventListener('click', () => $('manual').close())
$('browse').addEventListener('click', () => {
  disarm()
  stop()
  tell(aboutFile)
  $('file').value = ''
  $('file').click()
})
$('file').addEventListener('change', async () => {
  const file = $('file').files?.[0]
  if (!file) return
  const id = ++pending
  if (file.size > bytes) return tell('Use a CSV up to 1 MiB.')
  try {
    const body = await file.text()
    if (id !== pending) return
    const points = parseCSV(body)
    replace(points, 'CSV · Local')
    tell('Imported ' + points.length + ' readings. Check your filters.')
  } catch (e) {
    if (id === pending) tell(e instanceof DOMException ? 'Unable to read this file.' : e.message)
  } finally {
    $('file').value = ''
  }
})
$('download').addEventListener('click', () => {
  if (recording) endPad('Recording stopped for export.')
  const data = traceCSV(trace, prefs, method)
  const file = URL.createObjectURL(new Blob([data], { type: 'text/csv' }))
  const a = element('a', document.body)
  a.download = 'stick-' + method + '.csv'
  a.href = file
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(file), 5000)
})
// A link from the small comparison opens just this sample and bearing.
// Read it once so a hash change cannot replace a user's live trace.
const requested = /^#fine\/(0|[1-9]\d{0,2})$/.exec(location.hash)
if (requested && Number(requested[1]) < 360) {
  $('power').value = 100
  prefs.power = 1
  method = 'axes'
  sample('circle', Number(requested[1]))
} else {
  sample('spiral')
}
update()
const observer = new ResizeObserver(() => {
  curve($('curve'), prefs, method)
  draw()
})
for (const id of ['input', 'output', 'curve']) observer.observe($(id))
