import { createTable } from '../table/table.mjs'
import { createPlayer, makeClip } from '../audio/sound.mjs'
import {
  duration, middle, span, sounds, cues, sides, guesses,
  pictureOf, soundOf, peaks, routeFrom, routeOf,
} from './clip.mjs'

const words = __CHIME__
const languages = Object.keys(words)
const address = 'https://dlcksghl159.github.io/realism-lab/chime/'
const $ = (id) => document.getElementById(id)
const group = (key) => Array.from(document.querySelectorAll('[data-' + key + ']'))
const set = (id, v) => {
  if ($(id).textContent !== v) $(id).textContent = v
}
const label = (x, text) => x.setAttribute('aria-label', text)
const tip = (x, text) => {
  label(x, text)
  x.title = text
}
const icon = (el, value) => el.querySelector('use').setAttribute('href', '#i-' + value)
const press = (el, match) => el.setAttribute('aria-pressed', String(match))
const select = (key, value) => {
  for (const el of group(key)) press(el, el.dataset[key] === String(value))
}
const visible = (el, show) => el.toggleAttribute('hidden', !show)
const clamp = (t) => Math.max(0, Math.min(duration, t))
const board = createTable($('art'))
const player = createPlayer({ lead: .08, timeout: 1800 })
const points = board.sample({ lanes: [{}], duration: duration / 1000 }).lanes[0]
const anchors = Object.fromEntries(['contact', 'overlap', 'separation'].map((k) => [k, Math.round(points[k] * 1000)]))

let s, messages, number
let scene, shot = '', rate = 48000, clip, mix = '', buffered = false
let run = null, raf = 0, soundStatus = ''
let answers = {}, completed = false, picked = null
let draws = null
let flash = 0, pendingLink = 0, credits = 10, checkedAt = performance.now()
const follow = () => s.mode === 'follow'
const hasCue = () => cues.includes(s.condition)
const covered = () => follow() && s.closed && s.time === duration
const paired = () => s.condition === 'silent' ? 'short' : 'gap'
const title = (key) => {
  if (s.signal === 'tone') key = ({ short: 'beep', gap: 'toneGap', steady: 'toneBed' })[key] || key
  return messages[key]
}
const t = (key, args = {}) => messages[key].replace(/\{(\w+)\}/g, (_, k) => String(args[k]))
const ms = (v) => t('stamp', { t: v })
const edgeText = () => s.offset === 0 ? t('exact') : t(s.offset < 0 ? 'early' : 'late', { t: ms(Math.abs(s.offset)) })
function translate() {
  messages = words[s.locale]
  number = new Intl.NumberFormat(s.locale, { useGrouping: false, maximumFractionDigits: 3 })
  document.documentElement.lang = s.locale
  document.title = t('title') + ' · Realism Lab'
  document.querySelector('meta[name="description"]').content = t('description')
  $('lang').value = s.locale
  for (const el of group('t')) el.textContent = t(el.dataset.t)
  for (const el of group('label')) label(el, t(el.dataset.label))
  for (const el of group('tip')) tip(el, t(el.dataset.tip))
  set('announce', '')
  wide()
}

function openPage() {
  halt()
  s = routeFrom(location.hash, languages)
  translate()
  clearAnswers()
  soundStatus = ''
  buffered = false
  rate = 48000
  refresh()
}

function clearShare() {
  clearTimeout(flash)
  set('copied', '')
  $('url').hidden = true
  icon($('copy'), 'link')
}
function remember(later = false) {
  const hash = routeOf(s)
  const previous = location.hash
  const link = address + hash
  if ($('url').value !== link) {
    $('url').value = link
    clearShare()
  }
  clearTimeout(pendingLink)
  // A held key or a slider can outrun a browser's history write budget.
  // The explicit copy action above always has the latest complete link.
  const commit = () => {
    if (location.hash === previous && previous !== hash) {
      const now = performance.now()
      credits = Math.min(10, credits + (now - checkedAt) / 400)
      checkedAt = now
      if (credits < 1) {
        pendingLink = setTimeout(commit, Math.ceil((1 - credits) * 400))
        return
      }
      credits--
      try { history.replaceState(null, '', hash) }
      catch { /* Local WebKit may disallow file history changes. Copy still works. */ }
    }
  }
  if (later) pendingLink = setTimeout(commit, 100)
  else commit()
}

