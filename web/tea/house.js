import {
  begin,
  choose,
  serve,
  next,
  undo,
  step,
  blocked,
  ticket,
  garnishes,
  days,
  shuffle,
  remaining,
  current,
} from './orders.mjs'
import { $, initialize, paint, summary, icon } from './receipt.js'
import { file, letters } from './post.mjs'
import { previous, practice } from './practice.mjs'
import { look } from './framing.mjs'
import { length } from './ritual.mjs'
import { restore, save, key } from './bookmark.mjs'
import { gamepad } from './pad.mjs'
import { switchDesk, rates } from './switch.js'
import { folio } from './folio.js'
import { studio } from './photo.js'
import { audioDesk } from './foley.js'

const params = new URL(location.href).searchParams
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const narrow = matchMedia('(max-width:1050px) and (orientation:portrait), (max-width:600px)')
const view = $('table'),
  center = $('centerpiece'),
  desk = audioDesk(),
  pad = gamepad()
let raw
try {
  raw = localStorage.getItem(key)
} catch {}
const bookmark = restore(raw, reduced.matches)
const { opts, stamps } = bookmark
let s = bookmark.s,
  recent = previous(bookmark.recent),
  albumPages = letters(bookmark.pages)
const day = days[Number(params.get('day')) - 1],
  seed = Number(params.get('table'))
const linked = Number.isInteger(seed) && seed > 0 && seed < 1e6 ? shuffle(seed) : day
// A link must go through the same replacement choice as an in-game deal.
const protect = linked && s.log.length > 0 && s.phase !== 'won'
if (linked && !protect) {
  albumPages = file(s, albumPages)
  s = begin(linked)
}
if (params.has('read')) opts.read = true
if (params.has('covered')) opts.clues = 'covered'
if (params.has('still')) opts.still = true
if (reduced.matches) opts.fast = true
opts.scan = params.has('scan')
opts.rate = opts.scan && rates.includes(Number(params.get('scan'))) ? Number(params.get('scan')) : 1.75
let room = null,
  status = 'loading',
  seconds = 0,
  manual = false,
  prev = 0,
  painted = -1,
  pending = true
let mode = 'game',
  beforePhoto = null,
  waiting = null,
  generation = 0,
  timer,
  hideTimer
let autoPhoto = params.has('watch') || params.has('inspect')
let soundRun = 0,
  queuedSound = false
