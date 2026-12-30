import { START, END, LAST_EARLY, FIRST_LATE, clamp, nearest, angle, sampled, cut } from './motion.mjs'
import { nearPlanes, lenses, offsets, sight as entry, region, rig } from './lens.mjs'
import {
  eventTime,
  run,
  timing,
  sight,
  readHash,
  share,
  pose,
  act,
  play,
  advance,
  seek,
  fmt,
  signed,
  views,
} from './session.mjs'
import { closeUp, inspectSign } from './diagrams.mjs'
import { booth } from './stage.mjs'

const tr = __GLASS_WORDS__
const $ = (id) => document.getElementById(id)
const all = (css) => Array.from(document.querySelectorAll(css))
const set = (id, value) => {
  const el = $(id)
  if (el.textContent !== value) el.textContent = value
}
const display = (id, visible) => {
  $(id).hidden = !visible
}
const label = (el, s) => {
  el.setAttribute('aria-label', s)
  el.title = s
}
const flag = (selector, value) => {
  for (const b of all('[data-' + selector + ']')) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-' + selector) === String(value)))
  }
}
const say = (text) => set('announce', text)
const word = (key, data = {}) => (tr[lang][key] ?? key).replace(/\{(\w+)\}/g, (_, k) => String(data[k]))
const write = (id, key, data) => set(id, word(key, data))
const bool = (x) => (x ? 'hit' : 'clear')
const seconds = (x) => signed(x, 3)
const eventLabel = (x) => {
  const near = [-1, 0, LAST_EARLY, FIRST_LATE].filter((t) => Math.abs(t - x) < 0.001)
  if (!near.length) return seconds(x)
  for (const digits of [3, 4, 5, 6, 7, 8, 9, 12, 15]) {
    const step = 10 ** -digits
    if (near.every((t) => t === x || Math.abs(x - t) > step)) return signed(x, digits)
  }
  return signed(x, 15)
}
const angleText = (x) => fmt((x * 180) / Math.PI, 1) + '°'
const baseURL = 'https://dlcksghl159.github.io/realism-lab/glass/'
const repo = 'https://github.com/dlcksghl159/realism-lab/tree/main/studies/threshold/'
const chambers = { run: '', timing: 'sources/turn.md', sight: 'ink/' }
let { s, lang } = readHash(location.hash, Object.keys(tr))
let epoch = 0,
  baseTime = START,
  lastFrame = 0,
  timer = 0,
  raf = 0,
  boot = true,
  zoomed = false,
  drag = null
let calibration = false,
  latestAction = 0
const stage = booth(() => {
  freeze()
  refresh()
  say(word('no3'))
})
const pointText = (row) => {
  const mm = Math.abs(row.gap) * 1000
  if (row.hit && mm <= 2e-11) return word('resultTouch')
  return word(row.hit ? 'resultHit' : 'resultGap', { d: mm < 0.001 ? '< 0.001' : fmt(mm, 3) })
}
const compare = (trial, variant = 0) => ({ ...sight(trial, variant), speed: s.speed })
const peek = () => compare(s.trial, s.variant)
const timeAt = (x) => ((x - START) / (END - START)) * 100 + '%'

function translate() {
  const page = document.documentElement
  page.lang = lang
  document.title = word('title') + ' · ' + word(s.mode) + ' · Realism Lab'
  $('language').value = lang
  label($('language'), tr[lang].language)
  set('short', tr[lang].short)
  for (const el of all('[data-t]')) el.textContent = word(el.dataset.t)
  for (const el of all('[data-a]')) label(el, word(el.dataset.a))
  label($('full'), word(zoomed ? 'leave' : 'full'))
  for (const button of all('[data-tick]'))
    button.textContent = word('tickCount', { n: button.dataset.tick })
}
function sync() {
  const hash = share(s, lang)
  if (location.hash === hash || (!location.hash && hash === '#en')) return
  try {
    history.replaceState(null, '', hash)
  } catch {
    /* A file viewer may disallow history. Copying still uses the full state. */
  }
}

