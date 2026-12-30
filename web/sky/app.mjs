import { firstTick, lastTick, fits } from './rig.mjs'
import { share, restore, initial, underCover, solve, clamp, photoStatus } from './scope.mjs'
import { pictures, viewfinder, thumbnail } from './view.mjs'

const lexicon = __SKY__
const site = 'https://dlcksghl159.github.io/realism-lab/'
const $ = (id) => document.getElementById(id)
const all = (q) => Array.from(document.querySelectorAll(q))
const set = (id, text) => ($(id).textContent = text)
const languages = Object.keys(lexicon)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const finder = $('finder')
const range = $('time')
let { lang, settings: s } = restore(location.hash, languages)
let trace = solve(s),
  words = lexicon[lang],
  images,
  screen
let aiming = false,
  running = false,
  mode = '',
  startTime = 0,
  origin = 0,
  elapsed = 0,
  anim = 0,
  drag = null,
  notifier
const tr = (key, fields = {}) => words[key].replace(/\{(\w+)\}/g, (_, k) => fields[k])
const label = (el, value) => {
  el.setAttribute('aria-label', value)
  el.title = value
}
function showToast(message) {
  clearTimeout(notifier)
  set('notice', message)
  $('notice').hidden = false
  notifier = setTimeout(() => ($('notice').hidden = true), 2600)
}
function record() {
  const hash = share(lang, s)
  if (location.hash !== hash)
    try {
      history.replaceState(null, '', hash)
    } catch {}
}
function localize() {
  words = lexicon[lang]
  document.documentElement.lang = lang
  document.title = tr('title') + ' · Realism Lab'
  $('home').href = site + (lang === 'en' ? '' : 'index.' + lang + '.html')
  $('lang').value = lang
  label($('lang'), tr('language'))
  for (const el of all('[data-t]')) el.textContent = tr(el.dataset.t)
  for (const el of all('[data-a]')) label(el, tr(el.dataset.a))
  $('finder').removeAttribute('title')
}
function wordEdit(bit) {
  const i = Number(bit)
  return s.word.slice(0, i) + (s.word[i] === '1' ? '0' : '1') + s.word.slice(i + 1)
}
const pct = (value) =>
  new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 }).format(value)
function settingsView() {
  for (const el of all('[data-f]')) {
    const i = Number(el.dataset.f)
    el.setAttribute('aria-pressed', i === s.flight)
    if (images) thumbnail(el.querySelector('canvas'), images.atlas, i, 3)
  }
  for (const el of all('[data-edit]')) el.setAttribute('aria-pressed', s.edit === el.dataset.edit)
  for (const el of all('[data-bit]')) {
    el.disabled = s.edit === 'manual' && ['0', '3'].includes(el.dataset.bit)
    el.setAttribute('aria-checked', !el.disabled && s.word[+el.dataset.bit] === '1')
  }
  $('roof').setAttribute('aria-checked', s.roof)
  $('guides').setAttribute('aria-pressed', s.guides)
  $('delay').value = String(s.delay)
  const { result, absent } = trace
  const status = photoStatus(trace, s.roof)
  set(
    'effect',
    tr(
      result.target < 0
        ? 'free'
        : s.edit === 'manual'
          ? 'held'
          : s.word[0] === '0'
            ? 'single'
            : s.edit === 'blend'
              ? 'shared'
              : 'locked',
    ),
  )
  set('result', tr(status))
  set('smallResult', tr('photo') + ' · ' + tr(status))
  $('result').dataset.ok = String(status === 'center')
  if (images) thumbnail($('stamp'), images.atlas, s.flight, result.target)
  $('stamp').hidden = result.target < 0
  set(
    'coords',
    result.sx == null ? tr('clear') : tr('coords', { x: pct(result.sx), y: pct(result.sy) }),
  )
  set('lost', result.lost + ' / ' + absent.length)
  $('strip').replaceChildren(
    ...absent.map((lost) => {
      const p = document.createElement('i')
      if (lost) p.className = 'miss'
      return p
    }),
  )
  range.parentElement.style.setProperty('--snap', pctRaw(s.delay))
  range.parentElement.style.setProperty(
    '--trim',
    0.5 - (s.delay - firstTick) / (lastTick - firstTick) + 'rem',
  )
  label($('atMark'), tr('mark') + ' · 0 ms')
  label($('atPhoto'), tr('photo') + ' · ' + Math.round((s.delay / 60) * 1000) + ' ms')
}
function pctRaw(tick) {
  return ((tick - firstTick) * 100) / (lastTick - firstTick) + '%'
}
function show(frame = trace.at(s.tick), size) {
  if (!screen) return
  const natural = clamp(
    finder.getBoundingClientRect().width * Math.max(1.45, devicePixelRatio),
    768,
    1920,
  )
  screen.draw(frame, s.flight, s.roof, size ?? natural)
  $('fallback').hidden = !screen.lite
  const p = frame.projected[frame.target]
  $('guideBox').hidden = !s.guides
  const tagged = s.guides && frame.live && fits(p)
  $('pointer').hidden = !tagged
  if (tagged) {
    $('pointer').style.left = p.x * 100 + '%'
    $('pointer').style.top = p.y * 100 + '%'
  }
  const ms = Math.round((frame.tick * 1000) / 60)
  const time = tr('time', { ms: (ms > 0 ? '+' : '') + ms })
  set('position', aiming ? tr('aiming') : frame.tick === 0 ? tr('markTime') : time)
  $('position').hidden = !s.guides
  range.value = frame.tick
  range.parentElement.style.setProperty('--progress', pctRaw(frame.tick))
  range.setAttribute(
    'aria-valuetext',
    tr('at', { n: frame.tick - firstTick + 1, total: lastTick - firstTick + 1 }) + ' · ' + time,
  )
  document.body.dataset.view = screen.lite ? 'diagram' : 'town'
}
function controls() {
  label($('ride'), tr(running ? 'pause' : 'play'))
  $('ride')
    .querySelector('use')
    .setAttribute('href', running ? '#pause' : '#play')
}
function stop() {
  cancelAnimationFrame(anim)
  running = false
  mode = ''
  controls()
}
function seek(tick) {
  stop()
  aiming = false
  drag = null
  s.tick = clamp(tick, firstTick, lastTick)
  show()
  record()
}
function change(next, options = {}) {
  stop()
  drag = null
  aiming = false
  s = next
  if (!options.keep) s.tick = s.delay
  trace = solve(s)
  settingsView()
  show()
  record()
}
function hand() {
  const { yaw, pitch } = s.edit === 'manual' ? s : trace.at(s.tick).view
  return {
    yaw: clamp(Math.round(yaw * 10) / 10, -38, 42),
    pitch: clamp(Math.round(pitch * 10) / 10, -32, 32),
  }
}
function aim(x, y) {
  if (!screen) return
  stop()
  aiming = !!drag
  s.edit = 'manual'
  s.yaw = clamp(Math.round(10 * x) / 10, -38, 42)
  s.pitch = clamp(Math.round(10 * y) / 10, -32, 32)
  s.tick = s.delay
  trace = solve(s)
  settingsView()
  show()
}

