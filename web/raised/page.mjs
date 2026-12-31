/** The private answers, shuffled offsets and first picture live only in memory. */
const texts = __TRANSLATIONS__
const $ = (key) => document.getElementById(key)
const tr = (key, args = {}) => words[key].replace(/\{(\w+)\}/g, (_, k) => String(args[k]))
const set = (id, value) => {
  if ($(id).textContent !== value) $(id).textContent = value
}
const put = (tag, text) => {
  const x = document.createElement(tag)
  if (text) x.textContent = text
  return x
}
const rad = Math.PI / 180
const wrap = (d) => ((d % 360) + 360) % 360
const choice = (el, group) => el.querySelector('input[name="' + group + '"]:checked')?.value
function icon(type) {
  const ns = 'http://www.w3.org/2000/svg'
  const g = document.createElementNS(ns, 'svg')
  const u = document.createElementNS(ns, 'use')
  g.setAttribute('aria-hidden', 'true')
  u.setAttribute('href', '#' + type)
  g.append(u)
  return g
}
function group(id, values, symbols = true) {
  for (const v of values) {
    const label = put('label'),
      control = put('input'),
      name = put('span')
    control.type = 'radio'
    control.name = id
    control.value = v
    if (symbols) name.append(icon(v + 'Icon'))
    const copy = put('b')
    copy.dataset.t = v
    copy.style.fontWeight = 'inherit'
    name.append(copy)
    label.append(control, name)
    $(id).append(label)
  }
}
group('heights', ['raised', 'lower', 'unsure'])
group('finishes', ['stone', 'ice', 'unsure'])
group('lighting', ['photograph', 'world', 'screen'], false)
for (let j = 0; j < 5; j++) $('progress').append(put('i'))
for (let i = 0; i < 120; i++) {
  const a = (i * 3 - 90) * rad
  const point = (r) => [400 + Math.cos(a) * r, 400 + Math.sin(a) * r].map((v) => v.toFixed(2)).join(' ')
  const path = $(i % 10 ? 'ticks' : 'degrees')
  path.setAttribute(
    'd',
    (path.getAttribute('d') || '') + 'M' + point(389) + 'L' + point(i % 10 ? 384 : 375),
  )
}
const board = $('board')
// Keep repeated captures on one raster path, including after pixel reads.
const ctx = board.getContext('2d', { willReadFrequently: true })
const base = put('canvas')
base.width = base.height = board.width
const baked = base.getContext('2d', { willReadFrequently: true })
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const main = document.querySelector('main')
let lang = 'en',
  words = texts.en
let trial = true,
  first,
  offsets,
  index = 0,
  answers,
  angle = 0,
  lamp = 'photograph'
let raised,
  surface,
  tilt = 0,
  plain = false,
  cue = false
let drag = null,
  animation = 0,
  settle = 0,
  aim = null
let stepping = false,
  foot = null
