/** Night Shift. The portrait, lenses and numbers share one native pose. */
const languages = __TRANSLATIONS__
const $ = (id) => document.getElementById(id)
const all = (selector) => [...document.querySelectorAll(selector)]
const press = (b, v) => b.setAttribute('aria-pressed', String(v))
const set = (key, s) => {
  if ($(key).textContent !== s) $(key).textContent = s
}
function icon(b, name) {
  b.querySelector('use').setAttribute('href', '#i-' + name)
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
  $('pick').replaceChildren(...methods.map((m) => new Option(modeLabel(m), m)))
  $('gaze').replaceChildren(
    ...['L', 'R'].map((v) => new Option(tr('aim') + ' · ' + tr(v === 'L' ? 'left' : 'right'), v)),
  )
}
function modeLabel(m) {
  return tr(modeKey[m]) + (/\d$/.test(m) ? ' ' + m.slice(-1) + '×' : '')
}

const names = Object.keys(languages)
const base = 'https://dlcksghl159.github.io/realism-lab/blink/'
const modeKey = {
  ordinary: 'opaque',
  D1: 'duplicate',
  G1: 'group',
  D2: 'duplicate',
  G2: 'group',
  alarm: 'leak',
}
const hints = {
  ordinary: 'opaqueHint',
  D1: 'duplicateHint',
  G1: 'groupHint',
  D2: 'duplicateHint',
  G2: 'groupHint',
  alarm: 'leakHint',
}
const dim = (v) => String(v).padStart(2, '0')
const pin = (b, x, y) => {
  b.style.left = x * 100 + '%'
  b.style.top = y * 100 + '%'
}
const rgb = (p) => '(' + p.join(', ') + ')'
const artCanvas = $('portrait')
let state,
  portrait,
  shot,
  cacheKey = '',
  pending,
  playing = false,
  disposed = false
let raf = 0,
  origin = null,
  loading = 0,
  hashJob = 0,
  linkJob = 0