const invalidate = () => {
  pending = true
}
const book = folio({
  pause,
  resume,
  context: () => ({
    s,
    opts,
    stamps,
    status,
    recent,
    upcoming: waiting?.name,
    pages: file(s, albumPages),
  }),
  selectTable: (n) => ask(shuffle(n), 'tableNo'),
})
const album = studio({
  leave,
  notify,
  invalidate,
  click: () => desk.play('put'),
  freeze: () => opts.fixed,
})
const switches = switchDesk(
  opts,
  () => ({
    panel: book.panel,
    photo: mode === 'photo',
    clean: album.state.clean,
    movie: album.state.movie,
    phase: s.phase,
    title: s.deal.name,
    index: s.log.length,
  }),
  () => album.input('hide'),
)
initialize()
function notify(text) {
  $('notice').textContent = text
}
function toast(text) {
  notify(text)
  const w = $('toast')
  w.hidden = false
  w.textContent = text
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => (w.hidden = true), 2050)
}
function store() {
  try {
    localStorage.setItem(key, save(s, opts, stamps, recent, albumPages))
  } catch {}
}
function clearLaunch() {
  // A shared link starts that deal exactly once. A refresh resumes play.
  if (['day', 'table', 'covered', 'inspect', 'watch', 'still', 'read'].some((k) => params.has(k))) {
    for (const k of ['day', 'table', 'covered', 'inspect', 'watch', 'still', 'read']) params.delete(k)
    try {
      history.replaceState(
        null,
        '',
        location.pathname + (params.size ? '?' + params : '') + location.hash,
      )
    } catch {}
  }
}
function remember() {
  clearLaunch()
  store()
}
function water() {
  if (s.phase === 'pour' && mode === 'game' && !book.panel && !document.hidden)
    desk.play('water', s.flow)
}
function pause() {
  desk.stop()
  pad.clear()
  prev = 0
}
function resume() {
  prev = 0
  pending = true
  water()
}
function soundIcon() {
  $('sound').setAttribute('aria-pressed', String(opts.sound))
  $('sound').innerHTML = icon(opts.sound ? 'sound' : 'mute')
  if (book.panel === 'controls') book.refresh()
}
async function toggleSound() {
  const id = ++soundRun
  queuedSound = !queuedSound
  const on = await desk.power(queuedSound)
  if (id !== soundRun) return
  if (queuedSound && !on) toast('Sound unavailable on this device.')
  queuedSound = opts.sound = on
  soundIcon()
  if (!on) return
  if (s.phase === 'pour') water()
  else desk.play('put')
}
function refresh() {
  document.body.classList.toggle('contrast', !!opts.contrast)
  document.body.classList.toggle('shortcuts-off', !opts.shortcuts)
  document.body.classList.toggle('switches', opts.scan)
  paint(s, opts, albumPages)
  reading()
  if (status !== 'live') {
    const poster = ['house', 'house-bloom', 'house-mint'][s.pick]
    $('still').src = 'art/' + poster + '.webp'
  }
  pending = true
}
function update(value) {
  if (value === s) return
  if (s.phase === 'pour' && value.phase !== 'pour') desk.stop()
  s = value
  if (s.phase === 'won' && days.includes(s.deal)) stamps.add(1 + days.indexOf(s.deal))
  if (s.phase === 'pour') water()
  refresh()
  notify(summary(s, albumPages))
  remember()
}
// A font or spacing preference can change while the window stays the same size.
const ruler = document.createElement('span')
ruler.id = 'measure'
ruler.textContent = 'The last cup'
ruler.setAttribute('aria-hidden', 'true')
document.body.append(ruler)
const shortWindow = matchMedia('(max-height:340px), (max-width:600px) and (max-height:553px)')
function reading() {
  const st = getComputedStyle(ruler)
  const large =
    parseFloat(st.fontSize) > 18 ||
    parseFloat(st.lineHeight) > parseFloat(st.fontSize) * 1.24 ||
    parseFloat(st.letterSpacing) > 0.45 ||
    parseFloat(st.wordSpacing) > 1
  const auto = large || shortWindow.matches
  const on = opts.read || auto
  if (on !== document.body.classList.contains('reading')) {
    document.body.classList.toggle('reading', on)
    pending = true
  }
}
new ResizeObserver(reading).observe(ruler)
shortWindow.addEventListener('change', reading)
function size() {
  const w = Math.max(1, view.clientWidth),
    h = Math.max(1, view.clientHeight)
  const dpr = Math.min(devicePixelRatio, 2, Math.sqrt((innerWidth <= 820 ? 1270000 : 2420000) / (w * h)))
  room?.resize(w, h, dpr)
  pending = true
}
function context() {
  const width = view.clientWidth,
    height = view.clientHeight
  const rect = center.getBoundingClientRect()
  const read = document.body.classList.contains('reading')
  return {
    width,
    height,
    area: read ? width : Math.max(240, 2 * rect.left + rect.width),
    portable: read || narrow.matches,
    fixed: opts.fixed,
    flow: s.flow,
  }
}
function draw() {
  if (!room) return
  const options =
    mode === 'photo'
      ? album.shot(seconds, view.clientWidth / view.clientHeight)
      : {
          ...look(context()),
          clock: opts.fixed ? 0 : seconds,
          mist: 0.57,
          flow: s.flow,
          choice: garnishes[s.pick],
        }
  room.draw(options)
  painted = seconds
  pending = false
}
function advance(dt) {
  if (book.panel || document.hidden) return
  seconds += dt
  if (mode === 'photo') album.advance(dt)
  else if (s.phase === 'pour') {
    const after = step(s, dt)
    if (after.phase !== s.phase) update(after)
    else s = after
  }
  if (
    pending ||
    (mode === 'photo' ? album.state.playing : s.phase === 'pour') ||
    (!opts.fixed && seconds - painted >= 1 / 25)
  )
    draw()
}
function animate(t) {
  const dt = prev ? Math.max(0, Math.min(0.12, (t - prev) * 0.001)) : 0
  prev = t
  if (!document.hidden && document.hasFocus() && padEnabled) readPad()
  if (!manual) advance(dt)
  else if (pending) draw()
  switches.reconcile(manual ? 0 : dt)
  requestAnimationFrame(animate)
}