function runPanel() {
  const card = pose(s),
    preview = s.phase === 'preview',
    finished = preview || s.phase === 'replay'
  const kind = s.turn ? 'orderTurn' : 'orderStay'
  const canTurn = s.phase === 'live' && s.press === null && s.playing
  const heading = preview ? 'reading' : finished ? card.reason : s.press === null ? 'read' : 'turning'
  const note = preview
    ? 'preview'
    : finished
      ? 'reviewLine'
      : s.press === null
        ? s.strict
          ? 'introStrict'
          : 'intro'
        : 'turnText'
  write('sequence', 'order', { n: String(s.index + 1).padStart(2, '0') })
  write('runTitle', heading)
  const when = s.press === null ? word('noInput') : word('at', { t: eventLabel(s.press) })
  write('task', note, { t: eventLabel(s.press ?? 0), order: word(kind), when })
  const action = preview
    ? 'same'
    : finished
      ? 'next'
      : s.phase === 'ready'
        ? 'start'
        : !s.playing
          ? 'resume'
          : canTurn
            ? 'turnNow'
            : 'turning'
  write('actText', action)
  $('actionUse').setAttribute('href', finished ? '#arr' : canTurn || s.playing ? '#turn' : '#go')
  $('action').classList.toggle('hot', canTurn)
  $('action').setAttribute('aria-disabled', String(Boolean(!finished && s.playing && s.press !== null)))
  set('passage', pointText(card))
  set('report', word('micro') + ' · ' + seconds(card.at) + ' s')
  $('reviewBlock').classList.toggle('bad', card.hit)
  display('orders', !finished)
  display('closest', finished)
  display('reviewBlock', finished)
  display('revealText', $('reveal').checked)
  write('revealText', kind)
  $('strict').checked = s.strict
  $('repeat').checked = s.repeat
  $('strict').disabled = $('repeat').disabled = s.phase !== 'ready'
}
function timingPanel() {
  const card = pose(s)
  const tick = Math.round(-60 * s.press)
  flag('tick', tick)
  $('ticks').value = tick
  $('ticks').setAttribute('aria-valuetext', word('tickLabel', { n: tick }))
  set('lead', tick + ' · ' + fmt(-s.press, 3) + ' s')
  closeUp($('detail'), card)
  set('gap', pointText(card))
  $('gap').classList.toggle('danger', card.hit)
  for (const [name, detected] of [
    ['exact', card.hit],
    ['sample', card.ticks > 0],
    ['shift', card.offset > 0],
  ]) {
    write(name, bool(detected))
    $(name).classList.toggle('danger', detected)
  }
  label($('jump'), word('micro') + ' · ' + seconds(card.at) + ' s')
}
function sightPanel() {
  const preset = [0, 1].find((i) => {
    const base = sight(s.trial, i)
    return ['near', 'lens', 'offset', 'side', 'turn', 'press', 'repeat', 'narrow'].every(
      (k) => s[k] === base[k],
    )
  })
  calibration = preset !== undefined
  if (calibration) s.variant = preset
  flag('test', s.trial)
  flag('b', calibration ? s.variant : -1)
  const [a, b] =
    s.trial === 'tip'
      ? ['leftMark', 'rightMark']
      : s.trial === 'wall'
        ? ['wallNear', 'wallFar']
        : ['fullFrame', 'cutFrame']
  for (const btn of all('[data-b]')) btn.textContent = word(btn.dataset.b === '0' ? a : b)
  for (const name of ['near', 'offset', 'lens', 'side']) $(name).value = String(s[name])
  $('narrow').checked = s.narrow
  $('second').checked = s.repeat
  write('sightIntro', s.trial + 'Intro')
}
let painted, marked, priorNarrow
function optics() {
  const shot = stage.image
  // A replay preset and the manual control can name the same picture.
  // Retain its crop. The plan keeps its size when the lens is cropped.
  if (painted !== shot || priorNarrow !== s.narrow) {
    marked = inspectSign($('glass'), stage.canvas, s, shot.view === 'lens')
    painted = shot
    priorNarrow = s.narrow
  }
  const current = Math.abs(s.t - peek().t) < 1e-7 && calibration
  const window = entry(s, s.side)
  if (marked.outside) {
    write('glassTitle', 'noView')
  } else if (marked.live) write('glassTitle', 'frameSize', { w: shot.width, h: shot.height })
  else write('glassTitle', stage.unavailable ? 'modelOnly' : 'planHint')
  label(
    $('glass'),
    word(marked.live ? 'glass' : 'modelOnly') +
      ' · ' +
      word('model') +
      ' · ' +
      word(marked.key) +
      (current && s.trial === 'wall'
        ? ' · ' + word('wallData', { n: s.variant ? (1406).toLocaleString(lang) : 0 })
        : ''),
  )
  if (current && s.trial !== 'crop') {
    write('origin', 'measured')
    if (s.trial === 'tip') write('observed', 'tipData', { n: 240, tip: s.variant ? '0/8' : '9/9' })
    else write('observed', 'wallData', { n: s.variant ? (1406).toLocaleString(lang) : 0 })
  } else {
    write('origin', 'model')
    if (current) write('observed', 'cropData', { t: seconds(window.last) })
    else write('observed', marked.key)
  }
}
function frame(force = false) {
  stage.paint(s, force)
  if (s.mode === 'sight') optics()
  $('time').value = String(s.t)
  const at = seconds(s.t)
  $('time').setAttribute('aria-valuetext', word('timeLabel', { t: at }))
  $('track').style.setProperty('--played', timeAt(s.t))
  if (s.press !== null) $('turnMark').style.left = timeAt(s.press)
  display('turnMark', s.press !== null)
  set('timeText', at + ' s')
  $('back').disabled = s.t <= START
  $('forward').disabled = s.t >= END
}

