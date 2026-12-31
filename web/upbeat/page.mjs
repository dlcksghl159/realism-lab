/** Three ways to inspect a jump. Replay choices live only in this tab. */
const languages = __TRANSLATIONS__
const $ = (id) => document.getElementById(id)
const all = (selector) => [...document.querySelectorAll(selector)]
const press = (b, v) => b.setAttribute('aria-pressed', String(v))
const set = (key, s) => {
  if ($(key).textContent !== s) $(key).textContent = s
}
function icon(b, name) {
  b.querySelector('use').setAttribute('href', '#ic-' + name)
}
const array = (key) => all('[data-' + key + ']')
const setButtons = (key, selected) => {
  for (const b of array(key)) press(b, String(selected) === b.dataset[key])
}
let locale = 'en',
  words = languages.en
const tr = (id, args = {}) => words[id].replace(/\{(\w+)\}/g, (_, k) => String(args[k]))
const formats = new Map()
function fmt(num, places = 0) {
  const k = locale + places
  if (!formats.has(k))
    formats.set(
      k,
      new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }),
    )
  return formats.get(k).format(num)
}
function label(id, text) {
  $(id).setAttribute('aria-label', text)
}
function tip(id, value) {
  label(id, value)
  $(id).title = value
}
function translate() {
  words = languages[locale]
  document.documentElement.lang = locale
  document.title = tr('title') + ' · Realism Lab'
  document.querySelector('meta[name="description"]').content = tr('description')
  $('lang').value = locale
  for (const x of array('t')) x.textContent = tr(x.dataset.t)
  for (const b of array('label')) b.setAttribute('aria-label', tr(b.dataset.label))
  for (const b of array('tip')) tip(b.id, tr(b.dataset.tip))
}

const roof = createRoof($('art'))
const ink = $('marks').getContext('2d')
const path = 'https://dlcksghl159.github.io/realism-lab/upbeat/'
let s,
  clock,
  running = false,
  raf = 0,
  playingFrom = 0,
  origin = null,
  poster = true
let session,
  lastFrame = ''
const blind = () => s.mode === 'blind',
  line = () => s.mode === 'line'
const point = () => probe(clock, s.gate, s.height, s.body)
const modeInfo = () => (s.tick < 0 ? 'waiting' : s.tick >= s.n ? 'home' : 'air')
const airtime = (n) => tr('secondUnit', { s: fmt(n / 60, n === 60 ? 0 : 1) })
const publicLink = () => path + routeOf(s)
function remember() {
  const hash = routeOf(s)
  if (location.hash !== hash)
    try {
      history.replaceState(null, '', hash)
    } catch {}
  if ($('url').value !== publicLink()) {
    $('url').value = publicLink()
    $('url').parentElement.hidden = true
    set('copyMsg', '')
  }
}
function refreshClock() {
  clock = jumpClock(s.n, blind() ? session.order[session.cut] : s.take, s.curve)
}
function newSession() {
  session = { order: shuffled(), cut: 0, seen: new Set(), choice: null }
}
function openFromHash() {
  halt()
  s = routeFrom(location.hash, Object.keys(languages))
  locale = s.locale
  translate()
  newSession()
  poster = location.hash.split('/').length < 7 && s.mode === 'jump'
  repaint()
}
function pixelScale() {
  const w = $('screen').getBoundingClientRect().width * (devicePixelRatio || 1)
  return w > 1440 ? 2 : w > 1000 ? 1.5 : 1
}
function marks(b, w) {
  if (!line()) return
  const g = point(),
    x = g.x,
    y = g.y
  ink.setTransform(w / 960, 0, 0, w / 960, 0, 0)
  ink.clearRect(0, 0, 960, 540)
  const thick = Math.max(1, Math.min(1.65, 680 / Math.max($('screen').clientWidth, 1)))
  function stroke(color, size, dash = []) {
    ink.lineWidth = size * thick
    ink.strokeStyle = color
    ink.lineJoin = 'round'
    ink.lineCap = 'round'
    ink.setLineDash(dash)
    ink.stroke()
  }
  const guide = (fn, c, w, d) => {
    ink.beginPath()
    fn()
    stroke('#fffef4', w + 2.6, d)
    stroke(c, w, d)
  }
  guide(
    () => {
      ink.moveTo(x, 74)
      ink.lineTo(x, 397)
    },
    '#1d3c50',
    1.4,
    [3, 6],
  )
  guide(
    () => {
      ink.moveTo(x - 61, y)
      ink.lineTo(x + 61, y)
    },
    '#172e42',
    3.2,
  )
  const radius = 8.7 * thick
  const gx = b.root.x,
    gy = 397 - 584 * b.u * (1 - b.u)
  if (Math.abs(gy - b.root.y) > 0.05) {
    guide(
      () => {
        ink.moveTo(gx, gy)
        ink.lineTo(gx, b.root.y)
      },
      '#153552',
      1.25,
    )
  }
  ink.beginPath()
  const a = radius * 0.67
  ink.moveTo(gx, gy - a)
  ink.lineTo(gx + a, gy)
  ink.lineTo(gx, gy + a)
  ink.lineTo(gx - a, gy)
  ink.closePath()
  stroke('#fffef4', 2.1)
  ink.fillStyle = '#095884'
  ink.fill()
  guide(() => ink.arc(b.root.x, b.root.y, radius, 0, 2 * Math.PI), '#b83711', 2.65)
}
function draw(force = false) {
  const a = instant(clock, s.tick, s.body)
  const scale = pixelScale(),
    width = 960 * scale,
    height = 540 * scale
  const key = [...Object.values(a), s.rig, width].join('/')
  if (key !== lastFrame || force || !framePose) {
    framePose = roof.draw({ ...a, rig: s.rig, width, height })
    lastFrame = key
  }
  if ($('marks').width !== width) {
    $('marks').width = width
    $('marks').height = height
  }
  marks(framePose, width)
}
let framePose = null

