import '../../studies/bidi-hud/calls.js'
import '../../studies/bidi-hud/scene.js'
import '../../studies/bidi-hud/measure.js'
import {
  $, all, finding, fill, icon, install, integer, label, languageKeys,
  listed, order, plates, press, put, text,
} from './core.mjs'

const methods = Object.keys(Quay.modes)
const trip = Quay.trip
let step, view, method, wide, picked
let sceneID = ''
const frame = () => trip[step - 1]
const fixture = () => Quay.cases.findIndex((s) =>
  ['lang', 'caller', 'mark', 'num'].every((key) => s[key] === frame()[key]))
function read([n, side, mode, fit]) {
  step = integer(n, 1, 12, 2)
  view = listed(['map', 'view'], side, 'view')
  method = listed(methods, mode, 'raw')
  wide = fit === 'wide'
  picked = null
}
function write() {
  if (step === 2 && view === 'view' && method === 'raw' && !wide) return []
  return wide ? [step, view, method, 'wide'] : [step, view, method]
}

// The same 840 × 420 scene and physical plates as the recorded experiment.
// A smaller window can crop the horizon to keep the distant sign readable.
function fit() {
  const w = $('room').clientWidth
  const narrow = w < 720
  const crop = narrow && !wide
  const k = Math.min(1, w / (crop ? 432 : 840))
  let dx = 0
  if (crop) {
    const rects = all('.dock')
    const left = Math.min(...rects.map((b) => b.offsetLeft))
    const right = Math.max(...rects.map((b) => b.offsetLeft + b.offsetWidth))
    const x = Math.round(w / 2 - k * (left + right) / 2)
    dx = Math.max(w - 840 * k, Math.min(0, x))
  }
  $('stage').style.transform = `translateX(${dx}px) scale(${k})`
  $('room').style.height = Math.round(420 * k) + 'px'
  $('size').hidden = !narrow
  label($('size'), text(crop ? 'camera' : 'zoom'))
  icon($('size'), crop ? 'wide' : 'zoom')
}
function outcome() {
  const s = frame()
  for (const button of all('.dock')) {
    const dock = button.dataset.dock
    const [left, right] = dock === 'M' ? [s.mark, s.num] : [s.num, s.mark]
    label(button, text('plate', { left, right }))
    button.lang = document.documentElement.lang
    for (const part of button.children) part.lang = 'en'
    button.dataset.picked = picked === dock ? (dock === s.target ? 'yes' : 'no') : ''
  }
  if (picked === null) {
    $('reply').hidden = true
    const key = s.dir === 'ltr' ? 'readingL' : 'readingR'
    finding($('result'), key, text(key, { lang: text(languageKeys[s.lang]) }), 'beacon', 'info')
  } else {
    const ok = picked === s.target
    const key = ok ? 'matched' : 'miss' + s.target
    $('reply').hidden = false
    $('reply').dataset.correct = String(ok)
    icon($('reply'), ok ? 'ok' : 'miss')
    finding($('result'), key, text(key), ok ? 'ok' : 'miss', ok ? 'good' : 'warn')
  }
}
function draw() {
  const s = frame()
  if (sceneID !== view + step) {
    $('sea').innerHTML = Quay.sea(s, view)
    $('docks').replaceChildren(Quay.plaques(s, view, (dock) => {
      picked = dock
      outcome()
    }))
    sceneID = view + step
  }
  outcome()
  for (const key of ['view', 'map']) press($(key), view === key)
  $('method').value = method
  put($('advice'), text(method + 'Hint'))
  const a = Quay.call(s, method, 'M')
  const b = Quay.call(s, method, 'N')
  $('markRow').replaceChildren(a)
  $('numRow').replaceChildren(b)
  $('signal').replaceChildren(Quay.call(s, method, s.target))
  for (const d of ['M', 'N']) plates($('want' + d), s, d)
  order($('order'), a, b)
  put($('toggle').querySelector('span'), text(method === 'sign' ? 'useRaw' : 'useSign'))
  $('tick').value = step
  $('tick').style.setProperty('--progress', ((step - 1) / 11 * 100) + '%')
  const name = text('step', { n: step })
  label($('tick'), name)
  $('tick').setAttribute('aria-valuetext', name)
  put($('step'), String(step).padStart(2, '0') + ' / 12')
  $('prev').setAttribute('aria-disabled', String(step === 1))
  const done = step === trip.length
  icon($('next'), done ? 'reset' : 'next')
  label($('next'), text(done ? 'restart' : 'next'))
  fit()
}
const update = install({
  read, write, draw,
  translate: () => fill('method', methods, text),
  links: () => ({ pair: [fixture()] }),
  inspect: () => ({
    step, view, method, wide, picked, case: fixture(),
    match: picked === null ? null : frame().target === picked,
    call: $('signal').textContent, order: $('order').dataset.report,
  }),
})
function move(n) {
  if (n < 1 || n === step) return
  step = n > trip.length ? 1 : n
  picked = null
  update()
}
$('prev').onclick = () => move(step - 1)
$('next').onclick = () => move(step + 1)
$('tick').oninput = (event) => move(Number(event.target.value))
$('size').onclick = () => { wide = !wide; update() }
$('method').onchange = () => { method = $('method').value; update() }
$('toggle').onclick = () => { method = method === 'sign' ? 'raw' : 'sign'; update() }
for (const k of ['map', 'view']) $(k).onclick = () => { view = k; update() }
window.addEventListener('resize', fit)
