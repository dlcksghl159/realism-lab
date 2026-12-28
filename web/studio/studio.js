import peaks from './peaks.json'
import { orbit } from './orbit.js'
const $ = (id) => document.getElementById(id)
const query = (k) => [...document.querySelectorAll(k)]
const labels = { exchange: 'Duel', heron: 'Heron', ember: 'Ember' }
const scenes = [
  ['Raise the guard', 154, 0],
  ['Between ticks', 154.5, 0],
  ['First parry', 183, 1],
  ['Return cut', 211, 0],
  ['Sidestep', 497, 0],
  ['Shoulder', 527, 0],
  ['Last guard', 737, 0],
  ['Last parry', 766, 1],
  ['Finish', 794, 0],
]
const poses = [60, 22, 24, 89, 65, 13, 61, 31, 82]
const state = { tag: 'exchange', i: 0, mode: 0, side: 0, step: 1232, shadows: true }
let reader,
  playing = false,
  previous = 0,
  cursor = 0,
  raf = 0,
  active = null,
  backup
const range = $('time')
const canvas = $('model')
const camera = orbit(canvas, refresh)
const duration = () => reader.clips[state.i].end * 8
const format = (n) => Number(n).toLocaleString('en-US')
const seconds = (n) => (n / 960).toFixed(3) + ' s'
function press(key, match) {
  for (const button of query('[data-' + key + ']'))
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(match)))
}
function place(el, x, y) {
  el.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
}
let target
function display({ error, reference, sample, target: middle }) {
  target = middle
  const box = $('overlay')
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  box.hidden = !$('showTips').checked
  box.style.visibility = $('showTips').checked && sample[2] && reference[2] ? 'visible' : 'hidden'
  const x = sample[0] * w,
    y = sample[1] * h,
    u = reference[0] * w,
    v = reference[1] * h
  place($('truth'), u, v)
  place($('pin'), x, y)
  for (const [k, value] of Object.entries({ x1: x, y1: y, x2: u, y2: v }))
    $('cord').setAttribute(k, value)
  $('locate').classList.toggle(
    'outside',
    !playing &&
      $('showTips').checked &&
      [sample, reference].some(([x, y, on]) => !on || x < 0.03 || x > 0.97 || y < 0.04 || y > 0.96),
  )
  const digits = error >= 10 ? 1 : 2
  const value = error < 0.005 ? '<0.01' : error.toFixed(digits)
  if ($('error').textContent !== value) $('error').textContent = value
  const span = duration()
  range.value = String(state.step)
  range.setAttribute('aria-valuetext', seconds(state.step) + ', tick ' + state.step / 8)
  $('mark').style.left = (100 * state.step) / span + '%'
  range.style.setProperty('--done', (100 * state.step) / span + '%')
  $('now').textContent = seconds(state.step)
  $('prev').disabled = state.step === 0
  $('next').disabled = state.step === span
  if (state.tag === 'exchange') {
    const k = scenes.findIndex(([, t]) => state.step === t * 8)
    if ($('clip').value !== String(k)) $('clip').value = String(k)
  }
}
function paint() {
  if (!reader || $('bench').hidden || active) return
  display(reader.draw(state, camera.view(state.side)))
}
function loop(now) {
  raf = 0
  if (playing && reader) {
    if (previous) cursor += Math.max(0, now - previous) * 0.96 * Number($('speed').value)
    previous = now
    const max = duration()
    if (cursor >= max) {
      if ($('loop').checked) cursor %= max
      else {
        cursor = max
        pause()
      }
    }
    state.step = Math.round(cursor)
  }
  paint()
  if (playing) refresh()
}
function refresh() {
  if (!raf) raf = requestAnimationFrame(loop)
}
function setRun(on) {
  playing = on
  const label = on ? 'Pause' : 'Play'
  $('run').setAttribute('aria-label', label)
  $('run')
    .querySelector('use')
    .setAttribute('href', on ? '#stop' : '#p')
}
function pause() {
  previous = 0
  setRun(false)
}
function play() {
  if (!reader || active || $('bench').hidden) return
  if (playing) {
    pause()
    return
  }
  previous = 0
  camera.release()
  cursor = state.step >= duration() ? 0 : state.step
  setRun(true)
  refresh()
}
function seek(step) {
  pause()
  state.step = Math.max(0, Math.min(step, duration()))
  refresh()
}
function peak() {
  return peaks[state.tag + '-' + state.i + '-' + state.side]
}
function chart() {
  const modes = peak(),
    current = modes[state.mode]
  const top = Math.max(...modes.map((m) => m.peak))
  const shape = current.bars
    .map((v, i) => 'M' + (2 * i + 1) + ' 100v-' + ((((100 * v) / 255) * current.peak) / top).toFixed(3))
    .join('')
  $('bars').setAttribute('d', shape)
  $('plot').title = 'Maximum of ' + top.toFixed(2) + ' mm across modes'
  $('maximum').textContent = current.peak.toFixed(current.peak >= 10 ? 1 : 2) + ' mm'
}
$('peak').onclick = () => {
  seek(peak()[state.mode].at)
  paint()
  camera.locate(target)
  canvas.scrollIntoView({ block: 'nearest' })
}
function setRates() {
  chart()
  press('mode', state.mode)
  press('id', state.tag)
  const clip = reader.clips[state.i]
  $('keys').textContent = format(clip.counts[state.mode]) + ' keys'
  $('bench').dataset.fit = String(state.mode === 2)
  $('reason').textContent = [
    'One key every four game ticks. Switch to Fitted and watch the diamond move toward the ring.',
    'One key per game tick. Scrub between ticks to see how a rotating chain can miss its path.',
    'Extra keys catch fast turns. Longer gaps save space in a held pose. Compare with 30 Hz.',
  ][state.mode]
  $('of').textContent = '/ ' + seconds(duration())
  range.max = String(duration())
  refresh()
}
function choose(k) {
  if (k < 0) return
  camera.release()
  if (state.tag === 'exchange') {
    const [, t, side] = scenes[k]
    state.side = side
    $('side').value = String(side)
    seek(t * 8)
  } else {
    state.i = k
    seek(poses[k] * 8)
    $('loop').checked = !k
  }
  setRates()
}
function setup(tag) {
  const solo = tag !== 'exchange'
  $('opening').hidden = true
  $('bench').hidden = false
  $('bench').dataset.solo = String(solo)
  state.tag = tag
  state.i = 0
  state.side = 0
  state.mode = solo ? 2 : 0
  $('hint').hidden = false
  $('pick').hidden = solo
  $('animLabel').textContent = solo ? 'Clip' : 'Moment'
  $('count').textContent = solo ? '35 joints · 9 clips' : '70 joints · 1 clip'
  $('clip').replaceChildren()
  if (!solo) {
    const option = new Option('Free scrub', '-1')
    option.disabled = true
    $('clip').add(option)
  }
  const choices = solo ? reader.clips.map((c) => c.name) : scenes.map((r) => r[0])
  choices.forEach((name, i) => $('clip').add(new Option(name, String(i))))
  $('clip').value = '0'
  $('loop').checked = solo
  $('ticks').replaceChildren()
  if (!solo)
    for (const [, t] of scenes) {
      const pin = document.createElement('i')
      pin.style.left = (100 * t) / 794 + '%'
      $('ticks').append(pin)
    }
  camera.reset('action', solo)
  choose(0)
}