function width() {
  const pixels = $('screen').getBoundingClientRect().width * (window.devicePixelRatio || 1)
  return Math.max(480, Math.min(1280, Math.round(pixels / 16) * 16))
}
function draw(time = s.time, resize = false) {
  // The same instant can lose different low bits when subtracting two
  // context timestamps. Normalize to a microsecond before rasterization.
  time = Math.round(time * 1000) / 1000
  const w = !scene || resize ? width() : scene.width
  const hide = covered()
  const id = [s.surface, s.mode, s.lane, w, time, hide].join('/')
  if (shot !== id) {
    scene = board.draw(pictureOf(s, w, time, hide))
    shot = id
    // Record clip positions we asked the canvas to paint. A device can
    // present a different set of frames, or repeat one of these requests.
    if (run?.marks) {
      if (time < middle) run.marks.before = time
      else run.marks.after ??= time
    }
  }
}
function describe() {
  const now = s.time
  const position = t('position', { now: ms(now), end: ms(duration) })
  const phase = now < anchors.contact ? 'before' : now > anchors.separation ? 'after'
    : now === middle ? 'together' : 'joined'
  const opening = t(follow() ? 'flowers' : 'plain')
  const end = covered() ? t('cover') : follow() && now > middle ? t(s.lane === 'upper' ? 'above' : 'below') : ''
  set('scene', [opening, position, t(phase), end].filter(Boolean).join(' '))
  $('scrub').setAttribute('aria-valuetext', position + ' · ' + t(phase))
}
function stamp() {
  $('scrub').value = s.time
  $('pointer').style.left = (100 * s.time / duration) + '%'
  set('stamp', ms(s.time))
  if (!run) describe()
  else $('scrub').setAttribute('aria-valuetext', ms(s.time))
}

function signal() {
  const options = soundOf(s)
  const id = [s.condition, s.signal, s.offset, s.edge, rate].join('/')
  if (mix !== id) {
    clip = makeClip({ ...options, rate })
    $('peaks').setAttribute('d', peaks(clip.samples, 208))
    mix = id
  }
  const m = clip.meta
  const point = (i) => Math.round(i * 1000 / m.rate)
  const first = point(m.firstSample), second = point(m.secondSample)
  const cue = hasCue()
  visible($('interval'), cue)
  $('interval').style.left = (100 * m.firstSample / m.length) + '%'
  $('interval').style.width = (100 * (m.secondSample - m.firstSample) / m.length) + '%'
  set('cueName', t('cue', { length: ms(span) }))
  set('shift', (s.offset < 0 ? '−' : s.offset > 0 ? '+' : '') + ms(Math.abs(s.offset)))
  $('offset').value = s.offset
  $('offset').setAttribute('aria-valuetext', edgeText())
  select('edge', s.edge)
  select('at', s.offset)
  visible($('cue'), cue)
  visible($('base'), !cue)
  set('baseTitle', title(s.condition))
  set('baseHint', t(s.condition === 'silent' ? 'quiet' : 'bed'))
  $('compare').querySelector('span').textContent = t('compare', { clip: title(paired()) })
  set('window', cue ? t('window', { clip: title(s.condition), a: first, b: second }) : t('whole', { length: ms(duration) }))
  visible($('soundJumps'), cue)
  for (const button of group('time')) {
    const time = { ...anchors, first, second }[button.dataset.time]
    button.value = time
    button.querySelector('b').textContent = ms(time)
    press(button, time === s.time)
  }
  set('sample', t(buffered ? 'buffer' : 'preview', { rate }) +
    (m.changed === null ? '' : ' · ' + t('samples', { a: m.changed, b: m.resumed - 1 })))
  set('waveHint', t(!cue ? 'continuous' : s.condition === 'gap' ? 'cut' : s.signal === 'tone' ? 'sine' : 'ring'))
}

