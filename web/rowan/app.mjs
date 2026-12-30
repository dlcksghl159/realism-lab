import { W, H, rgba } from './paint.mjs'
import { plants, policies, render } from './hedge.mjs'
import { frame } from './grid.mjs'

const words = __ROWAN_WORDS__
const id = (s) => document.getElementById(s)
const all = (s) => [...document.querySelectorAll(s)]
let language = 'en'
const t = (key, vars = {}) => words[language][key].replace(/\{(\w+)\}/g, (_, k) => vars[k])
const txt = (tag, s) => {
  const node = id(tag)
  if (node.textContent !== s) node.textContent = s
}
const ask = (node, key, value) => node.setAttribute('aria-' + key, String(value))
const initial = {
  ripe: 37,
  marks: 0,
  policy: 'star',
  step: 1,
  wind: 0,
  layout: 'reserve',
  bw: false,
  tested: false,
  read: false,
}
const presets = {
  gray: { bw: true, policy: 'hue' },
  edge: { bw: true, policy: 'edge', wind: 3 },
  small: { ripe: 27, marks: 19, wind: 3, step: 4, layout: 'original' },
  fixed: { ripe: 27, marks: 19, wind: 3, step: 4 },
}
const state = { ...initial }
const bits = (mask) => plants.flatMap((_, i) => (mask & (1 << i) ? [i + 1] : []))
const list = (mask) => bits(mask).join(' · ')
const total = (mask) => bits(mask).length
function pixels(view, values, w) {
  view.width = w
  view.height = values.length / w
  const ctx = view.getContext('2d', { alpha: false })
  const im = ctx.createImageData(w, view.height)
  rgba(values, im.data)
  ctx.putImageData(im, 0, 0)
}

// Crop the first shrub before it is marked. The key uses the same artwork as the row.
function example(canvas, policy, ripe) {
  const src = render({ ripe: +ripe, bw: state.bw, policy, wind: 0 })
  const w = 48
  const sample = new Uint32Array(w * w)
  const { x, y } = plants[0]
  for (let j = 0; j < w; j++) {
    const start = W * (y - 25 + j) + x - w / 2
    sample.set(src.subarray(start, start + w), j * w)
  }
  pixels(canvas, sample, w)
}
const put = (where, label, fn) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = label
  b.addEventListener('click', fn)
  id(where).appendChild(b)
  return b
}
const shrubs = plants.map((_, i) => {
  const b = put('plants', 'plant', () => mark(i))
  const sign = document.createElement('span')
  sign.textContent = String(i + 1)
  sign.setAttribute('aria-hidden', 'true')
  b.appendChild(sign)
  return b
})
const options = policies.map((policy) => {
  const b = put('cues', 'choice', () => {
    state.policy = policy
    draw()
  })
  b.dataset.policy = policy
  const image = document.createElement('canvas')
  image.width = 48
  image.height = 48
  image.setAttribute('aria-hidden', 'true')
  b.appendChild(image)
  const title = document.createElement('span')
  title.dataset.t = policy
  b.appendChild(title)
  return b
})
for (const [code, w] of Object.entries(words)) {
  const o = document.createElement('option')
  o.lang = code
  o.value = code
  o.textContent = w.name
  id('language').appendChild(o)
}
function setLanguage(lang) {
  language = Object.hasOwn(words, lang) ? lang : 'en'
  id('language').value = language
  document.documentElement.lang = language
  document.title = t('title') + ' · Realism Lab'
  id('brand').href =
    'https://dlcksghl159.github.io/realism-lab/' +
    (language === 'en' ? '' : 'index.' + language + '.html')
  ask(id('language'), 'label', t('language'))
  all('[data-t]').forEach((n) => (n.textContent = t(n.dataset.t)))
  all('[data-a]').forEach((n) => ask(n, 'label', t(n.dataset.a)))
  shrubs.forEach((b, i) => ask(b, 'label', t('bush', { n: i + 1 })))
  draw()
}

