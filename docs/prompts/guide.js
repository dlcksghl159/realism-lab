// The printed list and all 90 commands are usable before this script runs.
const one = (q) => document.querySelector(q)
const all = (q) => [...document.querySelectorAll(q)]
const query = one('#q'),
  topic = one('#topic'),
  list = one('#list nav'),
  view = one('#view')
const lang = one('#lang'),
  note = one('#note'),
  source = one('#source'),
  field = one('#field')
const urlField = one('#url'),
  copy = one('#copy'),
  link = one('#share')
const glyphs = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
function normalize(text) {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[à-öø-ÿ]/g, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''))
    .replaceAll('ß', 'ss')
    .replaceAll('œ', 'oe')
    .replace(/[ァ-ヶ]/g, (s) => String.fromCodePoint(s.codePointAt(0) - 96))
    .replace(/[\p{P}\s]+/gu, '')
}
const scene = one('#still')
const compact = matchMedia('(max-width: 820px)')
const items = all('.item').map((a, i) => {
  const id = a.getAttribute('href').slice(1)
  const article = document.getElementById(id)
  const text = article.querySelector('.body')
  const title = article.querySelector('h2').textContent
  const catalog = normalize(
    [title, article.dataset.topic, text.textContent.slice('$realism-lab '.length), id].join(' '),
  )
  const initials = catalog.replace(
    /[가-힣]/g,
    (s) => glyphs[Math.floor((s.charCodeAt(0) - 44032) / 588)],
  )
  return {
    a,
    id,
    article,
    text,
    title,
    n: String(i + 1).padStart(2, '0'),
    catalog,
    initials,
    ref: article.querySelector('.related'),
    guide: article.querySelector('.field'),
  }
})
let visible = items,
  active = null,
  opened = false,
  composing = false
const jump = one('#jump')
const prev = one('#prev'),
  next = one('#next')
function directory(on, focus = false) {
  opened = on && compact.matches && visible.length > 0
  jump.setAttribute('aria-expanded', String(opened))
  list.hidden = !visible.length || (compact.matches && !opened)
  if (focus && !list.hidden) {
    const item = visible.includes(active) ? active : visible[0]
    item.a.focus({ preventScroll: true })
    reveal(item.a)
    if (compact.matches) one('#list').scrollIntoView({ block: 'start' })
  }
}
function reveal(el) {
  if (list.hidden || !el) return
  const box = list.getBoundingClientRect(),
    item = el.getBoundingClientRect()
  if (item.top < box.top) list.scrollTop += item.top - box.top - 2
  if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom + 2
}

let feedbackId = 0
const label = copy.querySelector('span'),
  resting = label.textContent
function clear() {
  feedbackId++
  label.textContent = resting
  delete copy.dataset.ok
  delete link.dataset.ok
  urlField.hidden = true
  note.textContent = ''
}
async function send(which) {
  clear()
  const event = feedbackId,
    text = active.text
  const cmd = which === copy
  const value = cmd ? text.textContent : new URL('#' + active.id, location.href).href
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    if (event !== feedbackId) return
    if (cmd) {
      const range = document.createRange()
      range.selectNodeContents(text)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
    } else {
      urlField.value = value
      urlField.hidden = false
      urlField.focus()
      urlField.select()
    }
    note.textContent = copy.dataset.manual
    return
  }
  if (event !== feedbackId) return
  which.dataset.ok = '1'
  if (cmd) label.textContent = copy.dataset.done
  note.textContent = which.dataset.done
  setTimeout(() => {
    if (event === feedbackId) clear()
  }, 2200)
}

// Some browsers reject a burst of History writes. Commit the first click
// and the last selection of a burst. Shared links always use the active item.
let pending,
  committed = -Infinity
function address(item, mode) {
  clearTimeout(pending)
  const hash = '#' + item.id
  if (!mode || hash === location.hash) return
  const apply = () => {
    if (item !== active || view.hidden) return
    committed = performance.now()
    try {
      history[mode + 'State'](null, '', hash)
    } catch (error) {
      // In restricted frames keep the text, translation links and copy button usable.
      if (error.name !== 'SecurityError') throw error
    }
  }
  if (mode === 'replace' || performance.now() - committed < 250) pending = setTimeout(apply, 250)
  else apply()
}

