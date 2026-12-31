// Two passes across the same world. Share only a paused state.
const languages = __TRANSLATIONS__
const {
  route,
  address,
  pose,
  speed,
  cue,
  advance,
  total,
  anchor,
  clamp,
  encounter,
  createSea,
  surface,
} = Tide
const $ = (id) => document.getElementById(id)
const buttons = (key) => [...document.querySelectorAll('[data-' + key + ']')]
const set = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text
}
const icon = (node, id) => node.querySelector('use').setAttribute('href', '#i-' + id)
const desc = (node, text) => node.setAttribute('aria-label', text)
const tip = (node, text) => {
  desc(node, text)
  node.title = text
}
const tabs = (key, selected) => {
  for (const b of buttons(key))
    b.setAttribute('aria-pressed', String(b.dataset[key] === String(selected)))
}
const data = new Map()
let state,
  words,
  job = null,
  raf = 0,
  hashJob = 0,
  ui = '',
  imageKey = '',
  noticeTimer,
  linkId = 0
let renderer,
  large = false,
  dead = false,
  unavailable = false
const vocabulary = Object.keys(languages)
const path = 'https://dlcksghl159.github.io/realism-lab/current/'
const t = (name, args = {}) => words[name].replace(/\{(\w+)\}/g, (_, k) => args[k])
const cache = new Map()
function number(x, d = 0) {
  const key = state.tag + d
  if (!cache.has(key))
    cache.set(
      key,
      new Intl.NumberFormat(state.tag, { minimumFractionDigits: d, maximumFractionDigits: d }),
    )
  return cache.get(key).format(x)
}
const timeValue = (x) => t('time', { v: number(x / 60, 2) })
const velocity = (v) => t('paceValue', { v: number(v, 1) })
const sigma = (x) => t('filterValue', { v: number(x) })
function clearLink() {
  ++linkId
  clearTimeout(noticeTimer)
  $('url').hidden = true
  set('message', '')
}
function remember() {
  const text = address(state)
  if (location.hash !== text) {
    try {
      history.replaceState(null, '', text)
    } catch {}
  }
  $('url').value = path + text
}

// Reserve space for the other readings so the view stays planted on a switch.
function reserve(id, groups) {
  const host = $(id)
  host.replaceChildren()
  for (const cells of groups) {
    const group = document.createElement(id === 'reserve' ? 'div' : 'span')
    for (const [tag, key, css] of cells) {
      const node = document.createElement(tag)
      node.className = css || ''
      node.textContent = t(key)
      group.append(node)
    }
    host.append(group)
  }
}
function translate() {
  words = languages[state.tag]
  document.documentElement.lang = state.tag
  document.title = t('title') + ' · Realism Lab'
  document.querySelector('meta[name="description"]').content = t('description')
  $('lang').value = state.tag
  set('langName', state.tag === 'pt-BR' ? 'PT-BR' : t('name'))
  reserve(
    'playFit',
    ['play', 'pause', 'again'].map((x) => [['span', x]]),
  )
  reserve(
    'pairFit',
    ['compare', 'stop'].map((x) => [['span', x]]),
  )
  reserve(
    'reserve',
    [
      ['split', 'reverse'],
      ['unsure', 'balance'],
      ['fineL', 'overtake'],
      ['bothR', 'shortRight'],
    ].map(([head, line]) => [
      ['h2', head, 'outcome'],
      ['p', line, 'explanation'],
    ]),
  )
  for (const node of buttons('t')) node.textContent = t(node.dataset.t)
  for (const node of buttons('label')) desc(node, t(node.dataset.label))
  for (const node of buttons('tip')) tip(node, t(node.dataset.tip))
  for (const node of buttons('rate')) {
    tip(node, t('speedTo', { v: velocity(+node.dataset.rate) }))
  }
  for (const b of buttons('blur')) if (+b.dataset.blur) b.textContent = sigma(+b.dataset.blur)
  for (const n of [2, 12]) set('width' + n, 'σ ' + sigma(n))
  $('home').href =
    'https://dlcksghl159.github.io/realism-lab/' +
    (state.tag === 'en' ? '' : 'index.' + state.tag + '.html')
}
const keyFor = (cut) => (cut ? 'cut' : 'sea')
function board(cut) {
  const key = keyFor(cut)
  if (data.has(key)) return data.get(key)
  const c = document.createElement('canvas')
  let view
  try {
    view = createSea(c, { fallback: cut })
  } catch (error) {
    if (cut) throw error
    unavailable = true
    return board(true)
  }
  const entry = { c, view, lost: false }
  if (!cut && view.kind !== 'webgl2') unavailable = true
  c.addEventListener('webglcontextlost', () => {
    entry.lost = true
    if (entry === renderer && !dead) pause()
  })
  c.addEventListener('webglcontextrestored', () => {
    entry.lost = false
    if (entry === renderer && !dead) {
      ui = ''
      imageKey = ''
      paint()
    }
  })
  data.set(key, entry)
  return entry
}

