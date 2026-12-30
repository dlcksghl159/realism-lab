import { MAX, bytes, methods, measure, append, clamp, example, parseCSV, traceCSV } from './trace.mjs'
import { inputPoint, dial, curve } from './plots.js'
const $ = (id) => document.getElementById(id)
function label(id, text) {
  const el = $(id)
  if (el.textContent !== text) el.textContent = text
}
const catalog = __STICK_TEXT__
const statistics = ['silent', 'maxError', 'peak']
let words = catalog.en,
  decimal = '.',
  notice = null
const format = (key, values) => words[key].replace(/\{(\w+)\}/g, (_, name) => values[name])
const fixed = (value, digits) => value.toFixed(digits).replace('.', decimal)
function tell(key, values) {
  notice = { key, values }
  label('notice', key ? format(key, values) : '')
}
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
  source = null,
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
  const button = element('button', th)
  button.dataset.map = key
  mapRows[key] = [element('td', tr), element('td', tr), element('td', tr)]
}
for (const dir of ['right', 'downRight', 'down', 'downLeft', 'left', 'upLeft', 'up', 'upRight']) {
  const el = element('span', $('compass'))
  element('span', el).dataset.t = dir
  compass.push(element('b', el))
}
const buttons = Array.from(document.querySelectorAll('[data-map]'))
for (const [tag, entry] of Object.entries(catalog)) {
  const opt = element('option', $('lang'), entry.name)
  opt.value = opt.lang = tag
}

