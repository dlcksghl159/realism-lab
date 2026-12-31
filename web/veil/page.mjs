/** UI and frame controls. Use only local assets, keep practice scores in the tab. */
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
const pick = (value, items, fallback) => (items.includes(value) ? value : fallback)
const langOK = (s) => Object.hasOwn(languages, s)
const bounded = (x, min, max, fallback) =>
  x !== '' && Number.isFinite(+x) && +x >= min && +x <= max ? +x : fallback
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
const rides = {},
  cache = {}
let type = 'ride',
  view = 'side',
  mode = 'depth',
  speed = 4,
  reverse = false,
  near = true,
  posts = true,
  d = 0,
  target = 20,
  frame = 0,
  pitch = 'screen',
  large = false
let trialWidth = 0
let generation = 0,
  spaceHold = null
let trip = null,
  raf = 0,
  times = null,
  report = null,
  feedback = '',
  historyRows = []
const logTag = () => [view, mode, near, posts, speed, reverse]
const path = 'https://dlcksghl159.github.io/realism-lab/veil/'
const link = () =>
  '#' +
  (type === 'frames'
    ? [locale, 'frames', frame, pitch]
    : [
        locale,
        type,
        view,
        mode,
        type === 'guess' ? 0 : ticket(d),
        speed * (reverse ? -1 : 1),
        Number(near) + String(Number(posts)),
        target,
      ]
  ).join('/')