function acquire() {
  const target = board(state.cut)
  if (renderer === target) return
  const node = $('view')
  node.removeAttribute('id')
  node.replaceWith(target.c)
  target.c.id = 'view'
  renderer = target
  imageKey = ''
}
function range(input, value, maximum, label) {
  if (+input.value !== value) input.value = String(value)
  input.style.setProperty('--at', (value / maximum) * 100 + '%')
  input.setAttribute('aria-valuetext', label)
}
function showVector(n) {
  const { score, heading } = cue(state, n, encounter)
  const el = $('sign' + n),
    direction = heading === 1 ? 'right' : heading === -1 ? 'left' : 'weak'
  const val = (score >= 0 ? '+' : '−') + number(Math.abs(score), 2)
  set('v' + n, val)
  icon(el, direction)
  el.dataset.sign = String(heading)
  el.dataset.score = String(score)
  const parent = n === 2 ? $('fine') : $('broad')
  parent.setAttribute('role', 'img')
  tip(
    parent,
    t('reading', {
      name: t(n === 2 ? 'fine' : 'broad') + ' ' + sigma(n),
      direction: t(direction),
      n: val,
    }),
  )
  return heading
}

function controls() {
  const pair = job?.type === 'pair'
  const value = speed(state)
  const slide = renderer.view.kind === 'section'
  $('player').dataset.kind = renderer.view.kind
  tabs('mode', keyFor(slide))
  tabs('move', +state.moving)
  tabs('side', state.short)
  tabs('blur', state.blur)
  tabs('rate', value)
  $('detail').checked = state.detail
  set('status', t(state.moving ? 'starboard' : 'fixed'))
  set('velocity', velocity(value))
  range($('speed'), value, 9, velocity(value))
  const direction = showVector(2)
  showVector(12)
  const explanation =
    state.short < 0
      ? ['split', 'reverse']
      : direction === 0
        ? ['unsure', 'balance']
        : direction < 0
          ? ['fineL', 'overtake']
          : ['bothR', 'shortRight']
  set('result', t(explanation[0]))
  set('cause', t(explanation[1]))
  const key = job ? 'pause' : state.tick === total ? 'again' : 'play'
  tip($('play'), t(key))
  set('playWord', t(key))
  icon($('play'), key)
  const alt = t(slide ? 'cutAlt' : 'seaAlt')
  desc($('view'), alt)
  desc($('scene'), t(key) + '. ' + alt)
  $('scene').title = t(key)
  tip($('full'), t(large ? 'small' : 'full'))
  $('full').setAttribute('aria-pressed', String(large))
  icon($('full'), large ? 'small' : 'full')
  $('pair').setAttribute('aria-pressed', String(pair))
  icon($('pair'), pair ? 'pause' : 'pair')
  set('pairWord', t(pair ? 'stop' : 'compare'))
  const which = pair
    ? t('comparing', { n: state.moving ? 2 : 1, where: t(state.moving ? 'boat' : 'shore') })
    : ''
  set('counter', which)
  $('counter').hidden = !pair
  $('warning').hidden = !renderer.lost && (!unavailable || state.cut)
  $('three').disabled = unavailable
  set('notice', t(renderer.lost ? 'lost' : 'sectionOnly'))
  $('retry').hidden = renderer.lost
  for (const btn of [$('scene'), $('pair'), $('play')]) btn.disabled = renderer.lost
}

