import {
  languages,
  words,
  phrase,
  lens,
  seconds as secondsText,
  explain,
  setButton,
} from './language.mjs'
import { WebGLRenderer } from 'three'
import { wetland, fieldCamera } from './wetland.mjs'
import { sensor, inspect } from './sensor.mjs'
import { evaluate, assignments, entry, goalCount, prompt } from './requests.mjs'
import { controls } from './camera.mjs'
import { journal, writer } from './journal.mjs'
import { input } from './input.mjs'
import { foley } from './sound.mjs'
import { wrap, LOOP } from './track.mjs'

const by = (id) => document.getElementById(id)
function put(id, value) {
  const el = by(id)
  if (el.textContent !== value) el.textContent = value
}
const use = (id, icon) =>
  by(id)
    .querySelector('use')
    .setAttribute('href', '#i-' + icon)
const on = (id, value) => by(id).setAttribute('aria-pressed', String(value))
const scene = by('scene'),
  manual = by('manual'),
  book = by('book')
const params = new URLSearchParams(location.search)
const test = params.has('test'),
  sync = test && params.has('sync')
function preference(key, fallback = false) {
  try {
    return JSON.parse(localStorage.getItem('reedlight-' + key)) ?? fallback
  } catch {
    return fallback
  }
}
function save(key, value) {
  try {
    localStorage.setItem('reedlight-' + key, JSON.stringify(value))
  } catch {}
}

let v,
  probe,
  last,
  io,
  dirty = true,
  redraw = true,
  serial = 0,
  result = null,
  metrics = null
let pending = 0,
  queue = Promise.resolve()
const film = journal(select, brief, () => pending),
  c = controls(),
  sound = foley()
const cameraWriter = writer(sync || (test && params.has('direct')))
let steady = preference('steady', matchMedia('(prefers-reduced-motion: reduce)').matches)
let lite = preference('lite', false),
  grid = preference('grid', false)
let still = steady,
  slow = false,
  goal = null,
  seconds = 0.1,
  ready = false,
  away = false
let displayedW = 0,
  displayedH = 0,
  displayedDpr = 0,
  manualClock = 0,
  previous = null,
  until = 0,
  notice = null,
  failure = null
const clock = () => (test ? manualClock : performance.now())
const modal = () => manual.open || book.open || by('languages').open
const blocked = () => !ready || away || document.hidden
const rerender = () => {
  dirty = true
}
const score = () => assignments.filter((p) => !p.extra && film.has(p.key)).length