function save() {
  $('url').value = path + link()
  if (location.hash !== link()) {
    try {
      history.replaceState(null, '', link())
    } catch {}
  }
  set('copying', location.protocol === 'file:' ? tr('manual') : '')
}
function hash() {
  generation++
  const incoming = location.hash
  pause(true)
  const [language, page, camera, air, pos, v, sides, aim] = incoming.slice(1).split('/')
  locale = langOK(language) ? language : 'en'
  type = pick(page, ['guess', 'frames'], 'ride')
  if (type === 'frames') {
    frame = Math.round(bounded(camera, 0, 10, 0))
    pitch = air === 'world' ? 'world' : 'screen'
  } else {
    view = camera === 'front' ? 'front' : 'side'
    mode = pick(air, ['clear', 'uniform', 'depth', 'permuted'], 'depth')
    d = type === 'ride' ? position(Math.round(bounded(pos, 0, 96000, 0) * 1000) / 1e6) : 0
    const number = bounded(v, -8, 8, 4)
    speed = Math.abs(number) >= 1 ? Math.round(Math.abs(number) * 2) / 2 : 4
    reverse = number <= -1
    near = !['00', '01'].includes(sides)
    posts = !['00', '10'].includes(sides)
    target = pick(+aim, [12, 20, 28], 20)
  }
  large = false
  feedback = ''
  report = null
  translate()
  render()
}
function paint(at) {
  const id = view + 'Art'
  $('sideArt').hidden = view !== 'side'
  $('frontArt').hidden = view !== 'front'
  const k = logTag().slice(0, 4).join('.') + '.' + ticket(at)
  if (cache[view] !== k) {
    rides[view] ??= view === 'side' ? createShore($(id)) : createHarbor($(id))
    rides[view].draw({ distance: at, mode, near, posts })
    cache[view] = k
  }
}
function range(el, value, text) {
  el.value = String(value)
  el.setAttribute('aria-valuetext', text)
  el.style.setProperty(
    '--left',
    (100 * (el.valueAsNumber - Number(el.min))) / (Number(el.max) - Number(el.min)) + '%',
  )
}
function picture() {
  const at = type === 'guess' ? (report?.d ?? 0) : d
  paint(at)
  if (type !== 'ride') return
  const mm = Math.min(95999, Math.round(ticket(at)))
  const distance = fmt(mm / 1000, 3) + ' m'
  set('meter', distance)
  range($('seek'), mm, distance)
  press($('far'), view === 'front' && Math.abs(d - 2.5) < 0.000001)
  press($('close'), view === 'front' && Math.abs(d - 8.5) < 0.000001)
}
function drawStats() {
  set(
    'rate',
    times
      ? tr('clock', { n: fmt(times.count), p: fmt(times.median, 1), q: fmt(times.maximum, 1) })
      : tr('noTime'),
  )
}
function onScore(x) {
  if (Math.abs(x.error) < 0.01) return tr('onMark')
  return tr(x.error > 0 ? 'past' : 'short', { n: fmt(Math.abs(x.error), 2) })
}
function writeLine(row, t, s) {
  const el = document.createElement(t)
  el.textContent = s
  row.append(el)
  return el
}
function historyLog() {
  const ul = $('past')
  ul.replaceChildren()
  $('empty').hidden = historyRows.length > 0
  $('erase').disabled = historyRows.length === 0
  for (const record of historyRows) {
    const [cam, fog, n, p, v, rev] = record.scene
    const li = writeLine(ul, 'li', ''),
      box = writeLine(li, 'div', '')
    writeLine(
      box,
      'b',
      tr('targetWord') +
        ' ' +
        record.goal +
        ' m · ' +
        tr('travelled') +
        ' ' +
        fmt(record.covered, 2) +
        ' m',
    )
    writeLine(
      box,
      'small',
      [
        tr(cam),
        tr(fog),
        fmt(v, v % 1 ? 1 : 0) + ' m/s',
        rev && tr('reverse'),
        (n ? '✓ ' : '× ') + tr('near'),
        (p ? '✓ ' : '× ') + tr('posts'),
      ]
        .filter(Boolean)
        .join(' · '),
    )
    writeLine(li, 'strong', onScore(record))
  }
}
function controls() {
  const active = !!trip,
    game = type === 'guess',
    lock = game && active
  document.body.toggleAttribute('data-running', active)
  $('cab').setAttribute('aria-label', tr(type))
  $('run').querySelector('span').textContent = tr(active ? 'pause' : 'play')
  icon($('run'), active ? 'pause' : 'play')
  $('make').querySelector('span').textContent = tr(active ? 'stop' : report ? 'another' : 'start')
  icon($('make'), active ? 'stop' : 'play')
  $('make').classList.toggle('stop', active)
  $('quit').hidden = !lock
  $('wide').disabled = lock
  for (const group of all('#switchboard fieldset')) group.disabled = lock
  $('more').hidden = lock || type === 'frames'
  label('score', tr('target'))
  if (game) {
    let text = $('score')
    text.replaceChildren()
    if (report)
      text.textContent = tr('lastResult', {
        n: target,
        actual: fmt(report.covered, 2),
        error: onScore(report),
      })
    else if (feedback) text.textContent = tr(feedback)
    else if (active) writeLine(text, 'b', tr('stopAt', { n: target }))
    else text.textContent = tr('ready')
  }
  document.body.classList.toggle('large', large)
  press($('wide'), large)
  icon($('wide'), large ? 'small' : 'wide')
  tip('wide', tr(large ? 'reduce' : 'enlarge'))
  drawStats()
}
function render() {
  document.body.dataset.state = type
  setButtons('mode', type)
  const reading = type === 'frames',
    game = type === 'guess'
  $('cab').hidden = reading
  $('study').hidden = !reading
  $('more').hidden = reading
  if (reading) {
    studies()
    save()
    return
  }
  $('targets').hidden = !game
  $('results').hidden = !game
  $('tryKeys').hidden = !game
  $('rideNotes').hidden = game
  $('rideKeys').hidden = game
  setButtons('air', mode)
  setButtons('view', view)
  setButtons('target', target)
  press($('direction'), reverse)
  const v = fmt(speed, speed % 1 ? 1 : 0)
  set('speedText', v)
  range($('speed'), speed, v + ' m/s')
  $('near').checked = near
  $('posts').checked = posts
  set('hint', tr({ clear: 'plain', depth: 'shade', uniform: 'balance', permuted: 'swapped' }[mode]))
  set('tip1', tr(game ? 'setup' : 'hint'))
  set('tip2', tr(game ? 'limit' : 'motion'))
  set('announce', !game && feedback ? tr(feedback) : '')
  picture()
  controls()
  if (game) historyLog()
  save()
}
function change(callback, keep = false) {
  if (type === 'guess' && trip) return
  if (!keep) pause()
  report = null
  feedback = ''
  callback()
  render()
}
function switchPage(which) {
  if (which === type) return
  pause(true)
  generation++
  type = which
  large = false
  report = null
  feedback = ''
  render()
}
function halt(result) {
  generation++
  const restore = document.activeElement === $('quit')
  const game = type === 'guess'
  cancelAnimationFrame(raf)
  times = trip.timing()
  trip = null
  if (game) report = null
  feedback = result.event === 'gap' ? 'resumed' : result.event === 'limit' ? 'ended' : ''
  if (game && result.event === 'stop') {
    report = { ...result, goal: target, scene: logTag() }
    historyRows = [report, ...historyRows].slice(0, 6)
  }
  render()
  if (restore) $('make').focus()
}
function pause(cancel = false) {
  if (!trip) return
  halt(trip.stop(performance.now(), cancel))
}
function move(ts) {
  if (!trip) return
  const result = trip.tick(ts, reverse ? -speed : speed)
  if (result.event !== 'run') {
    halt(result)
    return
  }
  if (type === 'ride') {
    d = result.d
    picture()
  } else paint(result.d)
  raf = requestAnimationFrame(move)
}
function begin(keepTap = false) {
  if (type === 'frames') return
  if (trip) {
    pause()
    return
  }
  const game = type === 'guess'
  $('more').open = false
  generation++
  feedback = ''
  report = null
  set('announce', '')
  picture()
  trip = journey({ start: game ? 0 : d, goal: game ? target : null })
  controls()
  if (game) trialWidth = document.querySelector('.screen').getBoundingClientRect().width
  seeRide(keepTap)
  raf = requestAnimationFrame(move)
}
function rewindTo(at) {
  change(() => {
    d = at
    view = 'front'
  })
  const box = document.querySelector('.screen').getBoundingClientRect()
  const pair = document.querySelector('.markers').getBoundingClientRect()
  if (box.top < 0 && pair.bottom - box.top < innerHeight)
    document.querySelector('.watch').scrollIntoView({ block: 'start' })
}
function seeRide(keepTap = false) {
  if (keepTap) {
    const action = $(type === 'guess' ? 'make' : 'run').getBoundingClientRect()
    const scene = document.querySelector('.screen').getBoundingClientRect()
    if (
      action.top >= 0 &&
      action.bottom <= innerHeight &&
      scene.bottom >= Math.min(scene.height / 2, 96)
    )
      return
  }
  const watch = document.querySelector('.watch')
  const r = watch.getBoundingClientRect()
  if (r.bottom > innerHeight || r.top < 0)
    watch.scrollIntoView({ block: r.height > innerHeight ? 'end' : 'nearest' })
}
function grow() {
  large = !large
  controls()
  const watch = document.querySelector('.watch')
  if (
    large ||
    watch.getBoundingClientRect().bottom > window.innerHeight ||
    watch.getBoundingClientRect().top < 0
  )
    watch.scrollIntoView({ block: large ? 'start' : 'nearest' })
}
const resultsCache = {}
function studies() {
  set('frameLead', tr(pitch === 'screen' ? 'lead' : 'worldStep'))
  setButtons('pitch', pitch)
  setButtons('frame', frame)
  const a = makeBands({ mode: 'depth', pitch }),
    b = makeBands({ mode: 'permuted', order: [16, 8, 4], pitch })
  for (const [id, item] of [
    ['bandsA', a],
    ['bandsB', b],
  ]) {
    const ctx = $(id).getContext('2d', { alpha: false, willReadFrequently: true })
    const data = ctx.createImageData(960, 3)
    for (let i = 0; i < 3; i++) {
      const row = item.row(i, frame)
      for (let x = 0; x < 960; x++) {
        const k = (960 * i + x) * 4
        data.data[k] = data.data[k + 1] = data.data[k + 2] = row[x]
        data.data[k + 3] = 255
      }
    }
    const raster = ctx.createImageData(960, 540)
    for (let j = 0; j < 540; j++) {
      const start = Math.floor(j / 180) * 3840
      raster.data.set(data.data.subarray(start, start + 3840), j * 3840)
    }
    ctx.putImageData(raster, 0, 0)
  }
  const total = 960 * 540
  const points = (resultsCache[pitch] ??= Array.from({ length: 11 }, (_, i) => comparison(a, b, i)))
  for (let i = 0; i < 11; i++) {
    let el = $('f' + i)
    if (!el) {
      el = document.createElement('button')
      el.id = 'f' + i
      const graph = writeLine(el, 'span', '')
      graph.setAttribute('aria-hidden', 'true')
      el.append(String(i))
      el.addEventListener('click', () => chooseFrame(i))
      $('plot').append(el)
    }
    const count = points[i]
    el.style.setProperty('--value', (count / total) * 100 + '%')
    press(el, i === frame)
    el.title = tr('count', { n: i }) + ' · ' + tr('number', { n: fmt(count), total: fmt(total) })
    label(el.id, el.title)
  }
  set('total', tr('number', { n: fmt(points[frame]), total: fmt(total) }))
  set('plotNote', tr('stripeStep'))
  $('plotNote').hidden = pitch !== 'screen'
}
function chooseFrame(i) {
  if (i === frame) return
  frame = i
  studies()
  save()
}
for (const b of array('mode')) b.onclick = () => switchPage(b.dataset.mode)
for (const b of array('view'))
  b.onclick = () =>
    change(() => {
      view = b.dataset.view
    }, true)