function syncAddress() {
  const hash = address(state)
  const href = base + hash
  if ($('url').value !== href) {
    $('url').value = href
    $('url').hidden = true
    set('message', '')
    linkJob++
  }
  // Avoid replacing history for every point while the visitor scrubs.
  clearTimeout(hashJob)
  hashJob = setTimeout(() => {
    if (location.hash !== hash)
      try {
        history.replaceState(null, '', hash)
      } catch {}
  }, 110)
}
function setBusy() {
  const preview = shot && shot.view.size !== state.view.size
  $('busy').hidden = !preview && !loading
  set('busy', loading ? tr('queue', { count: loading - 1 }) : preview ? tr('preview') : '')
  document.body.toggleAttribute('data-loading', Boolean(loading || preview))
}
function transport() {
  const pose = state.view.pose
  const glyph = playing ? 'pause' : pose === 12 ? 'again' : 'play'
  document.body.toggleAttribute('data-running', playing)
  icon($('play'), glyph)
  tip('play', tr(glyph))
  $('scrub').value = pose
  $('scrub').setAttribute('aria-valuetext', tr('pose', { frame: dim(pose) }))
  set('pose', dim(pose) + ' / 12')
  $('prev').disabled = pose === 0
  $('next').disabled = pose === 12
}
function controls() {
  const q = state.view
  for (const key of ['art', 'sign', 'size', 'aim']) setButtons(key, q[key])
  setButtons('method', q.mode)
  $('pick').value = q.mode
  $('gaze').value = q.aim
  for (const id of ['pick', 'gaze', 'lang']) set(id + 'Choice', $(id).selectedOptions[0].textContent)
  press($('native'), state.native)
  press($('target'), state.reference)
  for (const b of array('case')) {
    const { view, point } = example(+b.dataset.case)
    const active =
      Object.keys(view).every((k) => view[k] === q[k]) &&
      point?.x === state.point?.x &&
      point?.y === state.point?.y
    press(b, active)
  }
  set('tech', tr(hints[q.mode]) + (/2$/.test(q.mode) ? ' ' + tr('twice') : ''))
  transport()
}
function put(c, image, crop) {
  const { width, height, x = 0, y = 0 } = crop ?? image
  if (c.width !== width) c.width = width
  if (c.height !== height) c.height = height
  c.getContext('2d').putImageData(image, -x, -y)
}
function lens(id, title, img, p, v) {
  const c = $(id),
    pixel = sampleAt(img, p)
  const hex = color(pixel)
  set(id + 'Title', title)
  set(id + 'Code', hex)
  $(id + 'Block').style.backgroundColor = hex
  put(c, img, v)
  const mark = c.nextElementSibling
  mark.style.setProperty('--cell', 100 / v.width + '%')
  pin(mark, (p.x - v.x + 0.5) / v.width, (p.y - v.y + 0.5) / v.height)
  return pixel
}
function observe(q, amount) {
  if (q.pose === 4 || q.pose === 5) return tr(amount ? 'leaked' : 'sealed', { count: amount })
  if (q.mode === 'alarm') return tr('tryClosed')
  if (q.size === 96 && q.art === 'paint' && q.sign === -1 && q.aim === 'R') {
    if (q.pose === 2) return tr('firstPoint')
    if (q.pose === 9) return tr('secondPoint')
  }
  return tr(q.art === 'round' ? 'surfaceNote' : 'paintingNote')
}
function draw() {
  const wish = state.view
  const q = portrait.ready(wish) ? wish : { ...wish, size: 96 }
  const key = JSON.stringify(q)
  if (cacheKey !== key) {
    const left = portrait.frame(q)
    const aim = portrait.frame({ ...q, aim: q.aim === 'R' ? 'L' : 'R' })
    const right = portrait.frame({ ...q, mode: 'target' })
    shot = { view: q, left, right, changes: scanFrame(left, aim).total, scan: scanFrame(left, right) }
    cacheKey = key
  }
  const { left, right, changes, scan } = shot
  const point = chosen()
  const p = q.size === wish.size ? point : centered(point, wish.size, q.size)
  const v = cropAt(p, q.size)
  controls()
  setBusy()
  $('mat').classList.toggle('native', state.native)
  $('pane').style.setProperty('--w', q.size + 'px')
  pin($('scope'), (p.x + 0.5) / q.size, (p.y + 0.5) / q.size)
  const title = modeLabel(q.mode)
  put(artCanvas, state.reference ? right : left)
  set('count', q.size + ' px · ' + (state.reference ? tr('guide') : title))
  const a = lens('inspect', title, left, p, v),
    b = lens('original', tr('guide'), right, p, v)
  const diff = difference(a, b)
  set('xy', p.x + ', ' + p.y)
  set('error', String(diff))
  set('sensitive', fmt(changes))
  $('worst').disabled = !scan.choice
  tip('worst', scan.choice ? tr('jump', { gap: scan.peak }) : tr('noGap'))
  label(
    'portrait',
    tr('scene') + ' · ' + tr('pose', { frame: dim(q.pose) }) + ' · ' + $('count').textContent,
  )
  if (!playing)
    set(
      'pixel',
      [
        $('xy').textContent,
        title,
        rgb(a),
        tr('guide'),
        rgb(b),
        tr('gap'),
        diff,
        tr('changes'),
        changes,
      ].join(' · '),
    )
  set('observation', observe(q, changes))
  document.body.dataset.size = q.size
  document.body.dataset.pose = q.pose
  if (!playing) syncAddress()
}
const chosen = () => state.point ?? portrait.focus(state.view)
function stop() {
  pending?.abort()
  pending = null
  playing = false
  loading = 0
  cancelAnimationFrame(raf)
  raf = 0
}
async function paint() {
  stop()
  draw()
  const q = state.view
  if (portrait.ready(q)) return
  const c = (pending = new AbortController())
  try {
    await portrait.prepare(q, { signal: c.signal })
    if (c === pending) draw()
  } catch (err) {
    recover(c, err)
  }
}
function recover(c, err) {
  if (c !== pending || err?.name === 'AbortError') return
  stop()
  resizeImage(96)
  draw()
  set('message', tr('unable'))
  console.warn('Could not prepare the 288 px portrait.')
}