function soundKeys() {
  for (const button of group('sound')) {
    const key = button.dataset.sound
    const current = s.condition === key
    const answering = !follow() && answers[key]
    const action = run && current ? 'stop' : 'play'
    button.querySelector('span').textContent = title(key)
    icon(button.querySelector('.playKey'), action)
    press(button, current)
    const badge = button.querySelector('.reply')
    visible(badge, answering)
    if (answering) icon(badge, answering)
    label(button, t('playClip', { action: t(action), clip: title(key) }) +
      (answering ? ' · ' + t('replied', { answer: t(answering) }) : ''))
  }
}

function clearAnswers() {
  answers = {}
  draws = null
  picked = null
  completed = false
  set('announce', '')
}
function names() {
  return follow() ? [...sides, 'unsure'] : guesses
}
function choices() {
  set('ask', t(follow() ? 'row' : 'ask'))
  const done = follow() && picked
  visible($('choices'), !done)
  visible($('result'), done)
  if (done) set('answer', t(s.lane === 'upper' ? 'above' : 'below'))
  for (const b of group('answer')) {
    const id = names()[+b.dataset.answer]
    b.querySelector('span').textContent = t(id)
    icon(b, id)
    b.disabled = !!run || !completed
    press(b, (follow() ? picked : answers[s.condition]) === id)
  }
}
function transport() {
  const action = run ? 'stop' : s.time === 0 ? 'play' : 'replay'
  set('action', t(action))
  icon($('play'), action)
  label($('screen'), t('playClip', { action: t(action), clip: title(s.condition) }))
  set('soundStatus', soundStatus ? t(soundStatus) : '')
  document.body.toggleAttribute('data-running', !!run)
  soundKeys()
  choices()
  stamp()
}
function refresh(later = false) {
  select('mode', s.mode)
  select('surface', s.surface)
  select('signal', s.signal)
  set('prompt', t(follow() ? 'which' : 'question'))
  set('guide', t(!follow() ? 'guide' : picked ? 'again' : 'watch'))
  set('pictureHint', t(follow() ? 'marked' : 'same'))
  visible($('observed'), draws)
  set('observed', draws ? t('observed', {
    a: ms(number.format(draws.before)).replace(' ', '\u00a0'),
    b: ms(number.format(draws.after)).replace(' ', '\u00a0'),
  }) : '')
  signal()
  draw(s.time, true)
  transport()
  remember(later)
}

function halt() {
  if (!run) return
  cancelAnimationFrame(raf)
  player.stop()
  run = null
}
function stop(message = '') {
  if (!run) return
  halt()
  soundStatus = message
  set('announce', message ? '' : t('stopped'))
  refresh()
}
function end() {
  draws = run.marks || null
  if (draws) draws.after ??= duration
  run = null
  s.time = duration
  s.closed = follow() && !picked
  completed = true
  refresh()
  set('announce', follow() && picked ? t(s.lane === 'upper' ? 'above' : 'below') : t('finished'))
}

function frame() {
  if (!run || run.clock === 'manual') return
  let time
  if (run.clock === 'context') {
    const v = player.view()
    if (v.status === 'ended') return end()
    if (v.status !== 'scheduled' && v.status !== 'playing') return stop('interrupted')
    time = v.time * 1000
  } else {
    time = clamp(performance.now() - run.origin)
    if (time >= duration) return end()
  }
  s.time = Math.min(duration - 1, Math.round(time))
  draw(time)
  stamp()
  raf = requestAnimationFrame(frame)
}

function showPicture(focus = false) {
  const bounds = $('screen').getBoundingClientRect()
  if (bounds.top < -3 || bounds.bottom > innerHeight + 3) {
    if (focus) $('screen').focus({ preventScroll: true })
    $('screen').scrollIntoView({ block: 'center', behavior: 'instant' })
  }
}