function finish() {
  stop()
  show()
  record()
}
function advance(ms) {
  if (!running) return
  elapsed = ms
  const limit = mode === 'shot' ? s.delay : lastTick
  const tick = Math.min(limit, origin + Math.floor(ms * 0.015 + 0.000001))
  if (tick !== s.tick) {
    s.tick = tick
    show()
  }
  if (tick >= limit) finish()
}
function run(t) {
  if (!running) return
  advance(Math.max(elapsed, t - startTime))
  if (running) anim = requestAnimationFrame(run)
}
function begin(action) {
  if (!screen) return
  if (action === 'ride' && running) {
    finish()
    return
  }
  $('notice').hidden = true
  stop()
  drag = null
  aiming = false
  const shot = action === 'shot'
  if (shot && reduced.matches) {
    seek(s.delay)
    showToast('✓ ' + tr('photo') + ' · ' + tr(photoStatus(trace, s.roof)))
    return
  }
  if (shot || s.tick === lastTick || s.tick === s.delay) s.tick = firstTick
  origin = s.tick
  elapsed = 0
  mode = action
  running = true
  controls()
  show()
  startTime = performance.now()
  anim = requestAnimationFrame(run)
}

function release(e) {
  if (!drag || e.pointerId !== drag.id) return
  drag = null
  aiming = false
  show()
  record()
}
finder.addEventListener('pointerdown', (e) => {
  if (!screen || drag || !e.isPrimary || e.button !== 0) return
  const rect = finder.getBoundingClientRect()
  finder.focus({ preventScroll: true })
  finder.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ...hand(), w: rect.width, h: rect.height }
})
finder.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (Math.abs(dx) + Math.abs(dy) > 2 || aiming)
    aim(drag.yaw - (60 * dx) / drag.w, drag.pitch + (34 * dy) / drag.h)
})
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  finder.addEventListener(event, release)
finder.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const delta = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
  if (delta) {
    const step = e.shiftKey ? 0.5 : 2
    const { yaw, pitch } = hand()
    aim(yaw + step * delta[0], pitch + step * delta[1])
    record()
  } else if (e.code === 'Space') {
    if (!e.repeat) begin('shot')
  } else if (e.code === 'KeyP') {
    if (!e.repeat) begin('ride')
  } else if (e.key === '0') change({ ...s, yaw: 0, pitch: 0 })
  else return
  e.preventDefault()
})
for (const el of all('[data-f]')) el.onclick = () => change({ ...s, flight: Number(el.dataset.f) })
for (const el of all('[data-edit]'))
  el.onclick = () => {
    const edit = el.dataset.edit
    const pose = edit === 'manual' ? hand() : s.edit === 'manual' ? { yaw: 0, pitch: 0 } : {}
    change({ ...s, ...pose, edit })
  }