function draw() {
  const { read, tested, policy, ripe, marks, bw, wind, step, layout } = state
  id('plants').classList.toggle('lower', step > 1)
  id('plants').classList.toggle('mono', bw)
  pixels(id('valley'), frame(state), W / step)
  shrubs.forEach((b, i) => ask(b, 'pressed', Boolean(marks & (1 << i))))
  options.forEach((b) => {
    ask(b, 'pressed', policy === b.dataset.policy)
    example(b.firstElementChild, b.dataset.policy, true)
  })
  all('figure canvas').forEach((canvas, i) => example(canvas, policy, i === 1))
  txt('tip', t(policy + 'Tip'))
  ask(id('gray'), 'pressed', bw)
  id('leaf').value = wind
  all('[data-step]').forEach((b) => ask(b, 'pressed', step === Number(b.dataset.step)))
  id('low').hidden = step < 3 || policy !== 'star'
  id('reserve').checked = layout === 'reserve'
  txt('count', String(total(marks)))
  txt('read', t(read ? 'hide' : 'show'))
  ask(id('read'), 'expanded', read)
  txt('answer', read ? t('ready', { list: list(ripe) }) : '')
  id('check').querySelector('span').textContent = t(tested ? 'retake' : 'check')
  const missed = ripe & ~marks,
    extra = marks & ~ripe
  const report = [
    missed ? t('miss', { list: list(missed) }) : '',
    extra ? t('extra', { list: list(extra) }) : '',
  ].filter(Boolean)
  txt(
    'status',
    tested
      ? marks === ripe
        ? t('all')
        : t('result', { n: total(ripe & marks), total: total(ripe) })
      : '',
  )
  txt('details', tested ? report.join('   /   ') : '')
}
function mark(i) {
  state.marks ^= 1 << i
  state.tested = false
  draw()
}
function load() {
  const [lang, mode] = location.hash.slice(1).split('/')
  if (id('decision').open) id('decision').close()
  if (Object.hasOwn(presets, mode)) Object.assign(state, initial, presets[mode])
  setLanguage(lang)
}
id('language').addEventListener('change', (e) => {
  const tag = e.currentTarget.value
  try {
    history.replaceState(null, '', '#' + tag)
  } catch {
    location.hash = tag
  }
  setLanguage(tag)
})
window.addEventListener('hashchange', load)
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault()
  id('choice').focus({ preventScroll: true })
  id('choice').scrollIntoView({ block: 'start' })
})
const dialog = id('decision')
id('again').addEventListener('click', () => {
  if (state.marks && !state.tested) {
    id('again').focus({ preventScroll: true })
    dialog.showModal()
  } else nextRow()
})
id('keep').addEventListener('click', () => dialog.close())
id('replace').addEventListener('click', () => {
  dialog.close()
  nextRow()
})
function nextRow() {
  const old = state.ripe
  // Choose one of the other 61 nontrivial rows. Always include both states.
  const pick = 1 + Math.floor(Math.random() * 61)
  state.ripe = pick + (pick >= old ? 1 : 0)
  state.marks = 0
  state.read = false
  state.tested = false
  draw()
}
id('check').addEventListener('click', () => {
  if (state.tested) {
    state.marks = 0
    state.read = false
  }
  state.tested = !state.tested
  draw()
})
id('read').addEventListener('click', () => {
  state.read = !state.read
  draw()
})
id('gray').addEventListener('click', () => {
  state.bw = !state.bw
  draw()
})
id('leaf').addEventListener('input', (e) => {
  state.wind = +e.target.value
  draw()
})
id('reserve').addEventListener('change', (e) => {
  state.layout = e.target.checked ? 'reserve' : 'original'
  draw()
})
for (const b of all('[data-step]'))
  b.addEventListener('click', () => {
    state.step = +b.dataset.step
    draw()
  })
document.addEventListener('keydown', (e) => {
  if (
    dialog.open ||
    !id('numbers').checked ||
    e.repeat ||
    e.altKey ||
    e.shiftKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.isComposing ||
    e.defaultPrevented
  )
    return
  if (e.target.closest('select,input,textarea,[contenteditable]')) return
  if (!/^[1-6]$/.test(e.key)) return
  mark(+e.key - 1)
})
window.render_game_to_text = () =>
  JSON.stringify({
    language,
    ...state,
    confirming: dialog.open,
    numbers: id('numbers').checked,
    ready: bits(state.ripe),
    chosen: bits(state.marks),
    grid: [W / state.step, H / state.step],
    origin: 'upper left, x right and y down. Plant positions in the original 384 by 216 illustration.',
    plants,
    report: id('status').textContent,
  })
// All still poses are input controlled. No time passes with a held number.
window.advanceTime = () => draw()
load()