function refresh(force = false) {
  const mode = s.mode
  flag('mode', mode)
  for (const name of ['run', 'timing', 'sight']) display(name + 'Panel', mode === name)
  const nav = mode === 'run' ? runPanel : mode === 'timing' ? timingPanel : sightPanel
  nav()
  $('playUse').setAttribute('href', s.playing ? '#stop' : s.t >= END ? '#rewind' : '#go')
  label($('play'), word(s.playing ? 'pause' : s.t >= END ? 'playAgain' : 'play'))
  $('speed').value = String(s.speed)
  set('rate', String(s.speed) + '×')
  $('research').href = repo + chambers[mode]
  $('paper').href = repo + chambers[mode]
  $('film').href = (location.protocol === 'file:' ? baseURL : './') + 'film.html#' + lang
  write('topic', mode)
  write('how', mode === 'run' ? 'rule' : mode === 'timing' ? 'geometry' : 'percept')
  write('forSpace', mode === 'run' ? 'action' : 'playKey')
  document.title = word('title') + ' · ' + word(mode) + ' · Realism Lab'
  frame(force)
  flag('view', stage.image.view)
  display('fallback', stage.unavailable)
  for (const btn of all('[data-view]')) btn.disabled = stage.unavailable && btn.dataset.view !== 'plan'
  if (!s.playing && !drag) sync()
  if (!boot) loop()
}
function setEpoch(now) {
  epoch = lastFrame = now
  baseTime = s.t
}
function moveClock(now) {
  if (!s.playing) return
  lastFrame = Math.max(lastFrame, now)
  // Always re-evaluate from the most recent start/resume/speed change.
  s.t = baseTime
  advance(s, (lastFrame - epoch) / 1000)
}
function onFrame(now) {
  raf = 0
  if (!s.playing) return
  moveClock(now)
  if (s.playing) {
    frame()
    loop()
  } else {
    refresh()
    if (s.mode === 'run' && s.phase === 'replay') say(word(pose(s).reason) + ' · ' + pointText(pose(s)))
  }
}
function loop() {
  if (s.playing && !raf && !document.hidden) raf = requestAnimationFrame(onFrame)
}
function freeze() {
  if (s.playing) moveClock(performance.now())
  s.playing = false
  cancelAnimationFrame(raf)
  raf = 0
}
function replace(next) {
  cancelAnimationFrame(raf)
  raf = 0
  s = next
  drag = null
  refresh()
}
function choose(key) {
  replace(key === 'run' ? run() : key === 'timing' ? timing() : sight())
}
function playOrPause() {
  if (s.playing) freeze()
  else {
    play(s)
    setEpoch(performance.now())
  }
  refresh()
}
function command(e) {
  if (s.mode !== 'run') return playOrPause()
  // Stamp a button activation on the presentation clock. A late event can
  // never apply to the following order, even after a long frame.
  const now = performance.now()
  const stamp = e.timeStamp > 0 && e.timeStamp <= now ? e.timeStamp : now
  if (stamp < latestAction) return
  latestAction = stamp
  if (s.playing) {
    const active = s.phase === 'live'
    const when = eventTime(clamp(baseTime + (Math.max(0, stamp - epoch) * s.speed) / 1000, START, END))
    moveClock(now)
    if (active) {
      if (s.press === null && when < END) {
        s.press = when
        say(word('turnText', { t: seconds(when) }))
      }
      return refresh()
    }
  }
  const begin = ['ready', 'live'].includes(s.phase)
  act(s)
  if (begin) say(word('alertRun'))
  setEpoch(now)
  refresh()
}
function view(name) {
  if (stage.unavailable && name !== 'plan') return
  s.view = name
  refresh()
}
function step(direction) {
  if ((direction < 0 && s.t <= START) || (direction > 0 && s.t >= END)) return
  freeze()
  seek(s, s.t + direction / 60)
  refresh()
}
function tryTick(n) {
  const next = timing(n, s.view)
  next.speed = s.speed
  replace(next)
}
// Preserve native button activation (including AT click without pointerdown).
// A release cannot be used for a new purpose under a resting pointer or thumb.
function guarded(button, activate) {
  let arm = null
  const snapshot = () => ({
    session: s,
    phase: s.phase,
    running: s.playing,
    press: s.press,
    ended: s.t >= END,
  })
  const still = () =>
    arm &&
    s === arm.session &&
    s.phase === arm.phase &&
    s.playing === arm.running &&
    s.press === arm.press &&
    s.t >= END === arm.ended
  button.addEventListener('pointerdown', (e) => {
    if (e.button === 0 && e.isPrimary) arm = { ...snapshot(), pointer: e.pointerId }
  })
  button.addEventListener('pointercancel', () => {
    arm = null
  })
  button.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    if (e.repeat) {
      e.preventDefault()
      return
    }
    if (e.key === ' ' && button.id === 'action') {
      // A gameplay Space press starts on keydown even when the action
      // button itself has focus. Other buttons keep their native behavior.
      e.preventDefault()
      arm = null
      activate(e)
      return
    }
    arm = { ...snapshot(), key: e.key }
  })
  button.addEventListener('keyup', (e) => {
    if (button.id === 'action' && e.key === ' ') e.preventDefault()
    if (arm?.key === e.key) {
      if (!still()) e.preventDefault()
      arm = null
    }
  })
  button.addEventListener('blur', () => {
    if (arm?.key) arm = null
  })
  button.addEventListener('click', (e) => {
    const pending = arm?.key || (e.detail > 0 && arm?.pointer !== undefined)
    const valid = !pending || still()
    arm = null
    if (valid) activate(e)
  })
}
function bind() {
  for (const [code, ui] of Object.entries(tr)) {
    const option = new Option(ui.name, code)
    option.lang = code
    $('language').appendChild(option)
  }
  for (const [name, list, show] of [
    ['near', nearPlanes, (n) => fmt(n, 2) + ' m'],
    ['offset', [...offsets].sort((a, b) => a - b), (n) => signed(n, 2) + ' m'],
    ['lens', lenses, (n) => n + '°'],
  ])
    for (const value of list) $(name).add(new Option(show(value), value))
  $('language').onchange = () => {
    freeze()
    lang = $('language').value
    translate()
    refresh()
  }
  $('quality').onchange = () => {
    freeze()
    stage.reset($('quality').value)
    refresh(true)
  }
  $('recover').onclick = () => {
    freeze()
    stage.reset()
    if (s.view === 'plan') s.view = s.mode === 'sight' ? 'lens' : 'ride'
    refresh(true)
  }
  for (const btn of all('[data-mode]'))
    btn.onclick = () => {
      if (s.mode !== btn.dataset.mode) choose(btn.dataset.mode)
    }
  for (const btn of all('[data-view]')) btn.onclick = () => view(btn.dataset.view)
  guarded($('play'), playOrPause)
  guarded($('action'), command)
  $('again').onclick = () => {
    const next = run(s.index)
    replace({ ...next, view: s.view, speed: s.speed, strict: s.strict, repeat: s.repeat })
  }
  $('back').onclick = () => step(-1)
  $('forward').onclick = () => step(1)
  $('speed').onchange = () => {
    moveClock(performance.now())
    s.speed = Number($('speed').value)
    setEpoch(lastFrame)
    refresh()
  }
  for (const key of ['repeat', 'strict'])
    $(key).onchange = () => {
      if (s.phase === 'ready') s[key] = $(key).checked
      refresh()
    }
  $('reveal').onchange = () => refresh()
  const toClosest = () => {
    seek(s, nearest(s.press).at)
    refresh()
  }
  $('jump').onclick = $('closest').onclick = toClosest
  $('watch').onclick = () => {
    seek(s, Math.max(START, s.press - 0.24))
    playOrPause()
  }
  for (const el of all('[data-tick]')) el.onclick = () => tryTick(+el.dataset.tick)
  const inputs = [$('time'), $('ticks')]
  for (const input of inputs) {
    input.onpointerdown = () => {
      drag = input
    }
    input.onchange = () => {
      drag = null
      sync()
    }
    input.onpointerup =
      input.onpointercancel =
      input.onlostpointercapture =
        () => {
          drag = null
          sync()
        }
  }
  $('time').oninput = () => {
    seek(s, Number($('time').value))
    refresh()
  }
  $('ticks').oninput = () => {
    const next = timing(+$('ticks').value, s.view)
    s = { ...next, speed: s.speed }
    refresh()
  }
  for (const el of all('[data-test]')) el.onclick = () => replace(compare(el.dataset.test))
  for (const el of all('[data-b]')) el.onclick = () => replace(compare(s.trial, +el.dataset.b))
  $('restorePose').onclick = () => replace(peek())
  for (const field of ['side', 'offset', 'near', 'lens', 'narrow', 'second'])
    $(field).onchange = () => {
      freeze()
      const el = $(field)
      s[field === 'second' ? 'repeat' : field] = el.type === 'checkbox' ? el.checked : Number(el.value)
      if (!stage.unavailable) s.view = 'lens'
      refresh()
    }
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || $('manual').open)
      return
    if (e.target.closest?.('input,select,textarea,summary,[contenteditable]')) return
    if (e.code === 'Space' && e.target.closest?.('button,a')) {
      if (e.repeat) e.preventDefault()
      return
    }
    if (!['Space', 'KeyK', 'ArrowLeft', 'ArrowRight', 'KeyV', 'KeyF'].includes(e.code)) return
    e.preventDefault()
    if (e.repeat && !e.code.startsWith('Arrow')) return
    if (e.code === 'Space') command(e)
    else if (e.code === 'KeyK') playOrPause()
    else if (e.code === 'KeyV') view(views[(views.indexOf(s.view) + 1) % 3])
    else if (e.code === 'KeyF') fullscreen()
    else step(e.code === 'ArrowLeft' ? -1 : 1)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && s.playing) {
      freeze()
      refresh()
      say(word('lost'))
    }
  })
  window.addEventListener('pagehide', () => {
    freeze()
    sync()
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh(true)
  })
  window.addEventListener('hashchange', () => {
    freeze()
    ;({ s, lang } = readHash(location.hash, Object.keys(tr)))
    translate()
    refresh()
  })
  $('copyLink').onclick = async () => {
    freeze()
    refresh()
    const href = baseURL + share(s, lang)
    try {
      await navigator.clipboard.writeText(href)
      say(word('copied'))
      write('toast', 'copied')
      display('toast', true)
      clearTimeout(timer)
      timer = setTimeout(() => display('toast', false), 1800)
    } catch {
      $('url').value = href
      if (!$('manual').open) $('manual').showModal()
      $('url').select()
    }
  }
  $('full').onclick = fullscreen
  document.addEventListener('fullscreenchange', () => {
    zoomed = !!document.fullscreenElement
    label($('full'), word(zoomed ? 'leave' : 'full'))
  })
  display('full', !!document.documentElement.requestFullscreen && document.fullscreenEnabled)
}
async function fullscreen() {
  if ($('full').hidden) return
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    display('full', false)
  }
}