function localize(tag) {
  words = catalog[tag]
  // Keep the instrument's rounding and change only the displayed decimal separator.
  decimal = new Intl.NumberFormat(tag).formatToParts(1.1).find((part) => part.type === 'decimal').value
  document.documentElement.lang = tag
  $('lang').value = tag
  document.title =
    tag === 'en' ? 'Stick Check · Realism Lab' : 'Stick Check · ' + words.tools + ' · Realism Lab'
  document.querySelector('meta[name=description]').content = words.description
  $('home').href =
    'https://dlcksghl159.github.io/realism-lab/' + (tag === 'en' ? '' : 'index.' + tag + '.html')
  label('langName', words.name)
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = words[el.dataset.t]
  for (const el of document.querySelectorAll('[data-label]'))
    el.setAttribute('aria-label', words[el.dataset.label])
  for (const el of document.querySelectorAll('[data-manual]')) {
    const parts = words[el.dataset.manual].split(/\{(\w+)\}/)
    el.replaceChildren()
    parts.forEach((part, i) => {
      if (i % 2 === 0) el.append(part)
      else if (part === 'header') element('code', el, 'x,y')
      else element('strong', el, words[part])
    })
  }
  for (const b of buttons) b.textContent = words[b.dataset.map]
  for (const cells of Object.values(mapRows))
    cells.forEach((cell, i) => (cell.dataset.name = words[statistics[i]]))
  for (const opt of $('port').options)
    opt.textContent = opt.value ? padName(Number(opt.value)) : words.waiting
  label('record', recording ? words.stop : words.record)
  if (notice) tell(notice.key, notice.values)
  if (report) {
    transport()
    summary()
    select(method)
  }
}
function bar(id) {
  const el = $(id),
    f = (el.valueAsNumber - Number(el.min)) / (Number(el.max) - Number(el.min) || 1)
  el.style.setProperty('--value', 100 * clamp(f, 0, 1) + '%')
}
const signed = (v) => (v < -0.0005 ? '−' : '+') + fixed(Math.abs(v), 3)
const pair = (x, y) => 'X ' + signed(x) + '   Y ' + signed(y)
const degrees = (v) => (v == null ? '—' : fixed(Math.abs(v), 1) + '°')
function draw() {
  const rows = report[method].rows
  $('point').max = rows.length
  const d = rows[position]
  dial($('input'), true, rows, position, prefs, method, zoom)
  dial($('output'), false, rows, position, prefs, method, zoom)
  label('raw', fixed(d.src, 3))
  label('processed', fixed(d.dst, 3))
  label('before', pair(d.x, d.y))
  label('after', pair(d.u, d.v))
  if (d.angle == null) label('delta', d.src ? words.silent : words.centered)
  else label('delta', format('error', { angle: degrees(d.angle) }))
  label('counter', position + 1 + ' / ' + rows.length)
  $('point').value = position + 1
  $('point').setAttribute(
    'aria-valuetext',
    format('readingText', {
      current: position + 1,
      count: rows.length,
      input: pair(d.x, d.y),
      output: pair(d.u, d.v),
    }),
  )
  bar('point')
}
function summary() {
  for (const key of methods) {
    const m = report[key]
    const [silent, error, peak] = mapRows[key]
    silent.textContent = String(m.stopped)
    error.textContent = degrees(m.peak)
    peak.textContent = fixed(m.output, 3)
  }
  compass.forEach((el, i) => {
    const max = report.radial.reach[i]
    el.textContent = max ? fixed(max, 3) : '—'
  })
}
const padName = (i) => format('padName', { n: i + 1 })
function sourceName() {
  if (caseName !== 'trace') return words.sample + ' · ' + words[caseName]
  if (source.key === 'pad') return padName(source.index) + ' · ' + words[source.stick]
  return words[source.key]
}
function transport() {
  const locked = !!recording || cursor !== null
  $('point').max = trace.length
  $('point').disabled = $('go').disabled = locked || trace.length === 1
  $('go')
    .querySelector('use')
    .setAttribute('href', running ? '#pause' : '#start')
  $('go').setAttribute('aria-label', running ? words.pause : words.play)
  label('source', sourceName())
  label('hint', recording ? words.recordHint : caseName === 'trace' ? words.traceHint : words.playHint)
  label('prompt', words[caseName + 'Prompt'])
}
function select(key) {
  method = key
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.map === key)))
  label('explain', words[method + 'Description'])
  $('outer').disabled = $('power').disabled = key === 'cut'
  for (const [id, value] of [
    ['inner', 'inn'],
    ['outer', 'outv'],
    ['power', 'pow'],
  ]) {
    const text = $(id).disabled ? words.off : fixed(prefs[id], 2)
    $(id).setAttribute('aria-valuetext', text)
    label(value, text)
  }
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
    bar(id)
  }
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
function replace(points, origin, kind = 'trace', index = 0) {
  fresh = true
  trace = points
  source = origin
  caseName = kind
  position = index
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
    null,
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
function endPad(message) {
  if (recording) {
    recording = null
    label('record', words.record)
    $('port').disabled = $('which').disabled = false
    transport()
    summary()
    draw()
  }
  if (message) tell(message)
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
  tell('padError')
}
function poll(now) {
  if ($('live').hidden) return
  try {
    const pads = available()
    const list = pads.map((p) => p.index).join(',') || 'none'
    if (recording) {
      const p = chosen(pads)
      if (!p || recording.index !== p.index || recording.id !== p.id)
        endPad('padChanged')
      else {
        const refresh = now - recording.draw >= 32
        pointNext(samplePad(p), refresh)
        if (refresh) recording.draw = now
        if (trace.length === MAX) endPad('padFull')
      }
    }
    if (ports !== list) {
      const old = $('port').value
      const wasWaiting = ports === 'none'
      ports = list
      $('port').replaceChildren()
      if (pads.length === 0) {
        element('option', $('port'), words.waiting).value = ''
        tell('padMissing')
      } else {
        for (const p of pads) element('option', $('port'), padName(p.index)).value = p.index
        if (pads.some((p) => String(p.index) === old)) $('port').value = old
        if (wasWaiting || notice?.key === 'padInfo') tell('padReady')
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
    tell('padInfo')
    $('live').hidden = false
    $('pad').setAttribute('aria-expanded', 'true')
    poll(performance.now())
  }
})
$('record').addEventListener('click', () => {
  if (recording) return endPad('padStopped')
  try {
    const p = chosen(available())
    if (!p) {
      tell('padInfo')
      return
    }
    const xy = samplePad(p)
    pending++
    release()
    tell('')
    recording = { index: p.index, id: p.id, draw: performance.now() }
    $('port').disabled = $('which').disabled = true
    label('record', words.stop)
    replace([xy], { key: 'pad', index: p.index, stick: $('which').value === '2' ? 'right' : 'left' })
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
    endPad('padDisconnected')
})
function interrupt() {
  release()
  if (!$('live').hidden) {
    const key = recording ? 'recordInterrupted' : 'pollInterrupted'
    closePad()
    tell(key)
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
  replace([finger(e)], { key: 'drag' })
})
pad.addEventListener('pointermove', (e) => {
  if (e.pointerId !== cursor) return
  pointNext(finger(e))
  if (trace.length >= MAX) {
    release()
    tell('traceFull')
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
  if (source?.key !== 'keys' || e.key === 'Home' || trace.length >= MAX)
    replace([[0, 0]], { key: 'keys' })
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
  tell('aboutFile')
  $('file').value = ''
  $('file').click()
})
// The standalone CSV parser reports errors in English. Show only known messages
// and the parser's line number, never the file contents or a raw exception.
function fileError(error) {
  if (!(error instanceof DOMException)) {
    const line = error.message?.match(/line (\d+)\.$/)?.[1]
    const errors = ['csvSize', 'csvHeader', 'csvCount', 'csvColumns', 'csvNumber', 'csvStep', 'csvAxis']
    for (const key of errors)
      if (catalog.en[key].replace('{line}', line) === error.message) return tell(key, { line })
  }
  tell('readError')
}
$('file').addEventListener('change', async () => {
  const file = $('file').files?.[0]
  if (!file) return
  const id = ++pending
  if (file.size > bytes) return tell('csvSize')
  try {
    const body = await file.text()
    if (id !== pending) return
    const points = parseCSV(body)
    replace(points, { key: 'local' })
    tell('imported', { count: points.length })
  } catch (e) {
    if (id === pending) fileError(e)
  } finally {
    $('file').value = ''
  }
})
$('download').addEventListener('click', () => {
  if (recording) endPad('exportStopped')
  const data = traceCSV(trace, prefs, method)
  const file = URL.createObjectURL(new Blob([data], { type: 'text/csv' }))
  const a = element('a', document.body)
  a.download = 'stick-' + method + '.csv'
  a.href = file
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(file), 5000)
})
// Read a guide link's bearing only at startup. Subsequent language changes
// redraw the labels without replacing the trace, replay position or recording.
function address() {
  const parts = location.hash.slice(1).split('/')
  const tag = Object.hasOwn(catalog, parts[0]) ? parts.shift() : 'en'
  const fine = /^fine\/(0|[1-9]\d{0,2})$/.exec(parts.join('/'))
  return { tag, at: fine && Number(fine[1]) < 360 ? Number(fine[1]) : null }
}
$('lang').addEventListener('change', () => {
  const tag = $('lang').value
  const { at } = address()
  const route =
    at == null || caseName !== 'circle' ? tag : (tag === 'en' ? '' : tag + '/') + 'fine/' + at
  try {
    history.replaceState(history.state, '', '#' + route)
  } catch {
    location.hash = route
  }
  localize(tag)
})
window.addEventListener('hashchange', () => localize(address().tag))
const { tag, at } = address()
localize(tag)
if (at != null) {
  $('power').value = 100
  prefs.power = 1
  method = 'axes'
  sample('circle', at)
} else {
  sample('spiral')
}
update()
const observer = new ResizeObserver(() => {
  curve($('curve'), prefs, method)
  draw()
})
for (const id of ['input', 'output', 'curve']) observer.observe($(id))