const lit = () => lamp !== 'photograph'
const now = () => ({
  size: board.width,
  angle,
  tilt: lit() ? tilt : 0,
  raised,
  cue: lit() && cue,
  material: lit() && plain ? 'neutral' : 'mixed-' + surface,
  light: lamp === 'screen' ? 'screen' : 'map',
  seed: 3,
})
const initial = () => ({
  size: base.width,
  angle: 0,
  raised: first.raised,
  material: 'mixed-' + first.surface,
  light: 'map',
  seed: 3,
})
const origin = (i) => wrap(first.angle + offsets[i])
function shuffles() {
  const bag = [0, 60, -60, 180]
  for (let i = bag.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }
  return [0, ...bag]
}
function switchToFirst(i = 0) {
  lamp = 'photograph'
  angle = origin(i)
  raised = first.raised
  surface = first.surface
  tilt = 0
  cue = plain = false
}
function begin() {
  stop()
  release()
  stepping = false
  foot = null
  trial = true
  index = 0
  answers = new Map()
  first = {
    raised: Math.random() < 0.5,
    surface: Math.random() < 0.5 ? 'stone' : 'ice',
    angle: 15 * Math.floor(Math.random() * 24),
  }
  offsets = shuffles()
  switchToFirst()
  render(baked, initial())
  $('why').open = false
  for (const k of ['slant', 'stairs', 'mark']) $(k).checked = false
  sync()
}
function fillAnswers() {
  const row = answers.get(index)
  for (const key of ['heights', 'finishes']) {
    for (const b of $(key).querySelectorAll('input')) b.checked = b.value === row?.[key]
  }
  validate()
}
function validate() {
  $('next').disabled = !choice($('heights'), 'heights') || !choice($('finishes'), 'finishes')
}
function save() {
  const heights = choice($('heights'), 'heights'),
    finishes = choice($('finishes'), 'finishes')
  if (heights && finishes) answers.set(index, { heights, finishes })
}
function setChecked(id, on) {
  $(id).checked = !!on
}
function takeFocus(node) {
  if (!main.hidden) {
    node.focus({ preventScroll: true })
    const rect = $('dial').getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > innerHeight || $('title').getBoundingClientRect().top < 0)
      main.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
}
function entered() {
  $('description').open = false
  sync()
  takeFocus($('title'))
}
function setLab(i = 0) {
  stop()
  release()
  trial = false
  switchToFirst(i)
  foot = null
  stepping = false
  entered()
}
function record() {
  $('table').replaceChildren()
  let seenRepeat = false
  for (let i = 0; i < offsets.length; i++) {
    if (!answers.has(i)) continue
    const b = put('button')
    b.type = 'button'
    b.dataset.item = i
    const label =
      i === 0
        ? words.first
        : offsets[i] === 0
          ? words.repeated
          : (offsets[i] > 0 ? '+' : '') + offsets[i] + '°'
    const row = answers.get(i)
    const copy = put('span', tr('fraction', { name: words[row.heights], surface: words[row.finishes] }))
    const top = put('small', i + 1 + ' · ' + label)
    b.append(top, icon(row.heights + 'Icon'), copy)
    b.addEventListener('click', () => setLab(i))
    $('table').append(b)
    seenRepeat ||= i !== 0 && offsets[i] === 0
  }
  $('duplicate').hidden = !seenRepeat || !answers.has(0)
  $('record').hidden = trial || !answers.size
}
function info() {
  if (trial) {
    const degree = wrap(angle + (raised ? 210 : 30) + 90)
    const side = words.directions.split('|')[Math.round(degree / 45) % 8]
    set('words', tr('lit', { side }) + ' ' + words[surface + 'Pattern'])
    board.setAttribute('aria-label', words.questionAlt)
  } else {
    const copy = tr('fraction', {
      name: words[raised ? 'raised' : 'lower'],
      surface: words[plain ? 'unknown' : surface],
    })
    set('prompt', words.actual + ' · ' + copy)
    set(
      'words',
      [
        plain ? words.plain : words.painted,
        tr('location', { angle: wrap(Math.round(angle)), tilt: lit() ? tilt : 0 }),
        copy,
      ].join(' '),
    )
    board.setAttribute('aria-label', words.drag)
  }
}
function prepareSteps() {
  for (let j = 1; j < 7; j++) {
    const tile = put('button')
    tile.type = 'button'
    tile.dataset.index = j
    tile.addEventListener('click', () => {
      if (!stepping) return
      stop()
      foot = j
      angle = wrap(Math.round(angle))
      refresh()
    })
    $('land').append(tile)
  }
}
$('dial').after($('path'))
prepareSteps()
function steps() {
  $('land').hidden = $('path').hidden = !stepping
  if (!stepping) return
  const cells = dialCells(now())
  const types = Array.from($('land').children)
  for (const it of types) {
    const i = Number(it.dataset.index)
    const c = cells[i]
    it.style.left = c.u * 100 + '%'
    it.style.top = c.v * 100 + '%'
    it.setAttribute('aria-label', tr('near', { i }))
    it.setAttribute('aria-pressed', String(foot === i))
    if (foot === i) {
      it.dataset.mark = c.material
      it.textContent = c.material === 'stone' ? '✓' : '×'
    } else {
      delete it.dataset.mark
      it.textContent = ''
    }
  }
  set('outcome', foot === null ? '' : words[cells[foot].material === 'stone' ? 'good' : 'tryAgain'])
}
function draw(quick = false) {
  if (!lit()) {
    const size = base.width
    if (board.width !== size) board.width = board.height = size
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.rotate(wrap(angle) * rad)
    ctx.drawImage(base, -size / 2, -size / 2)
    ctx.restore()
  } else {
    const size = quick ? 416 : base.width
    if (board.width !== size) board.width = board.height = size
    render(ctx, now())
  }
  steps()
}
function meter() {
  const bearing = wrap(Math.round(angle))
  const elevation = lit() ? tilt : 0
  for (let [id, value] of [
    ['angle', bearing],
    ['tilt', elevation],
  ]) {
    const slider = $(id)
    if (slider.valueAsNumber !== value) slider.value = value
    const out = slider.nextElementSibling
    if (out.value !== value + '°') out.value = value + '°'
    slider.setAttribute('aria-valuetext', value + '°')
  }
  if (!trial) {
    board.setAttribute('aria-valuenow', bearing)
    board.setAttribute('aria-valuetext', tr('location', { angle: bearing, tilt: elevation }))
  }
  for (let b of $('table').children) {
    const on = !lit() && origin(Number(b.dataset.item)) === bearing
    b.setAttribute('aria-pressed', String(on))
  }
}
function refresh(quick = false) {
  meter()
  info()
  draw(quick)
  if (quick) {
    clearTimeout(settle)
    settle = setTimeout(() => {
      if (!animation && !drag) draw()
    }, 165)
  }
}
function sync() {
  $('description').open = false
  document.body.classList.toggle('lab', !trial)
  document.body.dataset.mode = trial ? 'trial' : 'lab'
  $('trial').hidden = !trial
  $('progress').hidden = !trial
  $('lab').hidden = $('why').hidden = $('moveHint').hidden = trial
  if (trial) {
    set('title', words.title)
    set('count', tr('view', { i: index + 1 }))
    set('prompt', words.prompt)
    set('nextText', index === 4 ? words.finish : words.next)
    Array.from($('progress').children).forEach((dot, i) => dot.classList.toggle('on', i <= index))
    $('prev').hidden = !index
    board.setAttribute('role', 'img')
    for (let k of [
      'tabindex',
      'aria-valuenow',
      'aria-valuetext',
      'aria-valuemin',
      'aria-valuemax',
      'aria-describedby',
    ])
      board.removeAttribute(k)
    fillAnswers()
  } else {
    set('count', words.nameplate)
    set('title', words.workshop)
    board.setAttribute('role', 'slider')
    board.setAttribute('tabindex', '0')
    board.setAttribute('aria-valuemin', '0')
    board.setAttribute('aria-valuemax', '359')
    board.setAttribute('aria-describedby', 'moveHint')
    for (let option of $('lighting').querySelectorAll('input')) option.checked = option.value === lamp
    $('flip').disabled = $('tilt').disabled = $('cue').disabled = $('plain').disabled = !lit()
    $('swap').disabled = !lit() || plain
    for (let k of ['tilt', 'cue', 'plain']) $(k).parentElement.classList.toggle('dim', !lit())
    $('step').disabled = plain
    set('stepText', words[stepping ? 'leave' : 'test'])
    $('step').setAttribute('aria-pressed', String(stepping))
    set(
      'lampNote',
      words[
        plain ? 'wash' : lamp === 'world' ? 'worldInfo' : lamp === 'screen' ? 'screenInfo' : 'lockInfo'
      ],
    )
    setChecked('cue', cue && lit())
    setChecked('plain', plain && lit())
  }
  record()
  refresh()
  $('pair').hidden = trial
  if (!trial) twins()
}
// Keep keyboard focus below the compact pinned view on a tall phone.
document.addEventListener('focusin', (e) => {
  if (trial || !['lab', 'path', 'description'].some((id) => $(id).contains(e.target))) return
  if (getComputedStyle($('dial')).position !== 'sticky') return
  const target = e.target.closest('label, button, summary') || e.target
  requestAnimationFrame(() => {
    if (document.activeElement !== e.target) return
    const bounds = target.getBoundingClientRect()
    const dial = $('dial').getBoundingClientRect()
    const top = dial.height + 16
    const end = innerHeight - 10
    const wanted = Math.max(top, Math.min(end - bounds.height, bounds.top))
    const offset = bounds.top - wanted
    const back = dial.top < -1 ? dial.top : 0
    if (Math.abs(offset) > 1 || back)
      window.scrollBy({ top: Math.min(back || offset, offset), behavior: 'instant' })
  })
})

