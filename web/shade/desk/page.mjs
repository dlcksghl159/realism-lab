import { count, rate, cuts, photograph } from '../score.mjs'
import {
  direct, parseHash, route, stills, seats, bounds, clipFrame, frameCode, cutOf, view, inspect, limit, wrap,
} from './model.mjs'
import { projector, timeline, heightAt, triangle, beam } from './projector.mjs'
import { cinema, movieFile, published, online } from './movies.mjs'

const words = __WORDS__
const $ = (id) => document.getElementById(id)
const list = (key) => Array.from(document.querySelectorAll('[data-' + key + ']'))
const shots = list('shot')
const write = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text
}
const show = (id, value) => $(id).hidden = !value
const label = (el, name) => el.setAttribute('aria-label', name)
const tip = (el, name) => {
  label(el, name)
  el.title = name
}
const icon = (el, id) => el.querySelector('use').setAttribute('href', '#i-' + id)
const pushed = (el, value) => el.setAttribute('aria-pressed', String(!!value))
const select = (key, value) => {
  for (const el of list(key)) pushed(el, el.dataset[key] === String(value))
}
const command = (id, name, image, more = name) => {
  const el = $(id)
  el.querySelector('span').textContent = t(name)
  icon(el, image)
  tip(el, t(more))
}

let s, d, memory = {}, frame, metrics, shot, renderer
let still = false, opening = false, problem = '', lastStatus = ''
let play = null, raf = 0, pending = 0, timer = 0, copied = 0
let credits = 12, updated = performance.now()
let intl = []
const movie = cinema($('film'), changedMovie)
const t = (key, values = {}) => d[key].replace(/\{(\w+)\}/g, (_, k) => String(values[k]))
const num = (n, places = 0) => intl[places].format(n)
const mm = (n, places = 1) => t('metric', { value: num(n, places) })
const deg = (n, places = 0) => t('degree', { value: num(n, places) })
const percent = (n, places = 0) => t('total', { value: num(n, places) })
const clock = (index) => t('stamp', { time: num(index / rate, 3) })
const playing = () => play || movie.read().playing
const isShot = () => s.space === 'shots'
const rig = () => s.space === 'scrim'
const wipe = () => s.source === 'wipe'
const film = () => s.source === 'film'
const streamed = () => (film() || wipe()) && !still
const available = () => movie.supported() && !problem
const seat = () => Object.keys(seats).find((k) => seats[k][0] === s.yaw && seats[k][1] === s.pitch)

function locale() {
  d = words[s.lang]
  intl = Array.from({ length: 7 }, (_, i) => new Intl.NumberFormat(s.lang, {
    useGrouping: false, minimumFractionDigits: i, maximumFractionDigits: i,
  }))
  document.documentElement.lang = s.lang
  document.title = t('title') + ' · Realism Lab'
  document.querySelector('meta[name="description"]').content = t('description')
  $('language').value = s.lang
  for (const el of list('t')) el.textContent = t(el.dataset.t)
  for (const el of list('label')) label(el, t(el.dataset.label))
  for (const el of list('tip')) tip(el, t(el.dataset.tip))
  for (const el of list('rig')) tip(el, t(el.dataset.rig + 'Hint'))
  tip($('watchLink'), t('openFilm'))
  write('announce', '')
  fullIcon()
}

function forgetCopy() {
  clearTimeout(copied)
  write('copied', '')
  show('link', false)
  icon($('share'), 'share')
}
function remember(later = false) {
  clearTimeout(timer)
  const hash = opening ? '#' + s.lang : route(s), previous = location.hash
  if ($('link').value !== published + hash) {
    forgetCopy()
    $('link').value = published + hash
  }
  // Never write browser history at playback or pointer sampling rates.
  const commit = () => {
    if (previous !== location.hash || hash === previous) return
    const now = performance.now()
    credits = Math.min(12, credits + (now - updated) / 420)
    updated = now
    if (credits < 1) {
      timer = setTimeout(commit, Math.ceil((1 - credits) * 420))
      return
    }
    credits--
    try { history.replaceState(null, '', hash) } catch { /* Some local viewers block file history. */ }
  }
  if (later) timer = setTimeout(commit, 130)
  else commit()
}