for (const el of all('[data-bit]')) el.onclick = () => change({ ...s, word: wordEdit(el.dataset.bit) })
$('delay').onchange = () => change({ ...s, delay: Number($('delay').value) })
$('roof').onclick = () => change({ ...s, roof: !s.roof })
$('guides').onclick = () => {
  s.guides = !s.guides
  $('guides').setAttribute('aria-pressed', s.guides)
  show()
  record()
}
$('reset').onclick = () => change(initial())
function example(example) {
  change(example)
  finder.scrollIntoView({ block: 'nearest' })
  finder.focus({ preventScroll: true })
}
$('presetA').onclick = () => example(initial())
$('presetB').onclick = () => example(underCover())
$('ride').onclick = () => begin('ride')
$('shoot').onclick = () => begin('shot')
$('atMark').onclick = () => seek(0)
$('atPhoto').onclick = () => seek(s.delay)
range.oninput = () => seek(+range.value)
$('how').onclick = () => {
  if (running) finish()
  $('manual').showModal()
  $('manual').scrollTop = 0
}
$('dismiss').onclick = () => $('manual').close()
for (const code of languages) $('lang').add(new Option(lexicon[code].name, code))
$('lang').onchange = () => {
  lang = $('lang').value
  localize()
  controls()
  settingsView()
  show()
  record()
}
$('copy').onclick = async () => {
  const url = site + 'sky/' + share(lang, aiming ? { ...s, tick: s.delay } : s)
  try {
    await navigator.clipboard.writeText(url)
    showToast(tr('copied'))
  } catch {
    window.prompt(tr('copyHelp'), url)
  }
}
$('save').onclick = () => {
  if (!screen) return
  seek(s.delay)
  try {
    show(trace.photo, 1920)
    const canvas = screen.image
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    if (!a.href.startsWith('data:image/png;')) throw Error()
    a.download =
      'kites-' + (s.flight + 1) + '-' + s.word + '-' + s.edit + (s.roof ? '-long' : '-short') + '.png'
    document.body.append(a)
    a.click()
    a.remove()
    showToast(tr('saved'))
  } catch {
    showToast(tr('retry'))
  } finally {
    show()
  }
}
window.addEventListener('hashchange', () => {
  const next = restore(location.hash, languages)
  lang = next.lang
  localize()
  change(next.settings, { keep: true })
})
window.addEventListener('blur', () => {
  drag = null
  aiming = false
  if (running) finish()
  else {
    show()
    record()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) finish()
})
reduced.addEventListener('change', () => {
  if (reduced.matches && running) seek(s.delay)
})

window.render_game_to_text = () => {
  const frame = trace.at(s.tick)
  return JSON.stringify({
    ready: !!screen,
    lang,
    settings: { ...s },
    view: document.body.dataset.view,
    aiming,
    running,
    mode,
    time: '60 ticks per second, mark at tick 0. Replay runs at quarter speed.',
    axes: 'World metres, +x right, +y up, +z along the track. Projected positions as fractions from the top left, +v down.',
    eye: frame.view.eye,
    yaw: frame.view.yaw,
    pitch: frame.view.pitch,
    kites: frame.projected.map((p) => (p ? [p.x, p.y, p.depth] : null)),
    exposure: trace.result,
    outcome: photoStatus(trace, s.roof),
    photoTick: s.delay,
    absent: trace.absent,
    position: frame.tick,
  })
}
window.advanceTime = (ms) => {
  if (!Number.isFinite(ms) || ms < 0) return
  if (running) {
    advance(elapsed + ms)
    startTime = performance.now() - elapsed
  }
}

async function boot() {
  localize()
  controls()
  settingsView()
  images = await pictures()
  screen = viewfinder({
    main: $('bay'),
    backup: $('overlay'),
    images,
    initial: s.roof,
    onChange: () => show(),
  })
  $('wait').hidden = true
  new ResizeObserver(() => show()).observe(finder)
  settingsView()
  show()
  if (document.readyState !== 'loading') record()
  else document.addEventListener('DOMContentLoaded', record, { once: true })
}
boot().catch((error) => {
  console.error(error)
  document.body.dataset.view = 'failed'
  set('wait', tr('failed'))
  $('wait').hidden = false
})