// A separate experiment on a pair of signed meshes. Pixel centers use a
// half-open disk at native resolution. Compare RGB before CSS scaling.
let lastMatch = '',
  differenceCount = null,
  examined = 0
function twins() {
  const tilt = $('slant').checked ? 34 : 0
  const cue = $('stairs').checked
  const key = [tilt, cue, $('mark').checked].join(',')
  if (lastMatch !== key) {
    const images = ['hill', 'pit'].map((id, i) => {
      const g = $(id).getContext('2d', { willReadFrequently: true })
      render(g, {
        size: 800,
        raised: i === 0,
        angle: 180 * i,
        cueOpposite: i === 1,
        light: 'map',
        material: 'neutral',
        tilt,
        cue,
      })
      return g.getImageData(0, 0, 800, 800)
    })
    const [a, b] = images.map((im) => im.data)
    differenceCount = 0
    examined = 0
    for (let y = 0; y < 800; y++) {
      const dy = (y + 0.5 - 400) ** 2
      for (let x = 0; x < 800; x++) {
        if (dy + (x + 0.5 - 400) ** 2 >= 320 ** 2) continue
        const j = 4 * (800 * y + x)
        examined++
        const delta = a[j] !== b[j] || a[j + 1] !== b[j + 1] || a[j + 2] !== b[j + 2]
        if (delta) differenceCount++
        if ($('mark').checked) {
          b[j] = delta ? 250 : 18
          b[j + 1] = delta ? 189 : 49
          b[j + 2] = delta ? 100 : 58
          b[j + 3] = 255
        }
      }
    }
    if ($('mark').checked) $('pit').getContext('2d').putImageData(images[1], 0, 0)
    lastMatch = key
  }
  const f = new Intl.NumberFormat(lang)
  $('different').value = tr('different', { n: f.format(differenceCount), total: f.format(examined) })
}
for (const k of ['slant', 'stairs', 'mark']) $(k).addEventListener('change', twins)