// Never start sound on load, navigation, slider edits or a late resume.
// The synchronous part of this method owns the gesture. A pending request
// loses its ticket on cancellation, supersession or manual frame stepping.
async function play(event, condition = s.condition) {
  if (run && condition === s.condition) return stop()
  halt()
  if (s.condition !== condition) buffered = false
  s.condition = condition
  s.time = 0
  s.closed = false
  completed = false
  draws = null
  soundStatus = ''
  set('announce', '')
  clearShare()
  const ticket = run = { clock: 'pending', marks: { before: 0, after: null } }
  refresh()
  describe()
  showPicture()
  const request = event.isTrusted ? player.play(soundOf(s)) : Promise.resolve({ status: 'blocked' })
  const notice = setTimeout(() => {
    if (run === ticket) {
      soundStatus = 'starting'
      set('soundStatus', t('starting'))
    }
  }, 180)
  const v = await request
  clearTimeout(notice)
  if (run !== ticket) return
  if (v.status === 'scheduled' || v.status === 'playing') {
    run.clock = 'context'
    rate = v.meta.rate
    buffered = true
    soundStatus = ''
  } else if (v.status === 'blocked') {
    run.clock = 'visual'
    run.origin = performance.now()
    buffered = false
    soundStatus = condition === 'silent' ? '' : 'visual'
  } else {
    stop('interrupted')
    return
  }
  set('soundStatus', soundStatus ? t(soundStatus) : '')
  signal()
  frame()
}

function seek(time, later = false) {
  halt()
  soundStatus = ''
  s.closed = false
  s.time = clamp(Math.round(time))
  refresh(later)
}
function timing(change, later = false) {
  halt()
  Object.assign(s, change)
  buffered = false
  draws = null
  delete answers.short
  delete answers.gap
  completed = false
  seek(middle + s.offset, later)
}
function reset(update, time = 0) {
  halt()
  clearAnswers()
  buffered = false
  Object.assign(s, update)
  seek(time)
}
function next(lane) {
  reset({ lane })
  $('play').focus({ preventScroll: true })
  showPicture()
}
function answer(i) {
  if (run || !completed) return
  const response = names()[i]
  if (follow()) {
    if (picked) return
    picked = response
    s.closed = false
    refresh()
    set('announce', t('replied', { answer: t(response) }) + ' ' + $('answer').textContent)
    $('shuffle').focus({ preventScroll: true })
  } else {
    answers[s.condition] = response
    transport()
    set('announce', t('replied', { answer: t(response) }))
  }
}