async function run() {
  if (playing) {
    paint()
    return
  }
  stop()
  playing = true
  const c = (pending = new AbortController()),
    signal = c.signal
  const q = state.view
  const allPoses = Array.from({ length: 13 }, (_, pose) => ({ ...q, pose }))
  try {
    if (q.size === 288 && allPoses.some((p) => !portrait.ready(p))) {
      // Pin this sequence by touching each pose in order. The renderer keeps 16.
      for (const [i, pose] of allPoses.entries()) {
        loading = i + 1
        draw()
        await portrait.prepare(pose, { signal })
        if (c !== pending) return
        portrait.sample(pose, 0, 0)
      }
    }
    loading = 0
    const start = q.pose === 12 ? 0 : q.pose
    origin = null
    function advance(t) {
      if (c !== pending) return
      if (origin === null) origin = t
      const frame = Math.floor(((t - origin) * 12) / 1000)
      const i = start + frame
      if (i >= 12) {
        state.view = { ...q, pose: 12 }
        paint()
      } else {
        if (state.view.pose !== i || frame === 0) {
          state.view = { ...q, pose: i }
          draw()
        }
        raf = requestAnimationFrame(advance)
      }
    }
    transport()
    setBusy()
    raf = requestAnimationFrame(advance)
  } catch (err) {
    recover(c, err)
  }
}
function resizeImage(size) {
  if (state.point) state.point = centered(state.point, state.view.size, size)
  state.view = { ...state.view, size }
}
function load(hash) {
  stop()
  clearTimeout(hashJob)
  state = readFields(hash, names)
  locale = state.lang
  translate()
  paint()
}
function setPoint(point) {
  state.point = point
  paint()
}
function inspect(event) {
  const rect = artCanvas.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width,
    y = (event.clientY - rect.top) / rect.height
  setPoint(pointFrom(x, y, state.view.size))
}
function move(d) {
  state.view = { ...state.view, pose: box(state.view.pose + d, 0, 12) }
  paint()
}
// Match keyboard reading order when the lens sits directly below the portrait.
function orderPanels() {
  const settings = document.querySelector('.settings'),
    lens = document.querySelector('.details')
  const mobile = matchMedia('(max-width:760px)')
  function arrange() {
    const first = mobile.matches ? lens : settings
    if (first === document.querySelector('.gallery').children[1]) return
    const focus = document.activeElement
    document.querySelector('.scene').after(first)
    if (first.contains(focus)) focus.focus({ preventScroll: true })
  }
  arrange()
  mobile.addEventListener('change', arrange)
}
function hook() {
  orderPanels()
  for (const b of array('case'))
    b.onclick = () => {
      state = { ...state, ...example(+b.dataset.case), native: false, reference: false }
      paint()
    }
  $('reset').onclick = () => load('#' + locale)
  $('play').onclick = run
  $('prev').onclick = () => move(-1)
  $('next').onclick = () => move(1)
  $('scrub').oninput = () => move(+$('scrub').value - state.view.pose)
  for (const [id, key] of [
    ['native', 'native'],
    ['target', 'reference'],
  ]) {
    $(id).onclick = () => {
      state[key] = !state[key]
      if (playing) draw()
      else paint()
    }
  }
  $('lang').onchange = () => {
    state.lang = locale = $('lang').value
    translate()
    paint()
  }
  for (const [id, key] of [
    ['pick', 'method'],
    ['gaze', 'aim'],
  ]) {
    $(id).onchange = () =>
      array(key)
        .find((b) => b.dataset[key] === $(id).value)
        ?.click()
  }
  for (const field of ['art', 'sign', 'size', 'aim', 'method']) {
    for (const b of array(field))
      b.onclick = () => {
        const key = field === 'method' ? 'mode' : field,
          value = b.dataset[field]
        if (key === 'art' || key === 'sign') state.point = null
        if (key === 'mode') state.reference = false
        if (key === 'size') resizeImage(+value)
        else state.view = { ...state.view, [key]: key === 'sign' ? +value : value }
        paint()
      }
  }
  $('focus').onclick = () => setPoint(null)
  $('worst').onclick = () => {
    if (shot.scan.choice) setPoint(centered(shot.scan.choice, shot.view.size, state.view.size))
  }
  artCanvas.onclick = inspect
  artCanvas.onkeydown = (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] }
    if (Object.hasOwn(d, e.key)) {
      e.preventDefault()
      const [x, y] = d[e.key],
        p = chosen(),
        size = state.view.size
      setPoint({ x: box(p.x + x, 0, size - 1), y: box(p.y + y, 0, size - 1) })
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) run()
    }
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && playing) paint()
  })
  $('copy').onclick = async () => {
    if (playing) paint()
    syncAddress()
    const attempt = ++linkJob
    try {
      await navigator.clipboard.writeText($('url').value)
      if (attempt === linkJob) set('message', tr('copied'))
    } catch {
      if (attempt !== linkJob) return
      $('url').hidden = false
      $('url').focus()
      $('url').select()
      set('message', tr('manual'))
    }
  }
  window.addEventListener('hashchange', () => {
    if (!disposed) load(location.hash)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) paint()
  })
  window.addEventListener('pagehide', (e) => {
    stop()
    clearTimeout(hashJob)
    if (!e.persisted) {
      disposed = true
      portrait.release()
    }
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && !disposed) paint()
  })
}
async function startup() {
  locale = readFields(location.hash, names).lang
  translate()
  portrait = await LabPortrait.createPortrait()
  hook()
  load(location.hash)
  document.body.dataset.ready = ''
}
startup().catch((err) => {
  set('message', tr('failed'))
  console.error(err)
})
