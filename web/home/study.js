import { readCover } from '../../studies/reed/cover/crop.mjs'
import { measureHud } from '../../skills/realism-lab/scripts/landmarks.mjs'

const one = (s) => document.querySelector(s)
const all = (s) => Array.from(document.querySelectorAll(s))
const { pages, rules } = JSON.parse(one('#data').textContent)
const pair = one('#pair')
const panels = all('#pair article')
const mobile = matchMedia('(max-width:700px)')
const points = all('[data-point]').map((el) => el.dataset.point)
const range = one('#size')
let locale, words, point, number
let loaded = false,
  revision = 0,
  next = 0,
  write = 0,
  height = 410

function fit() {
  const scale = panels[0].querySelector('.shot').getBoundingClientRect().width / 320
  if (!scale) return
  pair.style.setProperty('--scale', scale)
  pair.style.setProperty('--height', Math.ceil(height * scale + 2) + 'px')
}

function show(view) {
  pair.dataset.view = view
  one('.selection').hidden = !mobile.matches
  for (const el of all('button[data-view]')) el.setAttribute('aria-pressed', el.dataset.view === view)
}

function outline(panel, name, coords) {
  for (const shape of panel.querySelectorAll('.marks ' + name)) {
    for (const [key, value] of Object.entries(coords)) shape.setAttribute(key, value)
  }
}

function fail() {
  loaded = false
  pair.setAttribute('aria-busy', 'false')
  one('#failure').hidden = false
  one('.panels').hidden = true
  one('#results').textContent = ''
}

function measure() {
  if (!loaded) return
  try {
    const readings = []
    height = 310
    for (const [i, panel] of panels.entries()) {
      const doc = panel.querySelector('iframe').contentDocument
      const { marks, overlays } = readCover(doc)
      const target = marks.find((m) => m.id === point)
      const buttons = overlays.find((m) => m.id === '.switch div')
      const [x, y, right, bottom] = buttons.rect
      // In B the buttons can sit below the picture. Use the whole preview for this distance.
      const { gap } = measureHud([0, 0, 320, 844], [target], [buttons]).closest
      const state = gap > 0 ? 'clear' : gap < 0 ? 'hidden' : 'touch'
      outline(panel, 'circle', { cx: target.x, cy: target.y, r: target.radius })
      outline(panel, 'rect', { x, y, width: right - x, height: bottom - y })
      height = Math.max(height, doc.querySelector('.switch').getBoundingClientRect().bottom + 12)
      const display = number.format(gap) + ' px'
      panel.dataset.state = state
      panel.querySelector('.reading span').textContent = words[state]
      panel.querySelector('strong').textContent = display
      const tab = one('button[data-view=' + (i ? 'b' : 'a') + ']')
      tab.querySelector('strong').textContent = display
      tab.dataset.state = state
      tab.setAttribute(
        'aria-label',
        [i ? 'B' : 'A', words[i ? 'revised' : 'prior'], words[state], display].join(' '),
      )
      readings.push([words[i ? 'revised' : 'prior'], words[state], display].join(' '))
    }
    fit()
    one('#results').textContent = [words[point], ...readings].join('. ')
    pair.setAttribute('aria-busy', 'false')
  } catch {
    fail()
  }
}

function queue() {
  cancelAnimationFrame(next)
  next = requestAnimationFrame(measure)
}

function update(save = true) {
  const amount = range.value + '%'
  one('#amount').textContent = amount
  range.setAttribute('aria-valuetext', amount)
  for (const el of all('[data-size]')) el.setAttribute('aria-pressed', el.dataset.size === range.value)
  for (const el of all('[data-point]')) el.setAttribute('aria-pressed', el.dataset.point === point)
  if (loaded) {
    for (const el of all('.shot iframe')) el.contentDocument.documentElement.style.fontSize = amount
    queue()
  }
  clearTimeout(write)
  if (save)
    write = setTimeout(() => {
      history.replaceState(null, '', '#' + [locale, range.value, point].join('/'))
    }, 160)
}

async function preview(panel, i, tag) {
  const { body, fonts } = pages[tag]
  const old = panel.querySelector('iframe')
  const frame = old.cloneNode(false)
  const ready = new Promise((resolve, reject) => {
    frame.onload = resolve
    frame.onerror = reject
  })
  frame.title = words[i ? 'revised' : 'prior']
  // Only trusted build-time markup goes into these script-free previews.
  frame.srcdoc = `<!doctype html><html lang="${tag}" style="font-size:${range.value}%">
    <head><meta charset="utf-8"><style>${fonts}${rules[0]}${i ? rules[1] : ''}
    html,body{overflow:hidden} .headline{visibility:hidden}</style></head>
    <body inert>${body}</body></html>`
  old.replaceWith(frame)
  await ready
  if (!frame.isConnected) return
  const doc = frame.contentDocument
  await doc.querySelector('#studio').decode()
  await doc.fonts.ready
  if (Array.from(doc.fonts).some((f) => f.status === 'error')) throw Error('Font unavailable')
}

async function edition(tag, save = true) {
  const id = ++revision
  locale = tag
  words = pages[tag].words
  loaded = false
  number = new Intl.NumberFormat(tag, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })
  one('#failure').hidden = true
  one('.panels').hidden = false
  pair.setAttribute('aria-busy', 'true')
  document.documentElement.lang = tag
  one('#type').textContent = pages[tag].fonts
  document.title = words.title + ' · Realism Lab'
  document.querySelector('meta[name=description]').content = words.intro
  one('#language').value = tag
  one('#language').setAttribute('aria-label', words.langLabel)
  one('#home').href = tag === 'en' ? '../' : '../index.' + tag + '.html'
  one('#home').setAttribute('aria-label', 'Realism Lab · ' + words.home)
  one('#hud').href = '../hud/#' + tag
  pair.setAttribute('aria-label', words.panels)
  one('#outlines').title = words.alt
  for (const el of all('[data-key]')) el.textContent = words[el.dataset.key]
  update(save)
  const timeout = setTimeout(() => {
    if (id === revision) {
      ++revision
      fail()
    }
  }, 20000)
  try {
    await Promise.all(panels.map((p, i) => preview(p, i, tag)))
    if (id !== revision) return
    loaded = true
    update(save)
  } catch {
    if (id === revision) fail()
  } finally {
    clearTimeout(timeout)
  }
}

function readLink() {
  const [tag, pct, mark] = location.hash.slice(1).split('/')
  point = points.includes(mark) ? mark : 'eye'
  range.value = /^(1\d\d|200)$/.test(pct) ? pct : '200'
  edition(Object.hasOwn(pages, tag) ? tag : 'en', false)
}

one('#language').onchange = (e) => edition(e.target.value)
one('#retry').onclick = () => edition(locale)
one('#outlines').onchange = (e) => pair.classList.toggle('unmarked', !e.target.checked)
range.oninput = () => update()
for (const el of all('[data-size]'))
  el.onclick = () => {
    range.value = el.dataset.size
    update()
  }
for (const el of all('[data-point]'))
  el.onclick = () => {
    point = el.dataset.point
    update()
  }
for (const el of all('button[data-view]')) el.onclick = () => show(el.dataset.view)
window.addEventListener('hashchange', readLink)
mobile.addEventListener('change', () => show(pair.dataset.view))
new ResizeObserver(() => requestAnimationFrame(fit)).observe(panels[0])
show('a')
readLink()