for (const b of array('air'))
  b.onclick = () =>
    change(() => {
      mode = b.dataset.air
    }, true)
for (const b of array('target'))
  b.onclick = () =>
    change(() => {
      target = Number(b.dataset.target)
    })
for (const b of array('pitch'))
  b.onclick = () => {
    pitch = b.dataset.pitch
    studies()
    save()
  }
for (const b of array('frame')) b.onclick = () => chooseFrame(Number(b.dataset.frame))
$('lang').onchange = () => {
  const lang = $('lang').value
  const interrupted = !!trip
  pause(true)
  if (interrupted) feedback = 'resumed'
  locale = lang
  translate()
  render()
}
// A delayed release belongs to the operation under the finger on press.
// Assistive clicks and native Enter clicks need no previous pointer event.
for (const button of [$('run'), $('make')]) {
  let pressGeneration = 0
  button.onpointerdown = (ev) => {
    if (ev.isPrimary) pressGeneration = generation
  }
  button.onclick = (ev) => {
    if (ev.detail && generation !== pressGeneration) return
    begin(!!ev.detail)
  }
  button.onblur = () => {
    spaceHold = null
  }
  button.onkeyup = (ev) => {
    if (ev.code !== 'Space') return
    ev.preventDefault()
    if (spaceHold?.button === button && spaceHold.id === generation) begin()
    spaceHold = null
  }
}
$('wide').onclick = grow
$('direction').onclick = () =>
  change(() => {
    reverse = !reverse
  }, true)