function openPage() {
  halt()
  movie.retire()
  memory = {}
  s = parseHash(location.hash, Object.keys(words))
  opening = isShot() && location.hash.split('/').length < 3
  still = false
  problem = ''
  if (!movie.supported()) {
    if (film()) {
      problem = online ? 'missing' : 'external'
      s.source = 'live'
    }
  }
  if (wipe() && (!movie.supported() || stills.includes(s.frame))) {
    still = true
    s.frame = stills[cutOf(s.frame)]
  }
  locale()
  refresh()
}

function fullIcon() {
  const active = !!document.fullscreenElement
  show('wide', document.fullscreenEnabled)
  tip($('wide'), t(active ? 'small' : 'wide'))
  icon($('wide'), active ? 'small' : 'wide')
}
async function fullscreen() {
  if (!document.fullscreenEnabled) return
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await $('stage').requestFullscreen()
  } catch { /* A viewer can decline full screen. */ }
}

const thumb = (index) => shots[index].querySelector('img').src
function panel() {
  document.body.dataset.space = s.space
  select('space', s.space)
  show('actions', isShot())
  show('reel', isShot())
  show('bench', !isShot())
  show('screenRig', rig())
  show('paint', !rig())
  show('grip', !rig())
  show('zoomTools', !rig())
  show('paperStats', !rig())
  show('screenStats', rig())
  show('hands', !isShot())
  show('shotsInfo', isShot())
  show('exact', isShot())
  document.querySelector('[data-seat="side"]').hidden = !rig()
  select('seat', seat())
  select('action', s.action)
  select('shape', s.shape)
  select('method', s.method)
  const preset = s.bow === 65 ? s.tilt === 68 ?
    (s.shift === 51 ? 'away' : s.shift === 0 ? 'base' : '') :
    s.tilt === 76 && s.shift === 0 ? 'steep' : '' : ''
  select('rig', preset)
  pushed($('cloth'), s.cloth)
  write('zoom', percent(s.zoom))
  $('minus').disabled = s.zoom <= bounds.zoom[0]
  $('plus').disabled = s.zoom >= bounds.zoom[1]
  write('moveHint', t(rig() ? (seat() === 'side' ? 'rigText' : 'guideText') :
    s.action === 'move' ? 'moveText' : 'orbitText'))
  show('watchLink', !movie.supported())
  show('watch', movie.supported())
  command('watch', film() ? 'returnLive' : 'movie', film() ? 'live' : 'play',
    film() ? 'returnLive' : $('film').muted ? 'watchMuted' : 'watch')
  if (wipe()) command('compare', 'returnLive', 'live')
  else command('compare', available() ? 'compare' : 'stillCompare', 'wipe', available() ? 'wipe' : 'divide')
  for (let i = 0; i < shots.length; i++) {
    const where = still ? stills[i] : cuts[i]
    label(shots[i], t('seekShot', { name: t('shot' + i), frame: frameCode(where) }))
  }
  const key = isShot() ? 'shot' : s.space
  for (const [id, suffix] of [['heading', 'Heading'], ['studyTitle', 'Study'], ['lesson', 'Lesson'],
    ['limit', 'Limit'], ['steps', 'Steps'], ['keyText', 'Keys']]) write(id, t(key + suffix))
}

function notices() {
  const status = movie.read()
  const loading = streamed() && status.status === 'loading'
  const needs = streamed() && status.status === 'idle'
  show('load', (needs || still) && available())
  write('loadText', t(still ? 'perFrame' : 'load'))
  let feedback = ''
  if (problem) feedback = t(problem)
  else if (needs) feedback = t('need')
  else if (loading) feedback = status.playing ? t('elapsed') : t('pending', { frame: frameCode(s.frame) })
  else if (streamed() && !playing() && status.sample != null) {
    const got = frameCode(status.sample), want = frameCode(s.frame)
    const pts = status.evidence === 'timestamp'
    feedback = status.sample !== s.frame ? t(pts ? 'missed' : 'uncertain', { got, want }) :
      t(pts ? 'reported' : 'estimated', { frame: got })
  }
  $('feedback').classList.toggle('disagree', streamed() && !playing() && status.sample != null &&
    status.sample !== s.frame)
  write('feedback', feedback)
  write('engine', renderer.full() || (film() && status.status === 'ready') ? '' : t(renderer.lost() ? 'lost' : 'fallback'))
  lastStatus = status.status
}