function report() {
  const info = pose(s)
  return JSON.stringify({
    lang,
    ...s,
    picture: stage.image,
    fallback: stage.unavailable,
    coordinates:
      'meters. x right, z forward. Brass line at z=0. t in seconds. At 1 m/s the center is at z=t.',
    action: s.mode === 'run' ? $('actText').textContent : $('play').getAttribute('aria-label'),
    yawDegrees: angleText(angle(s.t, s.press)),
    atLine: cut(s.t, s.press),
    closest: { time: info.at, gapMm: info.gap * 1000, contact: info.hit, side: info.side },
    samplesHz60: sampled(s.press),
    outcome: s.mode === 'run' && s.phase === 'replay' ? info.reason : null,
    sign:
      s.mode === 'sight'
        ? { ...region(rig({ ...s, view: 'lens' }, s.t), s.side), message: $('observed').textContent }
        : null,
  })
}
bind()
translate()
refresh()
boot = false
new ResizeObserver(() => frame()).observe($('stage'))
window.render_game_to_text = report
window.advanceTime = (ms) => {
  if (!Number.isFinite(ms) || ms < 0) return
  if (s.playing) {
    advance(s, ms / 1000)
    setEpoch(performance.now())
    refresh()
  }
}
document.body.dataset.ready = 'true'