$('speed').oninput = (ev) => {
  const v = ev.target.valueAsNumber
  change(() => {
    speed = v
  }, true)
}
$('near').onchange = (ev) => {
  const checked = ev.target.checked
  change(() => {
    near = checked
  }, true)
}
$('posts').onchange = (ev) => {
  const checked = ev.target.checked
  change(() => {
    posts = checked
  }, true)
}
$('begin').onclick = () =>
  change(() => {
    d = 0
  })
$('far').onclick = () => rewindTo(2.5)
$('close').onclick = () => rewindTo(8.5)
$('seek').oninput = (ev) => {
  const wanted = ev.target.valueAsNumber
  change(() => {
    d = wanted / 1000
  })
}
function step(i) {
  change(() => {
    d = position(d + (i * (reverse ? -speed : speed)) / 60)
  })
}
$('back').onclick = () => step(-1)
$('forward').onclick = () => step(1)
$('quit').onclick = () => {
  pause(true)
  $('make').focus({ preventScroll: true })
}
$('erase').onclick = () => {
  historyRows = []
  if (!trip) {
    report = null
    feedback = 'wiped'
    render()
  } else historyLog()
  $('make').focus()
  seeRide()
}
document.addEventListener('keydown', (ev) => {
  if (ev.isComposing || ev.altKey || ev.metaKey || ev.ctrlKey) return
  if (ev.repeat && ev.key === 'Enter' && ev.target.matches('button')) {
    ev.preventDefault()
    return
  }
  if (ev.key === 'Escape') {
    if (trip) pause(true)
    else if (large) grow()
    return
  }
  if (type === 'frames') return
  if (ev.target.matches('select,input,summary,[contenteditable]')) return
  if (ev.code === 'Space' && (ev.target === $('make') || ev.target === $('run'))) {
    ev.preventDefault()
    if (!ev.repeat) spaceHold = { button: ev.target, id: generation }
    return
  }
  if (ev.target.matches('button,a') && ev.code === 'Space') return
  const action = $(type === 'guess' ? 'make' : 'run').getBoundingClientRect()
  const scene = document.querySelector('.screen').getBoundingClientRect()
  if (action.top < 0 || action.bottom > innerHeight || scene.bottom <= 0 || scene.top >= innerHeight)
    return
  if (ev.code === 'Space') {
    ev.preventDefault()
    if (!ev.repeat) begin()
  } else if (type === 'ride' && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
    ev.preventDefault()
    step(ev.key === 'ArrowLeft' ? -1 : 1)
  }
})
$('url').onfocus = () => {
  pause(true)
  save()
  $('url').select()
}
$('url').onclick = () => $('url').select()
$('more').ontoggle = () => {
  if ($('more').open) {
    if (trip) pause(true)
    save()
  }
}
$('copy').onclick = async () => {
  if (trip) pause(true)
  const address = $('url').value
  try {
    await navigator.clipboard.writeText(address)
    if (address === $('url').value) set('copying', tr('copied'))
  } catch {
    $('url').focus()
    $('url').select()
    set('copying', tr('select'))
  }
}
window.addEventListener('resize', () => {
  if (!trip) return
  if (type === 'guess') {
    const screen = document.querySelector('.screen').getBoundingClientRect()
    const action = $('make').getBoundingClientRect()
    if (Math.abs(screen.width - trialWidth) > 1 || action.top < 0 || action.bottom > innerHeight) {
      halt({ ...trip.stop(performance.now(), true), event: 'gap' })
      seeRide()
    }
  } else seeRide(true)
})
window.addEventListener('hashchange', hash)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true)
})
window.addEventListener('pagehide', () => pause(true))
hash()
document.body.setAttribute('data-ready', '')