function transport() {
  const active = !!playing()
  document.body.toggleAttribute('data-running', active)
  const name = active ? 'pause' : film() ? 'playFilm' : wipe() ? 'resumeLive' :
    opening || s.frame === 0 || s.frame === count - 1 ? 'start' : 'resume'
  tip($('play'), t(name))
  icon($('play'), active ? 'pause' : s.frame === count - 1 && !wipe() ? 'reset' : 'play')
  const touch = $('touch')
  label(touch, t(isShot() ? name : rig() ? 'changeSeat' : 'changeGrip'))
  const blocked = wipe() && (still || movie.read().status === 'ready')
  show('touch', !blocked)
  show('splitter', blocked)
  $('pane').classList.toggle('wiping', blocked)
  show('mute', film() && movie.read().status !== 'idle')
  tip($('mute'), t($('film').muted ? 'listen' : 'mute'))
  icon($('mute'), $('film').muted ? 'quiet' : 'volume')
  tip($('back'), t(still ? 'previousStill' : 'previous'))
  tip($('next'), t(still ? 'nextStill' : 'next'))
  $('time').max = still ? stills.length - 1 : count - 1
  $('time').closest('.track').classList.toggle('references', still)
  notices()
}

function markSides() {
  const source = $('source'), match = $('match')
  if (match.hidden) {
    source.style.visibility = ''
    match.style.visibility = ''
    return
  }
  // Keep each label wholly above its own picture as the divider moves.
  const edge = $('rule').getBoundingClientRect().x
  source.style.visibility = source.getBoundingClientRect().right > edge - 3 ? 'hidden' : ''
  match.style.visibility = match.getBoundingClientRect().left < edge + 3 ? 'hidden' : ''
}

function divide() {
  $('pane').style.setProperty('--split', s.split + '%')
  $('split').value = s.split
  $('split').setAttribute('aria-valuetext', t('splitText', { value: s.split }))
}

function setting(key, n, value) {
  const v = Math.round(n)
  const input = $(key)
  write(key + 'Value', value)
  input.value = v
  input.style.setProperty('--fill', (v - +input.min) * 100 / (+input.max - +input.min) + '%')
  input.setAttribute('aria-valuetext', value)
}

function facts() {
  write('height', mm(metrics.height))
  write('secondMetric', t(isShot() ? 'lens' : 'pitch'))
  write('thirdMetric', t(isShot() ? 'aperture' : rig() ? 'cost' : 'depth'))
  write('secondValue', isShot() ? mm(shot.lens, shot.shot === 4 ? 1 : 0) : mm(metrics.height / 14, 2))
  if (isShot()) {
    write('fineFold', deg(shot.fold, 6))
    write('fineTurn', deg(shot.turn, 6))
    write('fineHeight', mm(metrics.height, 6))
    write('thirdValue', 'f/' + num(shot.fstop, Math.round(shot.fstop * 10) === shot.fstop * 10 ? 1 : 2))
    write('advice', t('note' + shot.shot))
    const guide = still ? 'stillCue' : wipe() ? 'switch' : 'curve'
    write('reading', t(guide))
    for (let i = 0; i < shots.length; i++) pushed(shots[i], i === shot.shot)
    write('scene', t('progress', { number: frameCode(frame.frame), title: t('shot' + shot.shot), note: $('advice').textContent }))
    return
  }
  setting('fold', frame.fold, deg(frame.fold, Number.isInteger(frame.fold) ? 0 : 1))
  if (rig()) {
    setting('shift', s.shift, mm(s.shift, 0))
    setting('tilt', s.tilt, deg(s.tilt))
    setting('bow', s.bow, mm(s.bow, 0))
    pushed($('backlight'), frame.lamp > 0)
    write('thirdValue', num(metrics.now.relativeIntensity, 2) + ' ×')
    write('gap', mm(metrics.gap, 0))
    const signed = (clearance) => (clearance >= .005 ? '+' : '') + mm(clearance, 2)
    write('clear', signed(metrics.now.clearance))
    write('worst', signed(metrics.worst.clearance))
    write('margin', t(!s.cloth ? 'open' : metrics.worst.enough ? 'guard' :
      metrics.worst.clearance > 0 ? 'close' : 'crossing'))
    $('margin').classList.toggle('enough', s.cloth && metrics.worst.enough)
    write('scene', t('screenScene', { angle: s.tilt, gap: mm(metrics.gap, 0),
      now: signed(metrics.now.clearance), full: signed(metrics.worst.clearance) }))
  } else {
    const [a, b, c] = metrics.rings
    const distance = Math.abs((b.r - a.r) * (c.y - a.y) - (c.r - a.r) * (b.y - a.y)) /
      Math.hypot(c.r - a.r, c.y - a.y)
    write('thirdValue', mm(distance, 2))
    setting('turn', frame.turn, deg(frame.turn, Number.isInteger(frame.turn) ? 0 : 1))
    setting('lamp', frame.lamp * 100, percent(frame.lamp * 100))
    triangle($('pleat'), metrics)
    write('difference', mm(metrics.lengthError, 3))
    write('area', percent(100 * Math.max(0, metrics.areaLoss), 2))
    write('waist', percent(100 * Math.max(0, metrics.waistLoss), 2))
    write('scene', t('paperScene', { shape: t(frame.shape), fold: num(frame.fold, 1),
      height: mm(metrics.height), move: $('moveHint').textContent }) + ' ' +
      t('position', { yaw: s.yaw, pitch: s.pitch, zoom: s.zoom }))
  }
}