async function fetchAsset(url, signal) {
  const data = await fetch(url, { signal })
  if (!data.ok) throw Error('Could not read ' + url)
  return data.arrayBuffer()
}
function entry() {
  pause()
  reader?.dispose()
  reader = undefined
  $('bench').hidden = true
  $('opening').hidden = false
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  $('open').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}
function showProgress(show) {
  for (const node of [document.querySelector('header'), $('opening'), $('bench')]) node.inert = show
  $('loading').hidden = !show
  if (show) $('cancel').focus({ preventScroll: true })
}
let tips
async function load(tag, at = null) {
  if (active || (reader && state.tag === tag)) return
  pause()
  const controller = new AbortController()
  active = controller
  const { signal } = controller
  backup = document.activeElement
  $('wait').textContent = 'Loading ' + labels[tag]
  $('more').textContent = 'Reading the model and reference points…'
  $('cancel').textContent = 'Cancel'
  showProgress(true)
  try {
    const [module, bytes, reference] = await Promise.all([
      import('./reader.js'),
      fetchAsset('models/' + tag + '.glb', signal),
      tips || fetchAsset('tips.bin', signal),
    ])
    if (signal.aborted) return
    tips = reference
    $('more').textContent = 'Preparing the lights and skeleton…'
    reader?.dispose()
    reader = undefined
    const hold = await module.create(tag, bytes, tips, canvas, signal)
    if (signal.aborted) {
      hold.dispose()
      return
    }
    reader = hold
    setup(tag)
    if (at) {
      state.side = at.side
      state.mode = at.mode
      state.i = at.index
      state.step = at.step
      $('side').value = String(at.side)
      if (tag !== 'exchange') $('clip').value = String(at.index)
      $('loop').checked = tag !== 'exchange' && !at.index
      setRates()
    }
    active = null
    paint()
    showProgress(false)
    canvas.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  } catch (e) {
    if (signal.aborted) return
    console.warn(e)
    active = null
    $('wait').textContent = 'Could not open the viewer'
    $('more').textContent =
      'Check your connection and WebGL 2 support. The Models menu also offers direct downloads.'
    $('cancel').textContent = 'Back'
    entry()
  }
}
function back() {
  active?.abort()
  active = null
  showProgress(false)
  if (!reader) entry()
  else backup?.focus({ preventScroll: true })
}
$('cancel').onclick = back
$('open').onclick = () => load('exchange')
$('leave').onclick = entry
$('run').onclick = play
$('prev').onclick = () => seek(state.step - 8)
$('next').onclick = () => seek(state.step + 8)
range.oninput = () => seek(Number(range.value))
$('clip').onchange = (e) => choose(Number(e.target.value))
$('locate').onclick = () => {
  if (target) {
    pause()
    camera.locate(target)
  }
}
$('side').onchange = (e) => {
  camera.release()
  state.side = Number(e.target.value)
  chart()
  refresh()
}
$('showTips').onchange = refresh
$('shade').onchange = (e) => {
  state.shadows = e.target.checked
  refresh()
}
for (const el of query('[data-dialog]'))
  el.onclick = () => {
    pause()
    $(el.dataset.dialog).showModal()
  }
