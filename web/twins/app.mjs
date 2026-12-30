import { initial, project, radians, solve } from './model.mjs'
import { chart } from './chart.mjs'
import { W, H, panorama, buoy } from './water.mjs'
import { firstTurn } from '../../skills/realism-lab/scripts/bearing.mjs'

const languages = __TWINS_WORDS__
const id = (s) => document.getElementById(s)
const all = (s) => [...document.querySelectorAll(s)]
const file = location.protocol === 'file:'
const hosted = /^https?:/.test(location.protocol)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const s = initial()
const language = id('language'),
  range = id('range'),
  sweep = id('sweep')
let words, locale, format, url
const dims = { distance: [20, 80], view: [0, 2], motion: [-1, 1] }
const abbr = { L: 'L', R: 'R', ahead: 'ahead' }
function restore() {
  const saved = new URLSearchParams(file ? location.hash.slice(1) : location.search)
  function number(k, fallback) {
    const [lo, hi] = dims[k],
      v = saved.get(k)
    return v && /^-?\d+$/.test(v) && +v >= lo && +v <= hi ? +v : fallback
  }
  const mount = saved.get('mount')
  s.range = number('distance', 20) / 10
  s.offset = mount === '0' ? 0 : 3
  s.eye = number('view', 0)
  s.instrument = saved.get('turn') === 'camera' ? 'camera' : 'bow'
  s.travel = number('motion', 0)
  s.guess = null
  setLanguage(saved.get('lang') || 'en')
}
function current() {
  // Never copy the local path or pass arbitrary query values on.
  const p = new URLSearchParams()
  if (locale !== 'en') p.set('lang', locale)
  if (s.range !== 2) p.set('distance', Math.round(s.range * 10))
  if (s.offset !== 3) p.set('mount', s.offset)
  if (s.eye) p.set('view', s.eye)
  if (s.instrument !== 'bow') p.set('turn', s.instrument)
  if (s.travel) p.set('motion', s.travel)
  const dest = file
    ? new URL('https://dlcksghl159.github.io/realism-lab/bearings/')
    : new URL(location.href)
  dest.search = p.toString()
  dest.hash = ''
  url = dest.href
  const here = new URL(location.href)
  if (file) here.hash = p.toString()
  try {
    history.replaceState(null, '', file ? here : dest)
  } catch {}
  id('perma').value = url
  id('perma').hidden = true
  id('copied').textContent = ''
}
function t(key, repl = {}) {
  return words[key].replace(/\{(\w+)\}/g, (_, k) => repl[k])
}
const label = (n) => t('unit', { d: format.format(n) })
function turn(command, rad) {
  if (command === 'ahead') return words.ahead
  return t('turn', { a: format.format(Math.abs(rad / radians)), side: words[abbr[command]] })
}
function degrees(obj) {
  return turn(obj.command, obj.angle)
}
function setLanguage(tag) {
  locale = Object.hasOwn(languages, tag) ? tag : 'en'
  words = languages[locale]
  format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  language.value = locale
  document.documentElement.lang = locale
  document.title = words.title + ' · Realism Lab'
  language.setAttribute('aria-label', words.language)
  for (const e of all('[data-t]')) e.textContent = words[e.dataset.t]
  for (const e of all('[data-a]')) e.setAttribute('aria-label', words[e.dataset.a])
  for (const e of all('[data-r]')) e.textContent = label(+e.dataset.r)
  id('brand').href =
    'https://dlcksghl159.github.io/realism-lab/' + (locale === 'en' ? '' : '#' + locale)
}
const surface = id('paint'),
  c = surface.getContext('2d', { alpha: false })
let frame = 0,
  currentYaw = 0,
  shown = ''