function clockFace() {
  const index = still ? cutOf(s.frame) : s.frame
  const track = $('time')
  track.value = index
  const stamp = clock(s.frame)
  const code = frameCode(s.frame)
  const handFold = !isShot() && s.fold != null
  const value = t('seekLabel', { frame: code, time: stamp })
  track.setAttribute('aria-valuetext', handFold ? value + ' · ' + t('height') + ' ' + mm(metrics.height) : value)
  $('chart').toggleAttribute('data-hand', handFold)
  const percent = s.frame * 100 / (count - 1)
  $('passed').style.clipPath = 'inset(0 ' + (100 - percent) + '% 0 0)'
  $('pin').style.left = (still ? index * 100 / (stills.length - 1) : percent) + '%'
  const point = heightAt(s.frame, handFold ? metrics.height : undefined)
  $('pin').firstChild.style.top = (still ? 50 : point * 100 / 48) + '%'
  write('counter', code)
  write('stamp', stamp)
  $('back').disabled = index <= 0
  $('next').disabled = index >= +track.max
}

function refreshTime() {
  const v = movie.read()
  const ready = streamed() && v.status === 'ready'
  const chosen = ready && v.sample != null ? v.sample : s.frame
  shot = photograph(chosen)
  frame = view(s, chosen)
  metrics = inspect(frame, s)
  const isVideo = film() && ready
  const isSplit = wipe() && (ready || still)
  show('film', ready || (streamed() && v.status === 'loading'))
  $('film').classList.toggle('awaiting', !ready)
  if (still) {
    const src = thumb(shot.shot)
    if ($('still').src !== src) $('still').src = src
  }
  show('still', still)
  if (!isVideo) renderer.paint(frame, metrics, $('pane').getBoundingClientRect().width, play?.limit)
  beam($('beam'), metrics, frame)
  const name = renderer.full() ? 'live' : 'drawing'
  write('source', t(isVideo || isSplit ? (still ? 'reference' : 'film') : name))
  write('match', t(name))
  show('match', isSplit)
  markSides()
  $('letters').classList.toggle('quiet', !!playing())
  clockFace()
  facts()
}

function refresh(later = false) {
  panel()
  divide()
  transport()
  refreshTime()
  if (!playing()) remember(later)
}

function changedMovie(status) {
  if (!streamed()) return
  const running = status.playing
  s.frame = status.frame ?? s.frame
  if (status.status === 'error') {
    problem = 'missing'
    movie.retire()
    if (film()) s.source = 'live'
    else {
      still = true
      s.frame = stills[cutOf(s.frame)]
    }
    refresh()
    return
  }
  if (lastStatus !== status.status || !running || !document.body.hasAttribute('data-running')) {
    refresh()
  } else refreshTime()
}
function halt() {
  cancelAnimationFrame(raf)
  cancelAnimationFrame(pending)
  pending = 0
  play = null
}