function bar() {
  const i = s.tick
  $('scrub').value = i
  const txt = tr('frameValue', { i: fmt(i), n: fmt(s.n) })
  const t = tr(modeInfo()) + ' · ' + txt
  $('scrub').setAttribute('aria-valuetext', t)
  set('stamp', i < 0 ? '−' + fmt(-i) : i > s.n ? '+' + fmt(i - s.n) : fmt(i) + ' / ' + fmt(s.n))
  $('prev').disabled = i === -before
  $('next').disabled = i === s.n + after
  const action = running
    ? 'stop'
    : poster
      ? 'go'
      : i === s.n + after
        ? 'again'
        : i === -before
          ? 'start'
          : 'keep'
  set('playing', tr(action))
  icon($('play'), running ? 'pause' : i === s.n + after ? 'again' : 'play')
  label('screen', tr(line() ? 'lineAction' : 'jumpHere'))
  if (!running) {
    const p = instant(clock, i, s.body)
    set(
      'sceneText',
      tr('scene') +
        ' ' +
        t +
        ' ' +
        tr('position', { x: fmt(584 * p.heightPhase * (1 - p.heightPhase), 2) }),
    )
  }
}
function adjust() {
  const path = (i) => ((i + before) / (s.n + before + after)) * 100 + '%'
  for (const [id, t] of [
    ['off', 0],
    ['contact', s.n],
    ['here', s.gate],
  ])
    $(id).style.setProperty('--left', path(t))
  $('here').hidden = !line()
  $('scrub').max = s.n + after
  $('gate').max = s.n - 1
  $('gate').value = s.gate
  $('height').value = s.height
  $('rig').checked = s.rig
  $('curve').value = s.curve
  $('duration').value = s.n
  $('rate').value = s.rate
  for (let opt of $('duration').options) opt.textContent = airtime(+opt.value)
  for (let opt of $('rate').options) {
    const n = +opt.value
    opt.textContent = fmt(n, n === 1 ? 0 : n === 0.5 ? 1 : 2) + '×'
  }
  set('peak', tr('atTick', { i: fmt(clock.apex) }))
  set('fast', fmt(clock.maxSpeed, 2) + '×')
  set('hint', tr(s.take === 'N' ? 'still' : s.body ? 'loose' : 'fixed'))
}