function language() {
  const code = location.hash.slice(1)
  lang = Object.hasOwn(texts, code) ? code : 'en'
  words = texts[lang]
  document.documentElement.lang = lang
  document.title = words.title + ' · Realism Lab'
  $('home').href =
    'https://dlcksghl159.github.io/realism-lab/' + (lang === 'en' ? '' : 'index.' + lang + '.html')
  $('lang').value = lang
  $('lang').setAttribute('aria-label', words.language)
  set('langName', words.name)
  for (const x of document.querySelectorAll('[data-t]')) x.textContent = words[x.dataset.t]
  for (const x of document.querySelectorAll('[data-label]')) {
    x.setAttribute('aria-label', words[x.dataset.label])
    x.title = words[x.dataset.label]
  }
}
function stop() {
  cancelAnimationFrame(animation)
  clearTimeout(settle)
  animation = 0
  aim = null
}
function release(id) {
  if (!drag || (id !== undefined && drag.id !== id)) return
  const key = drag.id
  drag = null
  if (board.hasPointerCapture(key)) board.releasePointerCapture(key)
}
function goto(d) {
  if (trial) return
  release()
  stop()
  angle = wrap(Math.round(d))
  foot = null
  refresh()
}
function turn(delta) {
  if (trial) return
  const target = (aim ?? Math.round(angle)) + delta
  const start = angle,
    t0 = performance.now()
  stop()
  release()
  foot = null
  if (!$('motion').checked) {
    goto(target)
    return
  }
  aim = target
  const duration = Math.min(970, 210 + Math.abs(target - start) * 2.7)
  function tick(t) {
    const u = Math.min(1, Math.max(0, (t - t0) / duration))
    angle = start + (target - start) * u * u * (3 - 2 * u)
    if (u < 1) {
      meter()
      draw(true)
      animation = requestAnimationFrame(tick)
    } else goto(target)
  }
  animation = requestAnimationFrame(tick)
}
function angleOf(event) {
  const box = board.getBoundingClientRect()
  const dx = event.clientX - box.left - box.width / 2
  const dy = event.clientY - box.top - box.height / 2
  if (Math.hypot(dx, dy) < Math.max(10, box.width * 0.08)) return null
  return Math.atan2(dy, dx) / rad
}
board.addEventListener('pointerdown', (e) => {
  if (trial || e.button !== 0 || !e.isPrimary || drag) return
  const a = angleOf(e)
  if (a === null) return
  stop()
  foot = null
  try {
    board.setPointerCapture(e.pointerId)
  } catch {
    return
  }
  drag = { id: e.pointerId, last: a, from: angle }
  board.focus({ preventScroll: true })
})
board.addEventListener('pointermove', (e) => {
  if (drag?.id !== e.pointerId) return
  const a = angleOf(e)
  if (a !== null && drag.last !== null) angle += wrap(a - drag.last + 180) - 180
  drag.last = a
  refresh(true)
})
board.addEventListener('pointerup', (e) => {
  if (drag?.id !== e.pointerId) return
  const a = angleOf(e)
  if (a !== null && drag.last !== null) angle += wrap(a - drag.last + 180) - 180
  goto(angle)
})
function cancelDrag(e) {
  if (drag && (!e || e.pointerId === drag.id)) goto(drag.from)
}
board.addEventListener('pointercancel', cancelDrag)
board.addEventListener('lostpointercapture', cancelDrag)
board.addEventListener('keydown', (e) => {
  if (trial || e.ctrlKey || e.metaKey || e.altKey) return
  const step = e.shiftKey ? 15 : 1
  const map = {
    ArrowLeft: -step,
    ArrowDown: -step,
    ArrowRight: step,
    ArrowUp: step,
    PageUp: 60,
    PageDown: -60,
  }
  if (Object.hasOwn(map, e.key)) goto(angle + map[e.key])
  else if (e.key === 'Home') goto(0)
  else if (e.key === 'End') goto(359)
  else if (e.key === 'Escape') cancelDrag()
  else return
  e.preventDefault()
})
function freezeMotion() {
  if (trial) return
  if (drag) cancelDrag()
  else if (animation) goto(angle)
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) freezeMotion()
})
window.addEventListener('blur', freezeMotion)
window.addEventListener('pagehide', freezeMotion)
function locale() {
  const checked = trial ? Array.from($('choices').querySelectorAll('input:checked')) : []
  freezeMotion()
  language()
  sync()
  for (let b of checked) b.checked = true
  validate()
}
$('lang').addEventListener('change', () => {
  location.hash = $('lang').value
})
window.addEventListener('hashchange', locale)
$('choices').addEventListener('change', validate)
$('choices').addEventListener('submit', (e) => {
  e.preventDefault()
  if (!trial || $('next').disabled) return
  save()
  if (index === 4) setLab()
  else {
    switchToFirst(++index)
    entered()
  }
})
$('prev').addEventListener('click', () => {
  if (!trial || !index) return
  save()
  switchToFirst(--index)
  entered()
})
$('skip').addEventListener('click', () => {
  save()
  setLab()
})
$('ccw').addEventListener('click', () => turn(-60))
$('cw').addEventListener('click', () => turn(60))
$('opposite').addEventListener('click', () => turn(180))
$('reset').addEventListener('click', () => setLab())
$('original').addEventListener('click', () => setLab())
$('new').addEventListener('click', () => {
  begin()
  takeFocus($('title'))
})
for (const id of ['angle', 'tilt']) {
  $(id).addEventListener('input', () => {
    release()
    stop()
    angle = $('angle').valueAsNumber
    tilt = $('tilt').valueAsNumber
    foot = null
    refresh(true)
  })
  $(id).addEventListener('change', () => {
    if (!trial && !animation) refresh()
  })
}
$('lighting').addEventListener('change', (e) => {
  freezeMotion()
  const value = e.target.value
  if (value === 'photograph') {
    const previous = angle
    switchToFirst()
    angle = previous
  } else lamp = value
  foot = null
  sync()
})
function modify(key) {
  freezeMotion()
  if (key === 'cue') cue = $('cue').checked
  if (key === 'plain') {
    plain = $('plain').checked
    if (plain) stepping = false
  }
  if (key === 'swap') surface = surface === 'stone' ? 'ice' : 'stone'
  if (key === 'flip') raised = !raised
  foot = null
  sync()
}
for (const id of ['plain', 'cue']) $(id).addEventListener('change', () => modify(id))
for (const id of ['swap', 'flip']) $(id).addEventListener('click', () => modify(id))
$('step').addEventListener('click', () => {
  freezeMotion()
  stepping = !stepping
  foot = null
  sync()
  if (stepping) {
    $('land').firstElementChild.focus({ preventScroll: true })
    $('dial').scrollIntoView({ block: 'start', behavior: 'instant' })
  }
})
$('approach').addEventListener('click', () => {
  turn(60)
  board.focus({ preventScroll: true })
  $('dial').scrollIntoView({ block: 'start', behavior: 'instant' })
})
$('motion').addEventListener('change', () => {
  if (!$('motion').checked) freezeMotion()
})
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    $('motion').checked = false
    freezeMotion()
  }
})
$('motion').checked = !reduced.matches
language()
begin()
main.hidden = false
document.body.dataset.ready = 'true'