function wide() {
  const on = !!document.fullscreenElement
  visible($('wide'), !!document.fullscreenEnabled)
  tip($('wide'), t(on ? 'small' : 'large'))
  icon($('wide'), on ? 'small' : 'wide')
}
async function fullscreen() {
  if (!document.fullscreenEnabled) return
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { /* Standalone viewers can decline full screen. */ }
}
$('lang').onchange = () => {
  halt()
  soundStatus = ''
  s.locale = $('lang').value
  translate()
  refresh()
}
for (const key of ['mode', 'surface', 'signal']) {
  for (const b of group(key)) b.onclick = () => {
    const value = b.dataset[key]
    if (value !== s[key]) reset({ [key]: value }, key === 'mode' ? 0 : s.time)
  }
}
for (const b of group('sound')) b.onclick = (e) => play(e, b.dataset.sound)
for (const b of group('edge')) b.onclick = () => timing({ edge: b.dataset.edge })
for (const b of group('at')) b.onclick = () => {
  timing({ offset: +b.dataset.at })
  showPicture(true)
}
for (const b of group('answer')) b.onclick = () => answer(+b.dataset.answer)
for (const b of group('time')) b.onclick = () => {
  seek(+b.value)
  showPicture(true)
}
for (const id of ['play', 'screen']) $(id).onclick = (e) => play(e)
$('compare').onclick = (e) => {
  const key = paired()
  play(e, key)
  document.querySelector('[data-sound="' + key + '"]').focus({ preventScroll: true })
}
$('swap').onclick = () => next(s.lane === 'upper' ? 'lower' : 'upper')
$('shuffle').onclick = () => next(sides[Math.floor(Math.random() * sides.length)])
$('wide').onclick = fullscreen
$('scrub').oninput = () => seek(+$('scrub').value, true)
$('offset').oninput = () => timing({ offset: +$('offset').value }, true)
$('scrub').onchange = $('offset').onchange = () => remember()
$('reset').onclick = () => {
  reset(routeFrom('#' + s.locale, languages))
  $('study').open = false
  $('play').focus()
}
$('copy').onclick = async () => {
  stop()
  remember()
  clearShare()
  const link = $('url').value
  try {
    await navigator.clipboard.writeText(link)
    if (link !== $('url').value) return
    set('copied', t('copied'))
    icon($('copy'), 'check')
    flash = setTimeout(clearShare, 2300)
  } catch {
    if (link !== $('url').value) return
    set('copied', t('manual'))
    $('url').hidden = false
    $('url').focus()
    $('url').select()
  }
}
$('url').onfocus = $('url').onclick = () => $('url').select()
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return
  if (e.key === 'Escape') return stop()
  const el = e.target
  if (el.matches('select,input,a,summary,[contenteditable]')) return
  if ((e.code === 'Space' || e.code === 'Enter') && e.repeat) {
    e.preventDefault()
    return
  }
  if (el.matches('button:not(#play):not(#screen)')) return
  const r = $('screen').getBoundingClientRect()
  if (r.bottom < 20 || r.top > innerHeight - 20) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    seek(s.time + (e.key === 'ArrowLeft' ? -5 : 5), e.repeat)
  } else if (e.code === 'Space' && !el.matches('button')) {
    e.preventDefault()
    play(e)
  } else if (e.code === 'KeyF' && !e.repeat) fullscreen()
})
document.addEventListener('fullscreenchange', wide)
window.addEventListener('hashchange', openPage)
window.addEventListener('resize', () => draw(s.time, true))
new ResizeObserver(() => draw(s.time, true)).observe($('screen'))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('blur', () => stop())
window.addEventListener('pagehide', (e) => {
  stop()
  if (!e.persisted) player.release()
})

// A deterministic visual rehearsal for the game's Playwright client. It
// detaches sound before taking control. Production replay uses frame() only.
window.advanceTime = (ms) => {
  if (!run || !Number.isFinite(ms) || ms < 0) return
  if (run.clock !== 'manual') {
    halt()
    run = { clock: 'manual', time: 0 }
    buffered = false
    soundStatus = ''
    set('soundStatus', '')
  }
  run.time += ms
  if (run.time >= duration - 1e-7) return end()
  s.time = Math.min(duration - 1, Math.round(run.time))
  draw(run.time)
  stamp()
}
window.render_game_to_text = () => JSON.stringify({
  mode: s.mode, locale: s.locale, prompt: $('prompt').textContent,
  clip: s.condition, signal: s.signal, finish: s.surface,
  clock: run?.clock || 'stopped', timeMs: scene.time * 1000, durationMs: duration,
  audio: soundStatus || (buffered ? 'buffer' : 'preview'), rate, pictureMs: anchors, drawMs: draws,
  soundMs: hasCue() ? {
    edge: s.edge, offset: s.offset,
    first: clip.meta.firstSample * 1000 / rate, second: clip.meta.secondSample * 1000 / rate,
  } : null,
  coordinates: '960 x 540, origin top left, right +x, down +y',
  rows: scene.lanes.map((row) => ({
    y: row.y, radius: row.radius, left: row.left, right: row.right,
    ...(row.marked ? { flower: row.a.x, ring: row.b.x } : {}),
  })),
  clips: sounds, answers: follow() ? picked : answers, covered: !!covered(),
  choices: completed && !picked ? names() : [],
})
openPage()
document.body.setAttribute('data-ready', '')