function paint(yaw) {
  currentYaw = yaw
  const q = project(s.range, yaw)
  const key = String(yaw) + ' ' + (q.position < -0.08 || q.position > 1.08 ? '-' : s.range)
  if (shown === key) return
  shown = key
  c.setTransform(surface.width / W, 0, 0, surface.height / H, 0, 0)
  panorama(c, yaw / radians)
  buoy(c, { x: q.position * W, depth: q.depth })
}
function sweepTo(yaw, animate) {
  cancelAnimationFrame(frame)
  if (!animate || !sweep.checked || reduced.matches || Math.abs(currentYaw - yaw) < 0.00001) {
    paint(yaw)
    return
  }
  const origin = currentYaw,
    start = performance.now()
  function move(now) {
    const h = Math.min(1, Math.max(0, (now - start) / 570))
    if (h === 1) {
      paint(yaw)
      return
    }
    paint(origin + (yaw - origin) * h * h * (3 - 2 * h))
    frame = requestAnimationFrame(move)
  }
  frame = requestAnimationFrame(move)
}
function render(animate = false) {
  current()
  const d = solve(s)
  const { camera, yaw, answer, now, delayed, aim } = d
  const cam = firstTurn({ pivot: camera, target: aim, heading: yaw })
  const bow = firstTurn({ pivot: [0, 0], target: aim })
  const command = answer.command
  const right = s.guess === command
  range.value = String(Math.round(s.range * 10))
  range.setAttribute('aria-valuetext', label(s.range))
  id('reading').textContent = label(s.range)
  range.style.setProperty('--progress', ((s.range - 2) / 6) * 100 + '%')
  id('drift').value = String(s.travel)
  id('pan').value = String(s.eye)
  id('mount').value = String(s.offset)
  for (const [selector, field, value] of [
    ['action', 'action', s.instrument],
    ['r', 'r', String(s.range)],
  ]) {
    for (const e of all('[data-' + selector + ']'))
      e.setAttribute('aria-pressed', String(e.dataset[field] === value))
  }
  for (const e of all('[data-guess]')) {
    e.setAttribute('aria-pressed', String(e.dataset.guess === s.guess))
    e.classList.toggle('correct', !!s.guess && command === e.dataset.guess)
  }
  const direction = id('direction'),
    distance = project(s.range, yaw).position
  const off = distance < 0 || distance > 1
  direction.hidden = !off
  id('pointer').textContent = format.format(Math.abs(now.angle / radians)) + '°'
  const spoken = t('spoken', { bearing: turn(yaw === 0 ? 'ahead' : 'L', yaw), lamp: degrees(now) })
  surface.setAttribute(
    'aria-label',
    [words.view, off ? words.off : words.inside, spoken].join('. ').replaceAll('..', '.'),
  )
  id('look').querySelector('span').textContent = s.eye === 1 ? words.back : words.go
  id('after').hidden = !delayed
  const plan = id('plan')
  const status = id('status')
  const feedback = t('explain', { cam: degrees(cam), boat: degrees(bow) })
  const proof = t('proof', { side: format.format(aim[0]), forward: format.format(aim[1]) })
  plan.innerHTML = chart(s, d, label)
  plan.setAttribute(
    'aria-label',
    [
      words.roll,
      words.field,
      words[s.offset ? 'arm' : 'center'],
      label(s.range),
      words[delayed ? 'wait' : 'now'],
      proof,
    ].join(' '),
  )
  status.dataset.answer = s.guess ? (right ? 'hit' : 'miss') : ''
  id('badge').setAttribute('href', right ? '#check' : '#compass')
  id('result').textContent = s.guess ? words[right ? 'matched' : 'missed'] : ''
  id('hint').textContent =
    (s.guess ? feedback : off ? words.prompt : words.inside) + ' ' + (delayed ? words.wait : '')
  id('proof').textContent = s.guess ? proof : ''
  id('timing').textContent = words[delayed ? 'wait' : 'now']
  id('variants').textContent = words[d.rangeCase.unambiguous ? 'one' : 'several']
  sweepTo(yaw, animate)
}

for (const [tag, wording] of Object.entries(languages)) {
  const o = document.createElement('option')
  o.value = tag
  o.lang = tag
  o.textContent = wording.name
  language.add(o)
}
function change(field, v) {
  if (s[field] === v && field !== 'guess') return
  if (field !== 'guess') s.guess = null
  s[field] = v
  render(field === 'eye')
}
restore()
sweep.checked = !reduced.matches
sweep.disabled = reduced.matches
reduced.addEventListener('change', () => {
  sweep.disabled = reduced.matches
  if (reduced.matches) {
    sweep.checked = false
    render()
  }
})
sweep.addEventListener('change', () => {
  if (!sweep.checked) render()
})
language.addEventListener('change', () => {
  setLanguage(language.value)
  render()
})
for (const e of all('[data-action]')) e.onclick = () => change('instrument', e.dataset.action)
for (const e of all('[data-r]')) e.onclick = () => change('range', +e.dataset.r)
for (const e of all('[data-guess]')) e.onclick = () => change('guess', e.dataset.guess)
range.oninput = () => change('range', +range.value / 10)
for (const [el, key] of [
  ['pan', 'eye'],
  ['mount', 'offset'],
  ['drift', 'travel'],
]) {
  id(el).onchange = () => change(key, +id(el).value)
}
id('again').onclick = () => {
  Object.assign(s, initial(), { guess: null })
  render()
}
id('look').onclick = () => change('eye', s.eye === 1 ? 0 : 1)
id('share').onclick = async () => {
  const before = url
  try {
    if (!hosted || !navigator.clipboard) throw Error()
    await navigator.clipboard.writeText(url)
    if (before === url) id('copied').textContent = words.copied
  } catch {
    if (before === url) {
      const bar = id('perma')
      bar.hidden = false
      bar.focus()
      bar.select()
    }
  }
}
if (file)
  window.addEventListener('hashchange', () => {
    restore()
    render()
  })
if (s.travel || s.eye === 2 || s.offset === 0) id('options').open = true
render()