function scoring() {
  if (!line()) return
  const p = point()
  set('at', tr('atTick', { i: s.gate }))
  set('high', fmt(s.height) + ' px')
  set('rHeight', fmt(p.rule, 2) + ' px')
  set('dHeight', fmt(p.drawing, 2) + ' px')
  set('rScore', tr(p.clears ? 'clears' : 'misses'))
  set('dScore', tr(p.shown ? 'clears' : 'misses'))
  const gap = Math.abs(p.rule - p.drawing)
  const extent = Math.max(Math.abs(s.height - p.rule), Math.abs(s.height - p.drawing), 0.1)
  for (const [id, x, v] of [
    ['gameDot', 31, p.rule],
    ['artDot', 95, p.drawing],
  ]) {
    $(id).setAttribute(
      'transform',
      'translate(' + x + ' ' + (50 + ((s.height - v) * 34) / extent) + ')',
    )
  }
  set(
    'holds',
    tr(p.clears === p.shown ? 'match' : 'mismatch', { i: s.gate }) +
      ' ' +
      tr(gap < 1e-9 ? 'together' : 'apart', { x: fmt(gap, 2) }),
  )
  $('cross').dataset.same = String(p.clears === p.shown)
  $('gate').setAttribute('aria-valuetext', tr('atTick', { i: s.gate }))
  $('height').setAttribute('aria-valuetext', fmt(s.height) + ' px')
}
function trials() {
  if (!blind()) return
  const { cut, seen, choice, order } = session
  const done = choice !== null
  setButtons('cut', cut)
  setButtons('choice', choice)
  for (const b of array('cut')) {
    const i = +b.dataset.cut
    const watched = seen.has(i)
    const active = i === cut && running
    b.querySelector('span').textContent = tr(
      done ? takeNames[order[i]] : active ? 'stop' : watched ? 'watched' : 'watch',
    )
    b.dataset.seen = String(watched)
    icon(b, active ? 'pause' : watched ? 'check' : 'play')
  }
  for (const b of array('choice')) b.disabled = seen.size < 3 || done
  set(
    'notice',
    done
      ? choice === 3
        ? tr('tied')
        : tr('picked', { a: 'ABC'[choice] })
      : tr('last', { n: seen.size }),
  )
}
function repaint() {
  refreshClock()
  document.body.dataset.modeNow = s.mode
  setButtons('mode', s.mode)
  setButtons('bind', s.body ? 'body' : 'pose')
  setButtons('take', s.take)
  $('edit').hidden = blind()
  $('editFoot').hidden = line()
  $('blind').hidden = !blind()
  for (const id of ['cross', 'aim', 'marks']) $(id).hidden = !line()
  adjust()
  draw()
  bar()
  scoring()
  trials()
  remember()
}