function select(k) {
  if (s.phase !== 'order') return
  if (k !== s.pick) desk.play('click')
  update(choose(s, k))
}
function start(deal) {
  waiting = null
  albumPages = file(s, albumPages)
  if (deal.history) recent = deal.history
  update(begin(deal))
  book.close()
  desk.play('turn')
}
function ask(deal, from) {
  if (!deal) return
  if (!s.log.length || s.phase === 'won') return start(deal)
  waiting = deal
  book.open('replace', from)
}
const random = () => shuffle(1 + Math.floor(Math.random() * 999999))
function takeBack() {
  if (!s.log.length) return
  update(undo(s))
  desk.play('turn')
}
function primary() {
  if (s.phase === 'order') {
    if (blocked(s)) return notify(blocked(s))
    const accepted = serve(s)
    if (opts.fast || status !== 'live') {
      update(step(accepted, length))
      desk.play('put')
    } else update(accepted)
  } else if (s.phase === 'short') takeBack()
  else if (s.phase === 'won') start((!s.deal.seed && days[days.indexOf(s.deal) + 1]) || practice(recent))
  else {
    update(next(s))
    desk.play('turn')
  }
}
function enter(film = false) {
  if (status !== 'live') {
    if (status === 'loading') toast('The scene is still loading.')
    else book.open('controls')
    return
  }
  mode = 'photo'
  book.close()
  beforePhoto = document.activeElement
  pause()
  album.show(s.pick, film)
  size()
}
function leave() {
  mode = 'game'
  desk.stop()
  size()
  resume()
  if (beforePhoto?.isConnected && beforePhoto !== document.body)
    beforePhoto.focus({ preventScroll: true })
}
function configureScan(on, rate) {
  opts.scan = on
  opts.rate = rate
  if (on) params.set('scan', String(rate))
  else params.delete('scan')
  try {
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : '') + location.hash)
  } catch {}
  switches.unpark()
  refresh()
  book.refresh(on ? 'rate' : 'scan')
}
function setting(k) {
  if (k === 'still') {
    if (status === 'loading') return
    opts.still = status !== 'still'
    if (opts.still) fallback()
    else launch()
  } else opts[k] = !opts[k]
  if (k === 'fast' && opts.fast && s.phase === 'pour') update(next(s))
  refresh()
  if (k === 'read') remember()
  else store()
  book.refresh(k)
}
function intent(k) {
  if (!k) return
  if (mode === 'photo') return album.input(k)
  if (k.startsWith('choose-')) {
    book.close()
    select(+k.at(-1))
    return
  }
  if (k.startsWith('day-')) return ask(days[+k.at(-1) - 1], k)
  if (k.startsWith('clues-')) {
    opts.clues = k.slice(6)
    refresh()
    remember()
    book.close()
    toast({ full: 'All orders', next: 'One order ahead', covered: 'Future orders covered' }[opts.clues])
    return
  }
  if (['menu', 'book', 'post', 'test', 'days', 'help', 'controls', 'hint'].includes(k)) {
    if (k === 'hint') {
      if (s.phase !== 'order') return
      if (!s.seenHint) {
        s = { ...s, seenHint: true }
        store()
      }
    }
    return book.open(k, k)
  }
  if (k === 'scan') return opts.scan ? book.open('stop', k) : configureScan(true, opts.rate)
  if (k === 'rate') return configureScan(true, rates[(rates.indexOf(opts.rate) + 1) % rates.length])
  if (k === 'stop-scan') {
    book.back()
    return configureScan(false, opts.rate)
  }
  if (k === 'back-scan') return book.back()
  if (['fast', 'fixed', 'contrast', 'still', 'shortcuts', 'read'].includes(k)) return setting(k)
  const actions = {
    primary,
    close: book.close,
    back: book.back,
    'read-page': book.pageStep,
    undo: takeBack,
    sound: toggleSound,
    camera: () => enter(),
    random: () => ask(random(), k),
    practice: () => ask(practice(recent), k),
    reset: () => ask(s.deal, k),
    confirm: () => {
      if (waiting) start(waiting)
    },
    finish: () => {
      update(next(s))
      book.close()
    },
  }
  actions[k]?.()
}