function brief(cleared = false) {
  if (cleared) {
    goal = result = metrics = null
    expire()
  }
  if (!goal || film.has(goal)) goal = assignments.find((p) => !film.has(p.key))?.key || null
  const item = entry(goal)
  put(
    'index',
    item
      ? item.extra
        ? words.bonus
        : phrase(words.note, { n: String(assignments.indexOf(item) + 1).padStart(2, '0') })
      : words.complete,
  )
  put('assignment', item ? words[item.key] : words.study)
  put('brief', item ? words[item.key + 'Brief'] : words.explore)
  const count = score() + ' / ' + goalCount
  put('tally', count)
  by('album').setAttribute('aria-label', phrase(words.albumCount, { count }))
  by('app').dataset.goal = goal || 'free'
  rerender()
}
function select(key) {
  goal = key
  brief()
  receipt('tracking')
}
// Time belongs to a visible receipt. A photo can finish while another
// dialog covers the camera. Stop this clock once, including nested dialogs.
let coveredAt = null
function cover() {
  coveredAt ??= clock()
}
function uncover() {
  if (coveredAt === null || modal() || away || document.hidden) return
  if (notice) until += clock() - coveredAt
  coveredAt = null
}
function expire() {
  notice = null
  until = 0
  const message = by('feedback')
  message.replaceChildren()
  delete message.dataset.type
}
// Keep the actual task in view through a successful capture or a goal change.
function receipt(heading, kind = 'info', photo = null) {
  notice = { heading, kind, photo }
  until = (coveredAt ?? clock()) + 2350
  showNotice()
}
function tell(heading, tip) {
  notice = { heading, kind: 'detail', tip }
  until = (coveredAt ?? clock()) + 2350
  showNotice()
}
function showNotice() {
  if (!notice) return
  const { heading, kind, tip, photo } = notice
  const label = by('feedback')
  label.dataset.type = kind
  if (tip) {
    const title = document.createElement('strong')
    title.textContent = words[heading]
    label.replaceChildren(title, ' ' + words[tip])
    return
  }
  const next = document.createElement('span')
  next.className = 'assist'
  next.textContent = ' · ' + by('assignment').textContent + ' · ' + by('brief').textContent
  label.replaceChildren(
    photo ? phrase(words[heading], { title: words[photo] }) : words[heading],
    next,
  )
}
function iconography() {
  on('pause', still)
  on('slow', slow)
  on('guides', grid)
  on('audio', sound.enabled)
  const tag = still ? 'resume' : 'freeze'
  setButton(by('pause'), tag)
  by('pause').querySelector('span').textContent = words[tag + 'Short']
  use('pause', still ? 'play' : 'pause')
  use('audio', sound.enabled ? 'on' : 'off')
  by('timeline').hidden = !still
  by('thirds').hidden = !grid
  by('grid-pref').checked = grid
  by('app').toggleAttribute('data-still', still)
  by('steady').checked = steady
  by('lite').checked = lite
  rerender()
}
function zoom(mm) {
  c.set(clock(), mm)
  rerender()
}
function seek(t) {
  seconds = wrap(t)
  rerender()
}
const millis = () => Math.min(Math.round(seconds * 1000), LOOP * 1000 - 1)
function nudge(delta) {
  const duration = LOOP * 1000
  seek(((millis() + delta + duration) % duration) / 1000)
}
function neutral() {
  io?.neutral()
  sound.reset()
  previous = null
}
function openHelp() {
  cover()
  neutral()
  manual.showModal()
  manual.scrollTop = 0
}
function openBook() {
  cover()
  neutral()
  film.show()
}
function take() {
  if (!last || blocked() || modal()) return
  if (film.stats().clearing) {
    receipt('working')
    return
  }
  if (pending + film.stats().active >= 4) {
    tell('busy', 'busyTip')
    return
  }
  // Reserve color, marks and pose in the same task. The next draw need not
  // wait for GPU readback. Keep journal commits in shutter order.
  const frame = last,
    aim = goal
  const bytes = cameraWriter.copy(scene)
  const synchronous = sync || (test && scene.dataset.immediate === 'true')
  const visible = synchronous
    ? inspect(v, probe.read(frame.id), frame.id)
    : probe.read(frame.id, true)
  const pair = Promise.all([bytes, visible]).catch(() => null)
  pending++
  by('pending').hidden = false
  sound.click()
  if (!steady && clock() >= nextFlash) {
    by('flash').hidden = matchMedia('(prefers-reduced-motion: reduce)').matches
    nextFlash = clock() + 400
  }
  queue = queue
    .then(async () => {
      const output = await pair
      if (!output?.[0]) throw Error('Photo unavailable')
      develop(frame, aim, output[0], output[1])
    })
    .catch(() => tell('lost', 'lostTip'))
    .finally(() => {
      pending--
      by('pending').hidden = pending === 0
      if (book.open) film.paint()
    })
}
function develop(frame, aim, bytes, m) {
  const r = evaluate(frame.state, m, aim)
  metrics = m
  result = {
    ...r,
    id: frame.id,
    pose: frame.pose,
    time: frame.time,
    width: m.width,
    height: m.height,
  }
  const fresh = film.capture(result, bytes)
  if (fresh) {
    receipt('added', 'success', r.key)
  } else if (r.key) {
    receipt('onFile', 'info', r.key)
  } else {
    tell(r.code, r.code + 'Hint')
  }
}
let nextFlash = 0
function connect() {
  io = input({ controls: c, clock, zoom, blocked, dirty: rerender, frozen: () => still })
  for (const d of [book, manual]) {
    new MutationObserver(() => {
      if (!d.open) {
        neutral()
        uncover()
      }
    }).observe(d, { attributes: true, attributeFilter: ['open'] })
    for (const b of d.querySelectorAll('.close')) b.onclick = () => d.close()
  }
  by('last').onclick = by('album').onclick = openBook
  by('help').onclick = openHelp
  by('snap').onclick = take
  by('flash').onanimationend = () => (by('flash').hidden = true)
  by('home').onclick = () => {
    if (manual.open) manual.close()
    neutral()
    c.reset(clock())
    rerender()
  }
  by('find').onclick = () => {
    if (last) {
      c.point(clock(), last.mark.center)
      rerender()
    }
  }
  by('pause').onclick = () => {
    still = !still
    if (still) {
      nudge(0)
      sound.reset()
    }
    previous = null
    iconography()
  }
  by('slow').onclick = () => {
    slow = !slow
    previous = null
    iconography()
  }
  by('guides').onclick = () => {
    save('grid', (grid = !grid))
    iconography()
  }
  by('grid-pref').onchange = by('guides').onclick
  by('steady').onchange = (e) => {
    save('steady', (steady = e.target.checked))
    if (steady) {
      still = true
      sound.reset()
      nudge(0)
    }
    by('flash').hidden = true
    iconography()
  }
  by('lite').onchange = (e) => {
    save('lite', (lite = e.target.checked))
    rerender()
  }
  by('position').oninput = (e) => seek(e.target.valueAsNumber / 1000)
  by('jump').onclick = () => {
    seek(entry(goal)?.seek ?? 7.52)
    receipt('near')
  }
  by('prev').onclick = () => nudge(-10)
  by('next').onclick = () => nudge(10)
  by('audio').onclick = async () => {
    try {
      await sound.toggle(!sound.enabled)
      iconography()
      if (sound.enabled) tell('soundOn', 'soundTip')
    } catch {
      tell('silent', 'silentTip')
    }
  }
  window.addEventListener('blur', () => {
    away = true
    redraw = true
    cover()
    neutral()
  })
  window.addEventListener('focus', () => {
    away = false
    uncover()
    neutral()
  })
  document.addEventListener('visibilitychange', () => {
    redraw = true
    if (!document.hidden) away = false
    if (document.hidden) cover()
    else uncover()
    neutral()
  })
  window.addEventListener('resize', rerender)
  scene.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    error('contextLost')
  })
  scene.addEventListener('webglcontextrestored', () => location.reload())
}
let drawnLite
function size() {
  const w = Math.max(1, scene.clientWidth),
    h = Math.max(1, scene.clientHeight)
  displayedW = w
  displayedH = h
  displayedDpr = devicePixelRatio
  const scale = Math.min(
    lite ? 1 : Math.min(1.6, displayedDpr),
    Math.sqrt((lite ? 510000 : 2360000) / (w * h)),
    4096 / w,
    4096 / h,
  )
  const a = Math.max(1, Math.round(w * scale)),
    b = Math.max(1, Math.round(h * scale))
  if (scene.width !== a || scene.height !== b || !last || drawnLite !== lite) {
    redraw = true
    drawnLite = lite
    v.size(a, b, undefined, lite ? 'center' : 'border')
    c.set(clock(), c.lens, a / b)
  }
}
function draw() {
  size()
  const pose = c.apply(v.camera, clock())
  // UI updates also mark the view dirty. Preserve the color buffer and its
  // matching shutter frame when time, camera and render targets are unchanged.
  if (redraw || last.time !== seconds || Object.keys(pose).some((k) => pose[k] !== last.pose[k])) {
    const { mark, state } = v.draw(seconds)
    last = { time: state.clock, pose, state, mark, id: ++serial }
    redraw = false
  }
  dirty = false
  instruments(last)
}
function instruments({ pose, state }) {
  const mm = Math.round(pose.lens)
  const time = millis()
  if (by('position').valueAsNumber !== time) by('position').value = time
  if (by('lens').valueAsNumber !== mm) by('lens').value = mm
  put('focal', lens(mm))
  put('moment', secondsText(time / 1000))
  by('lens').setAttribute('aria-valuetext', lens(mm, true))
  by('position').setAttribute('aria-valuetext', secondsText(time / 1000, true))
  put(
    'now',
    still
      ? words.paused
      : slow
        ? words.quarter
        : state.action === 'watch'
          ? ''
          : words[state.action + 'Phase'],
  )
  put('hint', prompt(state, goal, words))
}
function update(delta) {
  if (blocked()) return
  io.poll(delta)
  if (modal()) return
  if (until && clock() > until) {
    expire()
  }
  if (!still && delta) {
    const end = seconds + delta * (slow ? 0.00025 : 0.001)
    sound.motion(seconds, end)
    seek(end)
  }
  if (
    dirty ||
    io.moving() ||
    scene.clientWidth !== displayedW ||
    scene.clientHeight !== displayedH ||
    devicePixelRatio !== displayedDpr
  )
    draw()
}
function loop() {
  if (!ready) return
  const now = clock()
  const dt = previous === null ? 0 : Math.max(0, Math.min(100, now - previous))
  previous = now
  update(dt)
  requestAnimationFrame(loop)
}
function report() {
  const latest = film.last()
  return JSON.stringify({
    page: document.body.dataset.page,
    language: words.lang,
    dialog: by('languages').open
      ? 'languages'
      : book.open
        ? 'journal'
        : manual.open
          ? 'controls'
          : null,
    frame: last?.id,
    time: last?.time,
    action: last?.state.action,
    axes: 'millimeters, +Y up, +X right, +Z toward the camera. Yaw right, pitch down in degrees.',
    eye: last?.mark.a.toArray(),
    center: last?.mark.center.toArray(),
    pose: last?.pose,
    buffer: [scene.width, scene.height],
    still,
    slow,
    grid,
    mode: io?.mode,
    steady,
    lite,
    goal,
    count: score(),
    found: film.remember(),
    sound: sound.enabled,
    active: !blocked() && !modal(),
    pending,
    storage: { ...film.stats(), active: film.stats().active + pending },
    writer: cameraWriter.path,
    result,
    metrics,
    latest: latest ? { time: latest.time, key: latest.key, ready: !!latest.url } : null,
  })
}
function error(message) {
  ready = false
  document.body.dataset.page = 'unavailable'
  by('wait').hidden = by('fallback').hidden = false
  failure = message
  put('wait-note', words[message])
  by('wait').querySelector('[data-language]').hidden = false
  by('watch-later').hidden = false
  by('app').inert = true
}
async function start() {
  const load = film.load()
  if (!scene.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true }))
    return error('webgl')
  const renderer = new WebGLRenderer({
    canvas: scene,
    antialias: false,
    preserveDrawingBuffer: true,
  })
  v = wetland(renderer, fieldCamera)
  probe = sensor(v)
  await load
  connect()
  brief()
  iconography()
  draw()
  ready = true
  document.body.dataset.page = 'camera'
  by('wait').hidden = true
  window.render_game_to_text = report
  window.advanceTime = (ms) => {
    if (!Number.isFinite(ms) || ms < 0) return
    if (test) manualClock += ms
    update(ms)
    previous = null
  }
  if (!test) requestAnimationFrame(loop)
}
languages(
  () => {
    cover()
    neutral()
    film.cancelClear()
  },
  () => {
    neutral()
    uncover()
  },
  () => {
    if (failure) {
      put('wait-note', words[failure])
      return
    }
    brief()
    iconography()
    explain(io?.mode)
    if (last) instruments(last)
    film.paint()
    showNotice()
  },
)
start().catch((e) => {
  console.error(e)
  error('unavailable')
})