const plots = new Map()
function trace(blur, shot) {
  const node = $('strip' + blur),
    ctx = node.getContext('2d')
  if (!plots.has(blur)) {
    const tint = blur === 2 ? '124,224,211' : '255,180,120'
    const wash = ctx.createLinearGradient(0, 12, 0, 168)
    wash.addColorStop(0, 'rgba(' + tint + ',.45)')
    wash.addColorStop(1, 'rgba(' + tint + ',.01)')
    plots.set(blur, [wash, 'rgb(' + tint + ')'])
  }
  const [wash, line] = plots.get(blur)
  const n = 240
  const opts = { time: shot.time, short: shot.short, blur }
  ctx.clearRect(0, 0, 960, 168)
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#2b4955'
  ctx.beginPath()
  for (let i = 0; i <= 8; ++i) {
    ctx.moveTo(i * 120, 2)
    ctx.lineTo(i * 120, 166)
  }
  ctx.moveTo(0, 84)
  ctx.lineTo(960, 84)
  ctx.stroke()
  ctx.beginPath()
  const y = (x) => 84 - 54 * surface(shot.cameraX + x, opts).height
  for (let i = 0; i <= n; ++i) ctx.lineTo((960 * i) / n, y((128 * i) / n - 64))
  ctx.lineWidth = 5.5
  ctx.lineJoin = 'round'
  ctx.strokeStyle = line
  ctx.stroke()
  ctx.lineTo(960, 168)
  ctx.lineTo(0, 168)
  ctx.closePath()
  ctx.fillStyle = wash
  ctx.fill()
  ctx.fillStyle = line
  ctx.beginPath()
  ctx.arc(480, y(0), 9.5, 0, Math.PI * 2)
  ctx.fill()
}
function draw() {
  if (!state || dead || renderer.lost) return
  const r = $('scene').getBoundingClientRect()
  if (r.width === 0) return
  const limit = large ? 127 : 96
  const unit = clamp(Math.round((r.width * Math.min(devicePixelRatio || 1, 2)) / 16), 20, limit)
  const width = unit * 16,
    height = unit * 9
  const shot = { ...pose(state), width, height }
  const cacheKey = [width, state.tick, state.short, state.blur, +state.detail, shot.cameraX].join('/')
  if (imageKey === cacheKey) return
  imageKey = cacheKey
  renderer.view.draw(shot)
  trace(2, shot)
  trace(12, shot)
}
function paint() {
  if (dead) return
  acquire()
  const now = [
    address({ ...state, tick: 0 }),
    job?.type,
    large,
    renderer.lost,
    unavailable,
    state.tick === total,
  ].join(',')
  if (now !== ui) {
    ui = now
    controls()
  }
  draw()
  $('player').dataset.tick = state.tick
  $('player').dataset.job = job?.type || 'paused'
  $('prev').disabled = state.tick === 0
  $('next').disabled = state.tick === total
  const clock = timeValue(state.tick)
  range($('seek'), state.tick, total, clock)
  set('stamp', clock)
  if (!job) {
    clearTimeout(hashJob)
    hashJob = setTimeout(remember, 100)
  }
}
function halt() {
  cancelAnimationFrame(raf)
  clearTimeout(hashJob)
  job = null
}
function pause() {
  if (dead) return
  halt()
  paint()
}
function change(item) {
  if (dead) return
  halt()
  clearLink()
  state = { ...state, ...item }
  if (item.tag) translate()
  paint()
}
function loadState() {
  const next = route(location.hash, vocabulary)
  change(next)
}
function start(type) {
  if ((job && type === 'single') || job?.type === type) {
    pause()
    return
  }
  if (dead || renderer.lost) return
  halt()
  clearLink()
  if (type === 'pair') {
    state.tick = 240
    state.moving = false
  } else if (state.tick >= total) state.tick = 0
  const run = (job = { type, base: state.tick, origin: null })
  function loop(now) {
    if (job !== run || dead) return
    if (run.origin === null) run.origin = now
    const { done, ...next } = advance(type, run.base, (now - run.origin) * 0.06)
    Object.assign(state, next)
    if (done) job = null
    paint()
    if (job === run) raf = requestAnimationFrame(loop)
  }
  paint()
  raf = requestAnimationFrame(loop)
}
function setSpeed(raw) {
  change({ moving: raw > 0, tenths: raw > 0 ? Math.round(raw * 10) : state.tenths })
}
const seek = (n) => change({ tick: clamp(n, 0, total) })
function full(v) {
  large = v
  document.body.classList.toggle('large', v)
  for (const element of document.querySelectorAll(
    'header,#share,#warning,.compare,#readings,#settings,#notes,footer',
  ))
    element.inert = v
  paint()
  $('full').focus({ preventScroll: true })
  if (!v) $('full').scrollIntoView({ block: 'nearest' })
}
$('full').onclick = () => full(!large)
$('anchor').onclick = () => seek(anchor)
$('seek').oninput = () => seek(+$('seek').value)
$('play').onclick = $('scene').onclick = () => start('single')
$('prev').onclick = () => seek(state.tick - 1)
$('next').onclick = () => seek(state.tick + 1)
$('speed').oninput = () => setSpeed(+$('speed').value)
$('pair').onclick = () => start('pair')
$('reset').onclick = () => change(route('#' + state.tag, vocabulary))
$('lang').onchange = () => change({ tag: $('lang').value })
$('detail').onchange = () => change({ detail: $('detail').checked })
$('retry').onclick = () => {
  data.get('sea')?.view.dispose()
  data.delete('sea')
  unavailable = false
  change({ cut: false })
}
for (const b of buttons('mode')) b.onclick = () => change({ cut: b.dataset.mode === 'cut' })
for (const b of buttons('move')) b.onclick = () => change({ moving: b.dataset.move === '1' })
for (const b of buttons('rate')) b.onclick = () => setSpeed(+b.dataset.rate)
for (const b of buttons('side')) b.onclick = () => change({ short: +b.dataset.side })
for (const b of buttons('blur')) b.onclick = () => change({ blur: +b.dataset.blur })
$('copy').onclick = async () => {
  pause()
  clearLink()
  remember()
  const id = linkId
  try {
    await navigator.clipboard.writeText($('url').value)
    if (id === linkId) {
      set('message', t('copied'))
      noticeTimer = setTimeout(clearLink, 3500)
    }
  } catch {
    if (id !== linkId) return
    set('message', t('manual'))
    $('url').hidden = false
    $('url').focus()
    $('url').select()
  }
}
$('url').onfocus = $('url').onclick = () => $('url').select()
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  if (e.key === 'Escape') {
    if (large) full(false)
    else if (job) pause()
    else if (!$('url').hidden) {
      clearLink()
      $('copy').focus()
    }
    return
  }
  if (e.target.matches('select,input,summary,a,[contenteditable]')) return
  const bounds = $('player').getBoundingClientRect()
  if (bounds.bottom < 40 || bounds.top > innerHeight - 40) return
  if (e.code === 'Space' && !e.target.matches('button')) {
    e.preventDefault()
    if (!e.repeat) start('single')
  } else if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    seek(state.tick + (e.key === 'ArrowLeft' ? -1 : 1))
  }
})
window.addEventListener('hashchange', loadState)
window.addEventListener('resize', draw)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && job) pause()
})
window.addEventListener('pagehide', (e) => {
  halt()
  if (!e.persisted) {
    dead = true
    for (const entry of data.values()) entry.view.dispose()
  }
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted && !dead) paint()
})
loadState()
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe($('scene'))
document.body.dataset.ready = ''