for (const el of query('[data-id]')) el.onclick = () => load(el.dataset.id)
for (const el of query('[data-mode]'))
  el.onclick = () => {
    state.mode = Number(el.dataset.mode)
    setRates()
  }
document.addEventListener('keydown', (e) => {
  if (!$('loading').hidden && e.key === 'Escape') back()
  if (document.querySelector('dialog[open]') || !reader || active) return
  if (e.key === 'Escape') pause()
  if (e.code === 'Space' && e.target === canvas && !e.repeat) {
    e.preventDefault()
    play()
  }
})
new ResizeObserver(refresh).observe($('viewport'))
window.addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  if (!reader) return
  entry()
  $('wait').textContent = '3D view interrupted'
  $('more').textContent = 'Close other graphics applications and try again.'
  $('cancel').textContent = 'Back'
  showProgress(true)
})
const modes = ['30', '120', 'fit']
$('link').onclick = () => {
  pause()
  const { tag, i, side, mode, step } = state
  const url = new URL(location.href)
  url.search = ''
  url.hash = [tag, i, side, modes[mode], step / 8].join('/')
  $('url').value = url.href
  $('copied').textContent = ''
  $('share').showModal()
  $('url').select()
}
$('url').onclick = () => $('url').select()
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('url').value)
    $('copied').textContent = 'Copied'
  } catch {
    $('url').select()
    $('copied').textContent = 'Select and copy the link'
  }
}
function bookmark() {
  const m = /^#(exchange|heron|ember)\/([0-8])\/([01])\/(30|120|fit)\/(\d{1,3}(?:\.\d{1,3})?)$/.exec(
    location.hash,
  )
  if (!m) return
  const [, tag, i, j, f, time] = m
  const index = Number(i),
    side = Number(j),
    step = Number(time) * 8
  const data = peaks[tag + '-' + index + '-' + side]
  if (!data || !Number.isInteger(step) || step > data[0].duration) return
  load(tag, { index, side, mode: modes.indexOf(f), step })
}
bookmark()