function stop() {
  if (!playing()) return
  halt()
  if (movie.read().playing) movie.choose(s.frame)
  else refresh()
}

function advance(elapsed) {
  const target = play.start + elapsed * rate / 1000
  const before = s.frame
  s.frame = clipFrame(target + 1e-7)
  if (target >= count - 1e-7) return stop()
  // Keep the 24 Hz score on time. Trade pixels for motion only after
  // repeated late presentations. Every pause restores full resolution.
  if (!play.manual && s.frame > before && play.limit > 704) {
    play.debt = Math.max(0, play.debt + (s.frame > before + 1 ? 3 : -1))
    if (play.debt >= 10) {
      play.limit = play.limit > 896 ? 896 : 704
      play.debt = 0
    }
  }
  if (s.frame !== before) refreshTime()
}

function tick(now) {
  if (!play || play.manual) return
  advance(Math.max(0, now - play.began))
  if (play) raf = requestAnimationFrame(tick)
}

function focusPicture(focus = false) {
  const box = $('pane').getBoundingClientRect()
  if (box.top < -2 || box.bottom > innerHeight + 2) {
    if (focus) (wipe() ? $('split') : $('touch')).focus({ preventScroll: true })
    $('pane').scrollIntoView({ block: 'center', behavior: 'instant' })
  }
}
function watch(what, trusted, playFilm = false) {
  halt()
  opening = false
  movie.retire()
  still = false
  s.source = what
  if (what === 'live') refresh()
  else if (wipe() && !available()) {
    still = true
    s.frame = stills[cutOf(s.frame)]
    refresh()
  } else if (trusted && movie.supported()) {
    problem = ''
    if (playFilm) s.frame = 0
    movie.choose(s.frame, playFilm)
  } else refresh()
  focusPicture()
}

function start(trusted) {
  if (playing()) return stop()
  forgetCopy()
  if (film()) {
    if (trusted) {
      if (s.frame === count - 1) s.frame = 0
      movie.choose(s.frame, true)
      focusPicture()
    }
    return
  }
  if (wipe()) watch('live', false)
  if (!isShot()) {
    s.fold = null
    s.turn = null
  }
  if (opening || s.frame === count - 1) s.frame = 0
  opening = false
  play = { start: s.frame, began: performance.now(), manual: false, elapsed: 0, limit: 1600, debt: 0 }
  refresh()
  focusPicture()
  raf = requestAnimationFrame(tick)
}

function seek(index, later = false) {
  const decoding = streamed() && (movie.read().status !== 'idle' || pending !== 0)
  halt()
  opening = false
  s.frame = still ? stills[cutOf(clipFrame(index))] : clipFrame(index)
  if (!isShot()) {
    s.fold = null
    s.turn = null
  }
  if (decoding) {
    // Retire the old callbacks now. A queued pause must never overwrite
    // the final frame when several pointer samples precede one repaint.
    if (later) {
      movie.retire()
      const requested = s.frame
      clockFace()
      pending = requestAnimationFrame(() => {
        pending = 0
        movie.choose(requested)
      })
    } else movie.choose(s.frame)
  } else refresh(later)
}

function step(amount, later) {
  if (still) seek(stills[limit(cutOf(s.frame) + amount, 0, stills.length - 1)], later)
  else seek(s.frame + amount, later)
}
function edit(values, later = false) {
  halt()
  Object.assign(s, values)
  refresh(later)
}
function changeSpace(space) {
  if (s.space === space) return
  halt()
  opening = false
  movie.retire()
  memory[s.space] = { ...s, source: 'live' }
  still = false
  problem = ''
  s = { ...(memory[space] || direct(s.lang, space)), lang: s.lang, frame: s.frame }
  refresh()
}
function usePreset(seatName) {
  const [yaw, pitch] = seats[seatName]
  edit({ yaw, pitch, zoom: 100 })
}
function nudge(key, v, later = false) {
  edit({ [key]: limit(v, ...bounds[key]) }, later)
}
function head() {
  halt()
  opening = false
  movie.retire()
  still = false
  problem = ''
  s = direct(s.lang, 'shots', 0)
  $('notes').open = false
  refresh()
  $('touch').focus()
}

