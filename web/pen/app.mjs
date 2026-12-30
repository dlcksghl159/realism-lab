import { oval, rate, clamp } from './model.mjs'
import { painter } from './plate.mjs'
import { compare } from './inset.mjs'

const catalog = __PEN_WORDS__
const $ = (id) => document.getElementById(id)
const text = (key, values = {}) => catalog[lang][key].replace(/\{(\w+)\}/g, (_, id) => values[id])
const site = 'https://dlcksghl159.github.io/realism-lab/'
const panels = ['first', 'second']
const layer = panels.map((id, i) => painter($(id), i))
for (const code of Object.keys(catalog)) $('lang').add(new Option(catalog[code].name, code))
let lang = 'en',
  time = 0.25,
  slow = true,
  playing = false,
  model,
  strokes,
  frame = 0,
  then,
  copyTimer,
  copyToken = 0
const msec = (value, digits = 2) => (value * 1000).toFixed(digits)
const view = () =>
  [
    lang,
    model.yaw,
    Number(msec(time, 6)),
    Number(!model.parallel),
    Number($('smooth').checked),
    Number(slow),
    ...(!$('inset').hidden || !$('explain').hidden
      ? [Number(!$('inset').hidden), Number(!$('explain').hidden)]
      : []),
  ].join('/')
const link = () => site + 'pen/#' + view()
const labels = (id, label) => {
  const e = $(id)
  e.setAttribute('aria-label', label)
  e.title = label
}
function translate() {
  document.documentElement.lang = lang
  $('lang').value = lang
  $('home').href = site + (lang === 'en' ? '' : 'index.' + lang + '.html')
  document.title = text('title') + ' · Realism Lab'
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = text(e.dataset.t)
  for (const e of document.querySelectorAll('[data-label]')) labels(e.id, text(e.dataset.label))
}
function load() {
  pause()
  const [tag, yaw, ms, lens, smooth, speed, inset, notes] = location.hash.slice(1).split('/')
  lang = Object.hasOwn(catalog, tag) ? tag : 'en'
  $('angle').value = /^-?\d{1,2}$/.test(yaw) ? clamp(Number(yaw), -60, 60) : 60
  $('lens').checked = lens !== '0'
  $('smooth').checked = smooth !== '0'
  time = /^\d{1,4}(\.\d{1,6})?$/.test(ms) ? clamp(Number(ms) / 1000, 0, 1) : 0.25
  slow = speed !== '0'
  $('inset').hidden = inset !== '1'
  $('explain').hidden = notes !== '1'
  $('magnify').setAttribute('aria-expanded', inset === '1')
  $('info').setAttribute('aria-expanded', notes === '1')
  translate()
  refresh()
  if (inset === '1') requestAnimationFrame(() => $('inset').scrollIntoView({ block: 'nearest' }))
}
function cancelCopy() {
  copyToken++
  clearTimeout(copyTimer)
  $('copy').hidden = true
  $('share').querySelector('span').textContent = text('share')
}
function transport() {
  labels('play', text(playing ? 'pause' : time === 1 ? 'replay' : 'play'))
  $('play')
    .querySelector('use')
    .setAttribute('href', playing ? '#hold' : '#go')
  $('speed').textContent = slow ? '¼×' : '1×'
  $('speed').setAttribute('aria-pressed', slow)
}
function draw() {
  $('elapsed').textContent = msec(time) + ' ms'
  $('time').value = msec(time)
  $('time').setAttribute('aria-valuetext', $('elapsed').textContent)
  document.querySelector('.ruler').style.setProperty('--t', time * 100 + '%')
  $('back').disabled = time === 0
  $('step').disabled = time === 1
  for (const [i, paint] of layer.entries()) {
    paint(model, strokes[i], time, $('smooth').checked)
    $(panels[i]).setAttribute(
      'aria-label',
      text('alt', { id: i ? 'B' : 'A', now: msec(time), cue: msec(model.cue[i]) }),
    )
  }
}
function refresh() {
  cancelCopy()
  const yaw = Number($('angle').value),
    parallel = !$('lens').checked,
    smooth = $('smooth').checked
  if (!model || model.yaw !== yaw || model.parallel !== parallel || strokes[0].fine !== smooth) {
    model = oval(yaw, parallel)
    strokes = [0, 1].map((i) => ({ ...model.run(i, smooth), fine: smooth }))
  }
  for (const [i, id] of ['a', 'b'].entries()) {
    const t = msec(model.cue[i])
    $(id).querySelector('span').textContent = t + ' ms'
    labels(id, text('jump', { id: id.toUpperCase(), t }))
  }
  compare(model, text)
  const diff = model.cue[1] - 0.25
  $('verdict').textContent = text(diff < 0 ? 'early' : diff > 0 ? 'late' : 'even', {
    d: msec(Math.abs(diff)),
  })
  $('segments').textContent = text('counts', {
    a: strokes[0].ink.length - 1,
    b: strokes[1].ink.length - 1,
  })
  $('degrees').textContent = (yaw > 0 ? '+' : yaw < 0 ? '−' : '') + Math.abs(yaw) + '°'
  $('angle').setAttribute('aria-valuetext', $('degrees').textContent)
  document.querySelector('.ruler').style.setProperty('--cue', model.cue[1] * 100 + '%')
  transport()
  draw()
}
function pause() {
  if (!playing) return
  playing = false
  cancelAnimationFrame(frame)
  transport()
}
function seek(t) {
  pause()
  cancelCopy()
  time = clamp(t, 0, 1)
  transport()
  draw()
}
function step(sign) {
  const u = time * rate
  seek((sign < 0 ? Math.ceil(u - 1e-7) - 1 : Math.floor(u + 1e-7) + 1) / rate)
}
function tick(timestamp) {
  if (!playing) return
  time = Math.min(1, time + Math.max(0, timestamp - then) / (slow ? 4000 : 1000))
  then = timestamp
  draw()
  if (time === 1) pause()
  else frame = requestAnimationFrame(tick)
}
function toggle() {
  if (playing) return pause()
  cancelCopy()
  if (time === 1) time = 0
  then = performance.now()
  playing = true
  transport()
  frame = requestAnimationFrame(tick)
}
$('play').onclick = toggle
$('back').onclick = () => step(-1)
$('step').onclick = () => step(1)
$('speed').onclick = () => {
  slow = !slow
  cancelCopy()
  transport()
}
$('a').onclick = () => seek(model.cue[0])
$('b').onclick = () => seek(model.cue[1])
$('time').oninput = (e) => seek(Number(e.target.value) / 1000)
$('lang').onchange = (e) => {
  lang = e.target.value
  translate()
  refresh()
}
$('angle').oninput =
  $('smooth').onchange =
  $('lens').onchange =
    () => {
      pause()
      refresh()
    }