let completeRun = false
function halt() {
  if (running) {
    cancelAnimationFrame(raf)
    document.body.removeAttribute('data-running')
    running = false
  }
  origin = null
}
function pause() {
  if (!running) return
  halt()
  bar()
  trials()
  remember()
}
function seek(tick) {
  halt()
  completeRun = false
  poster = false
  s.tick = clamp(Math.round(tick), -before, s.n + after)
  repaint()
}
function nextFrame(now) {
  if (!running) return
  if (origin === null) origin = now
  const step = playhead(playingFrom, now - origin, s.rate, s.n)
  if (s.tick !== step) {
    s.tick = step
    draw()
    bar()
  }
  if (s.tick === s.n + after) {
    halt()
    if (blind() && completeRun) session.seen.add(session.cut)
    bar()
    trials()
    remember()
    set('pass', blind() ? tr('trial', { a: 'ABC'[session.cut] }) + ' · ' + tr('done') : tr('done'))
    return
  }
  raf = requestAnimationFrame(nextFrame)
}
function play(reset = false) {
  if (running) {
    pause()
    return
  }
  if (reset || poster || s.tick === s.n + after) s.tick = -before
  if (s.tick === -before) completeRun = true
  set('pass', '')
  playingFrom = s.tick
  poster = false
  origin = null
  running = true
  document.body.setAttribute('data-running', '')
  refreshClock()
  draw()
  bar()
  trials()
  raf = requestAnimationFrame(nextFrame)
}
function assign(update) {
  halt()
  poster = poster && s.mode === 'jump' && !update.mode
  completeRun = false
  Object.assign(s, update)
  repaint()
}
function openMode(mode) {
  if (s.mode === mode) return
  newSession()
  const next = routeFrom('#' + locale + '/' + mode, Object.keys(languages))
  assign(next)
  poster = mode === 'jump'
  bar()
}
function place(k, h) {
  assign({ gate: k, height: h, tick: k })
}
function sample(i) {
  const k = i === 0 ? 15 : 41
  assign({
    n: 60,
    curve: 'cubic',
    body: true,
    take: 'U',
    rig: false,
    tick: k,
    gate: k,
    height: i === 0 ? 116 : 121,
  })
}
$('screen').onclick = (e) => {
  if (!line()) {
    play()
    return
  }
  if (!e.detail) {
    seek(s.gate)
    return
  }
  const r = $('screen').getBoundingClientRect()
  const k = tickAt((960 * (e.clientX - r.left)) / r.width, s.n)
  const h = clamp(Math.round(397 - (540 * (e.clientY - r.top)) / r.height), 1, 146)
  place(k, h)
}
$('rate').onchange = () => {
  const keep = running
  pause()
  s.rate = +$('rate').value
  remember()
  if (keep) play()
}
$('play').onclick = () => play()
$('prev').onclick = () => seek(s.tick - 1)
$('next').onclick = () => seek(s.tick + 1)
$('scrub').oninput = () => seek(+$('scrub').value)
$('restart').onclick = () => seek(-before)
$('rig').onchange = () => assign({ rig: $('rig').checked })
$('duration').onchange = () => {
  const n = +$('duration').value
  const t = s.tick < 0 ? s.tick : s.tick > s.n ? n + (s.tick - s.n) : Math.round((s.tick * n) / s.n)
  assign({ tick: t, gate: clamp(Math.round((s.gate * n) / s.n), 1, n - 1), n })
}
$('curve').onchange = () => assign({ curve: $('curve').value })
$('gate').oninput = () => place(+$('gate').value, s.height)
$('height').oninput = () => place(s.gate, +$('height').value)
$('seek').onclick = () => seek(s.gate)
$('reset').onclick = () => {
  assign(routeFrom('#' + locale + '/' + s.mode, Object.keys(languages)))
  poster = s.mode === 'jump'
  bar()
}
$('lang').onchange = () => {
  pause()
  locale = s.locale = $('lang').value
  translate()
  repaint()
}
for (const b of array('mode')) b.onclick = () => openMode(b.dataset.mode)
for (const b of array('take')) b.onclick = () => assign({ take: b.dataset.take })
for (const b of array('bind')) b.onclick = () => assign({ body: b.dataset.bind === 'body' })
for (const b of array('point')) b.onclick = () => sample(+b.dataset.point)
for (const b of array('cut'))
  b.onclick = () => {
    const i = +b.dataset.cut
    if (running && i === session.cut) {
      pause()
      return
    }
    halt()
    session.cut = i
    play(true)
  }
for (const b of array('choice'))
  b.onclick = () => {
    if (session.seen.size !== 3 || session.choice !== null) return
    pause()
    session.choice = +b.dataset.choice
    trials()
    $('reshuffle').focus({ preventScroll: true })
  }
$('reshuffle').onclick = () => {
  newSession()
  assign({ tick: -before })
  array('cut')[0].focus({ preventScroll: true })
}

window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  if (e.key === 'Escape') {
    pause()
    return
  }
  const focus = e.target
  if (focus.matches('select,input,summary,a,[contenteditable]')) return
  if (e.repeat && e.code === 'Space' && focus.matches('button')) {
    e.preventDefault()
    return
  }
  const r = $('screen').getBoundingClientRect()
  if (r.bottom < 40 || r.top > innerHeight - 40) return
  if (e.code === 'Space' && !focus.matches('button')) {
    e.preventDefault()
    if (!e.repeat) play()
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    seek(s.tick + (e.key === 'ArrowRight' ? 1 : -1))
  }
})
$('copy').onclick = async () => {
  pause()
  remember()
  const link = publicLink()
  try {
    await navigator.clipboard.writeText(link)
    if (link === publicLink()) set('copyMsg', tr('copied'))
  } catch {
    if (link !== publicLink()) return
    $('url').parentElement.hidden = false
    $('url').focus()
    $('url').select()
    set('copyMsg', tr('manual'))
  }
}
$('url').onfocus = () => $('url').select()
$('url').onclick = () => $('url').select()
window.addEventListener('resize', () => draw())
window.addEventListener('hashchange', openFromHash)
window.addEventListener('pagehide', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
openFromHash()
document.body.setAttribute('data-ready', '')