function select(item, mode = 'replace', announce = true) {
  if (!item) return
  clear()
  if (active && active !== item) {
    active.article.hidden = true
    active.a.removeAttribute('aria-current')
  }
  active = item
  item.article.hidden = false
  item.a.setAttribute('aria-current', 'true')
  one('#position').textContent = item.n + ' / ' + items.length
  one('#category').textContent = item.article.dataset.topic
  // Keep the direct link with the text for an unenhanced document.
  one('#action').replaceChildren(item.ref.cloneNode(true))
  if (scene.getAttribute('src') !== item.article.dataset.image) {
    scene.hidden = true
    scene.src = item.article.dataset.image
  }
  for (const a of all('#lang nav a')) a.hash = item.id
  source.hash = 'q-' + item.id
  field.href = item.guide.href
  if (announce) one('#announce').textContent = item.title
  address(item, mode)
  const at = visible.indexOf(item)
  prev.disabled = at <= 0
  next.disabled = at < 0 || at === visible.length - 1
  reveal(item.a)
}
function filter(preferred = active, mode = 'replace', announce = true) {
  const parts = query.value.trim().split(/\s+/).map(normalize).filter(Boolean)
  visible = items.filter((it) => {
    const group = topic.value
    const match =
      (!group || group === it.a.dataset.group) &&
      parts.every((p) => it.catalog.includes(p) || it.initials.includes(p))
    it.a.parentElement.hidden = !match
    return match
  })
  one('#clear').hidden = !query.value
  const empty = !visible.length
  one('#count').textContent = one('#count').dataset.label + ' ' + visible.length
  one('#empty').hidden = !empty
  view.hidden = empty
  jump.disabled = empty
  directory(opened)
  if (empty) {
    clearTimeout(pending)
    source.hash = ''
    field.hash = ''
    clear()
    one('#announce').textContent = ''
    return
  }
  select(visible.includes(preferred) ? preferred : visible[0], mode, announce)
}

function route(announce = true) {
  const id = location.hash.slice(1)
  const item = items.find((it) => it.id === id) || items[0]
  if (!visible.includes(item)) {
    topic.value = ''
    query.value = ''
  }
  directory(false)
  filter(item, null, announce)
}
scene.onload = () => {
  scene.hidden = false
}
scene.onerror = () => {
  scene.hidden = true
}
for (const item of items) {
  item.article.hidden = true
  item.article.id = 'entry-' + item.id
  item.a.onclick = (e) => {
    if (e.altKey || e.shiftKey || e.metaKey || e.ctrlKey || e.button) return
    e.preventDefault()
    directory(false)
    select(item, 'push')
    if (compact.matches) {
      item.article.querySelector('h2').focus({ preventScroll: true })
      view.scrollIntoView({ block: 'start' })
    }
  }
}
compact.addEventListener('change', () => {
  directory(false)
  reveal(active.a)
})
jump.onclick = () => directory(!opened, !opened)
one('.browse').onclick = (e) => {
  e.preventDefault()
  directory(true, true)
}
query.addEventListener('compositionstart', () => {
  composing = true
})
query.addEventListener('compositionend', () => {
  composing = false
  run()
})
function run(event) {
  if (composing || event?.isComposing) return
  filter()
  directory(true)
}
query.oninput = run
query.onkeydown = (e) => {
  if (e.isComposing || composing || !visible.length) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    directory(true)
    visible[0].a.focus()
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    visible[0].a.click()
  }
}
topic.onchange = () => {
  filter()
  directory(true)
}
one('#clear').onclick = () => {
  query.value = ''
  run()
  query.focus()
}
one('#show').onclick = () => {
  topic.value = ''
  one('#clear').click()
}
list.onkeydown = (e) => {
  const i = visible.findIndex((it) => it.a === e.target)
  if (i < 0) return
  const target = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: visible.length - 1 }[e.key]
  if (target === undefined) return
  e.preventDefault()
  visible[Math.max(0, Math.min(visible.length - 1, target))].a.focus()
}
function step(direction, button) {
  const item = visible[visible.indexOf(active) + direction]
  if (!item) return
  directory(false)
  select(item, 'push')
  if (button.disabled) (direction === 1 ? prev : next).focus({ preventScroll: true })
}
prev.onclick = () => step(-1, prev)
next.onclick = () => step(1, next)
copy.onclick = () => send(copy)
link.onclick = () => send(link)
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.key !== 'Escape') return
  if (lang.open) {
    e.preventDefault()
    lang.open = false
    lang.querySelector('summary').focus()
  } else if (opened && e.target !== query) {
    e.preventDefault()
    directory(false)
    jump.focus()
  }
})
document.addEventListener('click', (e) => {
  if (lang.open && !lang.contains(e.target)) lang.open = false
})
lang.onfocusout = (e) => {
  if (e.relatedTarget && !lang.contains(e.relatedTarget)) lang.open = false
}
window.addEventListener('hashchange', () => route())
window.addEventListener('pageshow', (e) => {
  if (e.persisted) route(false)
})
document.body.classList.add('ready')
route(false)