$('flip-view').onclick = () => {
  pause()
  $('angle').value = -Number($('angle').value)
  refresh()
}
$('reset-view').onclick = () => {
  pause()
  time = 0.25
  slow = true
  $('angle').value = 60
  $('lens').checked = $('smooth').checked = true
  refresh()
}
$('magnify').onclick = () => {
  pause()
  cancelCopy()
  const area = $('inset')
  area.hidden = !area.hidden
  $('magnify').setAttribute('aria-expanded', !area.hidden)
  if (!area.hidden) area.scrollIntoView({ block: 'nearest' })
}
$('info').onclick = () => {
  pause()
  cancelCopy()
  $('explain').hidden = !$('explain').hidden
  $('info').setAttribute('aria-expanded', !$('explain').hidden)
}
$('share').onclick = async () => {
  pause()
  cancelCopy()
  const token = copyToken,
    url = link()
  try {
    await navigator.clipboard.writeText(url)
    if (token !== copyToken) return
    $('share').querySelector('span').textContent = text('copied')
    copyTimer = setTimeout(cancelCopy, 2200)
  } catch {
    if (token !== copyToken) return
    const field = $('copy')
    field.hidden = false
    field.value = url
    field.focus()
    field.select()
  }
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('explain').hidden) {
    $('info').click()
    $('info').focus()
    return
  }
  if (e.target !== document.body || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === ' ') toggle()
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') step(e.key === 'ArrowLeft' ? -1 : 1)
  else return
  e.preventDefault()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
addEventListener('hashchange', load)
load()
new ResizeObserver(draw).observe(document.querySelector('.duet'))
addEventListener('resize', draw)
window.render_game_to_text = () =>
  JSON.stringify({
    lang,
    time,
    playing,
    slow,
    yaw: model.yaw,
    parallel: model.parallel,
    smooth: $('smooth').checked,
    cue: model.cue,
    edges: strokes.map((stroke) => stroke.ink.length - 1),
    units:
      'seconds and degrees. Screen coordinates at reference scale from board origin, x right, y down.',
    nib: [0, 1].map((i) => model.point(model.phase(time, i))),
    target: model.project(0, 0.17),
    link: link(),
  })
window.advanceTime = (ms) => {
  if (Number.isFinite(ms)) seek(time + ms / (slow ? 4000 : 1000))
}