function source(type) {
  if (document.body.dataset.input === type) return
  document.body.dataset.input = type
  if (opts.pad !== (type === 'gamepad')) {
    opts.pad = type === 'gamepad'
    paint(s, opts, albumPages)
  }
}
let padEnabled = typeof navigator.getGamepads === 'function'
function readPad() {
  let devices
  try {
    devices = Array.from(navigator.getGamepads())
  } catch {
    padEnabled = false
    return
  }
  if (opts.pad && !devices.some((p) => p?.connected && p.mapping === 'standard')) source('keyboard')
  const commands = pad.poll(devices)
  if (!pad.selecting) switches.release('pad')
  for (const command of commands) {
    source('gamepad')
    if (command === 'confirm' && opts.scan && !switches.snapshot().paused) switches.press('pad')
    else if (book.panel) book.navigate(command)
    else if (mode === 'photo') album.input(command)
    else if (['left', 'right', 'up', 'down'].includes(command))
      select((s.pick + (['left', 'up'].includes(command) ? 2 : 1)) % 3)
    else intent({ start: 'menu', cancel: 'menu', confirm: 'primary' }[command] || command)
  }
}
source(matchMedia('(pointer:coarse)').matches ? 'touch' : 'keyboard')
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (
    !el ||
    el.disabled ||
    (book.panel && !el.closest('#page')) ||
    (mode === 'photo' && !el.closest('#tour'))
  )
    return
  if (el.hasAttribute('data-pick')) select(Number(el.dataset.pick))
  else intent(el.dataset.action)
})
document.addEventListener('pointerdown', (e) =>
  source(e.pointerType === 'pen' ? 'touch' : e.pointerType),
)
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
  source('keyboard')
  if (switches.keyDown(e)) return
  if (!opts.shortcuts && /^[0-9a-z]$/i.test(e.key)) return
  const k = e.key.toLowerCase()
  const confirm = k === 'enter' || k === ' '
  if (e.repeat && (confirm || k === 'escape')) {
    e.preventDefault()
    return
  }
  if (book.panel && k === 'escape') {
    e.preventDefault()
    book.back()
    return
  }
  if (book.panel || k === 'tab') return
  if (mode === 'photo') {
    if (k === 'enter' && e.target.closest('button')) return
    if (e.target.tagName === 'INPUT' && k.startsWith('arrow')) return
    const cmd = {
      escape: 'leave',
      v: 'hide',
      ' ': 'play',
      enter: 'play',
      c: 'compare',
      f: 'film',
      r: 'reset-view',
      arrowleft: 'left',
      arrowright: 'right',
      arrowup: 'up',
      arrowdown: 'down',
      '+': 'zin',
      '=': 'zin',
      '-': 'zout',
      1: 'inspect-0',
      2: 'inspect-1',
      3: 'inspect-2',
    }[k]
    if (cmd) {
      e.preventDefault()
      if (!e.repeat || k.startsWith('arrow') || cmd === 'zin' || cmd === 'zout') album.input(cmd)
    }
    return
  }
  if (e.repeat) return
  const action = { escape: 'menu', u: 'undo', h: 'hint', b: 'book', v: 'camera', m: 'sound' }[k]
  if (confirm) {
    if (e.target.closest('button')) return
    primary()
  } else if (action) intent(action)
  else {
    const index = ['1', '2', '3'].indexOf(k)
    if (index !== -1) select(index)
    else if (k === 'arrowleft' || k === 'arrowright') select((s.pick + (k === 'arrowright' ? 1 : 2)) % 3)
    else return
    if (s.phase === 'order' && document.activeElement.closest('button'))
      $('primary').focus({ preventScroll: true })
  }
  e.preventDefault()
})
function indicate() {
  $('camera').setAttribute('aria-disabled', String(status === 'loading'))
  $('camera').hidden = status === 'still'
  $('mediaNote').hidden = status !== 'still'
  $('mediaNote').textContent = 'Still view · All orders are playable'
  if (book.panel === 'controls' || book.panel === 'menu') book.refresh()
}
function fallback() {
  clearTimeout(timer)
  generation++
  status = 'still'
  const old = room
  room = null
  document.body.classList.remove('live')
  if (mode === 'photo') album.input('leave')
  if (old) old.dispose()
  if (s.phase === 'pour') update(next(s))
  if (book.panel === 'resume') book.close()
  indicate()
  refresh()
}
async function launch() {
  if (opts.still && !autoPhoto) return fallback()
  const id = ++generation
  status = 'loading'
  indicate()
  timer = setTimeout(() => {
    if (id === generation) fallback()
  }, 16000)
  try {
    const { porcelain } = await import('./porcelain.js')
    if (id !== generation) return
    const prepared = await porcelain(view, { small: innerWidth <= 740 })
    if (id !== generation) {
      prepared.dispose()
      return
    }
    room = prepared
    size()
    // Prepare the glass pass and impact bubbles before the first interactive pour.
    room.draw({ flow: 1.52, choice: 'mint', mist: 0.57 })
    draw()
    clearTimeout(timer)
    document.body.classList.add('live')
    status = 'live'
    indicate()
    if (autoPhoto && !book.panel) {
      autoPhoto = false
      enter(params.has('watch'))
      if (album.state.movie && reduced.matches) album.input('play')
      if (params.has('compare') && !album.state.movie) album.input('compare')
    }
  } catch (e) {
    if (id !== generation) return
    console.warn('Still view', String(e))
    fallback()
  }
}
view.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fallback()
})
view.addEventListener('webglcontextrestored', () => {
  if (!opts.still && status === 'still') launch()
})
addEventListener('resize', size)
new ResizeObserver(size).observe(view)
addEventListener('blur', () => pad.clear())
document.addEventListener('visibilitychange', () => {
  prev = 0
  if (document.hidden) {
    pause()
    if (!book.panel && mode === 'game' && s.phase === 'pour') book.open('resume')
  }
})
reduced.addEventListener('change', () => {
  if (!reduced.matches) return
  opts.fixed = opts.fast = true
  if (s.phase === 'pour') update(next(s))
  if (mode === 'photo' && album.state.playing) album.input('play')
  if (book.panel === 'controls') book.refresh()
  invalidate()
})
window.render_game_to_text = () =>
  JSON.stringify({
    mode,
    status,
    reading: document.body.classList.contains('reading'),
    phase: s.phase,
    guest: current(s) + 1,
    title: s.deal.name,
    queue: s.deal.queue,
    stock: remaining(s),
    history: s.log,
    choice: garnishes[s.pick],
    scan: switches.snapshot(),
    caller: ticket(s).name,
    flow: s.flow,
    options: opts,
    panel: book.panel,
    summary: summary(s, albumPages),
    stamps: [...stamps],
    letters: file(s, albumPages).map(Boolean),
    practice: recent.length,
    seenHint: s.seenHint,
    table: s.deal.seed,
    photo: mode === 'photo' ? album.state : null,
  })
window.advanceTime = (ms) => {
  if (!Number.isFinite(ms) || ms < 0) return
  manual = true
  advance(ms / 1000)
  draw()
  switches.reconcile(ms / 1000)
}
refresh()
notify(summary(s, albumPages))
if (protect) {
  clearLaunch()
  ask(linked)
}
animate(0)
launch()