for (const btn of list('space')) btn.onclick = () => changeSpace(btn.dataset.space)
for (const btn of shots) btn.onclick = () => {
  const i = Number(btn.dataset.shot)
  seek(still ? stills[i] : cuts[i])
  focusPicture(true)
}
for (const key of ['shape', 'method', 'action']) {
  for (const btn of list(key)) btn.onclick = () => edit({ [key]: btn.dataset[key] })
}
for (const btn of list('rig')) btn.onclick = () => {
  edit({
    bow: 65, tilt: btn.dataset.rig === 'steep' ? 76 : 68,
    shift: btn.dataset.rig === 'away' ? 51 : 0, cloth: true,
  })
  focusPicture(true)
}
for (const btn of list('seat')) btn.onclick = () => usePreset(btn.dataset.seat)
for (const key of ['fold', 'turn', 'lamp', 'shift', 'bow', 'tilt']) {
  $(key).oninput = () => edit({ [key]: +$(key).value }, true)
  $(key).onchange = () => remember()
}
$('minus').onclick = () => nudge('zoom', s.zoom - 10)
$('plus').onclick = () => nudge('zoom', s.zoom + 10)
$('cloth').onclick = () => edit({ cloth: !s.cloth })
$('backlight').onclick = () => edit({ lamp: frame.lamp > 0 ? 0 : 80 })
$('play').onclick = (e) => start(e.isTrusted)
$('watch').onclick = (e) => watch(film() ? 'live' : 'film', e.isTrusted, !film())
$('compare').onclick = (e) => watch(wipe() ? 'live' : 'wipe', e.isTrusted)
$('load').onclick = (e) => watch(s.source, e.isTrusted)
$('back').onclick = () => step(-1)
$('next').onclick = () => step(1)
$('time').oninput = () => seek(still ? stills[+$('time').value] : +$('time').value, true)
$('time').onchange = () => remember()
$('split').oninput = () => {
  s.split = +$('split').value
  divide()
  markSides()
  remember(true)
}
$('split').onchange = () => remember()
$('mute').onclick = () => {
  $('film').muted = !$('film').muted
  transport()
}
$('reset').onclick = () => edit(direct(s.lang, s.space, s.frame))
$('restart').onclick = head
$('wide').onclick = fullscreen
$('mp4').href = $('watchLink').href = movieFile('mp4')
$('webm').href = movieFile('webm')
$('language').onchange = () => {
  stop()
  s.lang = $('language').value
  locale()
  refresh()
}

$('share').onclick = async () => {
  stop()
  remember()
  forgetCopy()
  const value = $('link').value
  try {
    await navigator.clipboard.writeText(value)
    if (value !== $('link').value) return
    icon($('share'), 'check')
    write('copied', t('copied'))
    copied = setTimeout(forgetCopy, 2500)
  } catch {
    if (value !== $('link').value) return
    write('copied', t('manual'))
    show('link', true)
    $('link').focus()
    $('link').select()
  }
}
$('link').onfocus = $('link').onclick = () => $('link').select()

function changeGrip() {
  if (rig()) usePreset(seat() === 'side' ? 'raised' : 'side')
  else edit({ action: s.action === 'move' ? 'orbit' : 'move' })
}
function motion(base, dx, dy, later = true) {
  if (rig()) {
    edit({
      tilt: limit(base.tilt + dy, ...bounds.tilt),
      shift: limit(base.shift - dx, ...bounds.shift),
    }, later)
  } else if (s.action === 'orbit') {
    edit({
      yaw: wrap(base.yaw - dx),
      pitch: limit(base.pitch - dy, ...bounds.pitch),
    }, later)
  } else {
    edit({
      turn: wrap(base.turn + dx),
      fold: limit(base.fold + dy, ...bounds.fold),
    }, later)
  }
}
const hand = () => ({ ...s, turn: Math.round(frame.turn), fold: Math.round(frame.fold) })
let drag = null, moved = false
const touch = $('touch')
touch.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  moved = false
  if (isShot()) return
  halt()
  refresh()
  const box = touch.getBoundingClientRect()
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, box, base: hand() }
  touch.setPointerCapture(e.pointerId)
}
touch.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x, dy = drag.y - e.clientY
  if (!moved && Math.hypot(dx, dy) < 4) return
  moved = true
  const rotate = s.action === 'orbit'
  motion(drag.base, Math.round(dx / drag.box.width * (rig() ? 160 : 300)),
    Math.round(dy / drag.box.height * (rotate ? 140 : 88)))
}
touch.onlostpointercapture = touch.onpointercancel = touch.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return
  drag = null
  remember()
}
touch.onclick = (e) => {
  if (moved && e.detail > 0) return
  if (isShot()) start(e.isTrusted)
  else changeGrip()
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return stop()
  if (e.altKey || e.ctrlKey || e.metaKey || (e.shiftKey && e.key !== '+') || e.isComposing) return
  if (!e.target.matches('body,#touch,#play')) return
  const box = $('pane').getBoundingClientRect()
  if (box.bottom < 30 || box.top > innerHeight - 30) return
  const x = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
  const y = e.key === 'ArrowDown' ? -1 : e.key === 'ArrowUp' ? 1 : 0
  if (e.code === 'Space') {
    if (!e.repeat) start(e.isTrusted)
  } else if (e.code === 'KeyF' && !e.repeat) fullscreen()
  else if (e.key === 'Home' || e.key === 'End') seek(e.key === 'Home' ? 0 : count - 1)
  else if (x || y) {
    if (isShot() || e.target.id === 'play') step(x || y, e.repeat)
    else motion(hand(), x * (rig() ? 1 : 3), y, e.repeat)
  } else if (s.space === 'paper' && ['+', '=', '-'].includes(e.key)) {
    nudge('zoom', s.zoom + (e.key === '-' ? -10 : 10), e.repeat)
  } else return
  e.preventDefault()
})

function resized() {
  if (renderer && s) refreshTime()
}
function changedGraphics() {
  if (!renderer || !s) return
  stop()
  if (renderer.full()) write('announce', t('restored'))
  refresh()
}
window.addEventListener('hashchange', openPage)
window.addEventListener('blur', stop)
document.addEventListener('fullscreenchange', () => {
  fullIcon()
  resized()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('pagehide', (e) => {
  stop()
  if (!e.persisted) {
    movie.close()
    renderer?.close()
  }
})
window.addEventListener('resize', resized)

// Rehearse the live clock in the game's headless client. Native playback stays
// on its own clock and is never started by a programmatic test hook.
window.advanceTime = (ms) => {
  if (!play || !Number.isFinite(ms) || ms < 0) return
  cancelAnimationFrame(raf)
  play.manual = true
  play.elapsed += ms
  advance(play.elapsed)
}
window.render_game_to_text = () => JSON.stringify({
  ...s, opening, model: renderer?.full() ? 'webgl' : 'drawing',
  time: frame?.frame / rate, running: !!playing(),
  movie: { ...movie.read(), supported: movie.supported(), still, muted: $('film').muted },
  units: 'mm, degrees. Paper origin at extended center. +x right, +y up, +z toward front.',
  picture: frame,
  shot: shot && { frame: shot.frame, cut: shot.shot + 1, middle: shot.time, lens: shot.lens, fstop: shot.fstop },
  measures: metrics && {
    height: metrics.height, bottom: metrics.bottom, maxError: metrics.lengthError,
    areaLoss: metrics.areaLoss, girthLoss: metrics.waistLoss,
    gap: metrics.gap, current: metrics.now.clearance, full: metrics.worst.clearance,
    margin: metrics.worst.enough, intensity: metrics.worst.relativeIntensity,
  },
  actions: [t('resume'), t('previous'), t('next'), t('paper'), t('scrim')],
})
timeline($('line'), $('cuts'))
$('passed').setAttribute('d', $('line').getAttribute('d'))
renderer = projector($('glass'), $('sheet'), changedGraphics)
openPage()
new ResizeObserver(resized).observe($('pane'))
document.body.setAttribute('data-ready', '')
