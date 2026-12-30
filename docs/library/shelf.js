import { index, exampleArt, examples as art } from './catalog.js'
import { normalize, readEdition, search, makePrompt, line } from './edition.js'

import { partial, excerpts } from './partial.js'

const $ = (id) => document.getElementById(id)
const tag = document.documentElement.lang
const {
  ui,
  topics,
  languages,
  scopes,
  checks,
  guides,
  examples,
  chips: terms,
} = JSON.parse($('words').textContent)
const featuredSearch = Object.fromEntries(
  Object.entries(terms).map(([key, list]) => [
    key,
    new Map(list.map((v, i) => [normalize(v), terms.en[i]])),
  ]),
)
const localized = new Map()
const notes = () => localized.get(tag)
const translated = (r) => notes()?.get(r.id)
const prompt = (r) => makePrompt(ui, r, translated(r))
const displayName = (r) => translated(r)?.title ?? r.tag
let searchTag = tag,
  writing = false,
  copyID = 0
const here = (key = tag) => new URL(key === 'en' ? './' : key + '.html', location.href)
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/skills/realism-lab/references/'
const perPage = 8
const formatCount = (n) => (tag === 'en' ? n : n.toLocaleString(tag))
const narrow = matchMedia('(max-width: 815px)')
const fields = ['q', 'topic', 'scope', 'lang']
const filters = { topic: topics, scope: scopes, lang: languages }
const items = $('list')
const entry = $('entry')
const build = (tag, className, text) => {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text) el.textContent = text
  return el
}
let rows = [],
  matches = [],
  current = null,
  page = 1,
  displayed = 0
let linkTimer, feedbackTimer
let partialMatches = new Map()
let opened = false
const read = () => Object.fromEntries(fields.map((k) => [k, $(k).value]))
const nameFor = (r) => r.source + ' · ' + r.lang.toUpperCase()

function stateURL(target = tag) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(read())) if (value) query.set(key, value)
  if (opened) query.set('partial', '1')
  if (page > 1) query.set('page', page)
  if (current) query.set('note', current.id)
  if ($('q').value && searchTag !== target) query.set('in', searchTag)
  const url = here(target)
  url.search = query.toString()
  return url
}
function setURL(action) {
  clearTimeout(linkTimer)
  const url = stateURL()
  if (url.href !== location.href) history[action + 'State'](null, '', url.href)
}
function locate(r) {
  const url = here()
  url.searchParams.set('note', r.id)
  url.hash = 'results'
  return url.href
}
function chips() {
  for (const btn of document.querySelectorAll('.suggestions button')) {
    btn.setAttribute(
      'aria-pressed',
      String(btn.textContent.toLowerCase() === $('q').value.trim().toLowerCase()),
    )
  }
}
function option(id, r) {
  const li = build('li')
  const button = build('button', 'note')
  const left = build('span', 'author')
  button.id = 'row-' + r.id
  button.setAttribute('aria-controls', 'entry')
  button.dataset.id = r.id
  const ordinal = build('span', 'num', String(id + 1).padStart(2, '0'))
  ordinal.setAttribute('aria-hidden', 'true')
  left.append(build('strong', '', displayName(r)), build('small', '', nameFor(r)))
  if (opened) {
    const sample = excerpts($('q').value, r, localized.get(searchTag), partialMatches.get(r))
    const detail = build('small', 'fragments', sample)
    detail.lang = searchTag
    left.append(detail)
  }
  const caret = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  caret.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(caret.namespaceURI, 'use')
  use.setAttribute('href', '#chevron')
  caret.append(use)
  button.append(ordinal, left, caret)
  button.onclick = () => {
    const activeBefore = button.getBoundingClientRect().top
    choose(r)
    setURL('push')
    if (narrow.matches) {
      const pos = Math.min(activeBefore, Math.max(8, innerHeight * 0.1))
      window.scrollBy(0, button.getBoundingClientRect().top - Math.max(10, pos))
    } else if (entry.getBoundingClientRect().top < -1) {
      entry.scrollIntoView({ block: 'start' })
    }
  }
  button.onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const target = (
        e.key === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling
      )?.querySelector('button.note')
      target?.focus()
    }
    if (e.key === 'ArrowRight' || e.key === 'Enter') {
      e.preventDefault()
      button.click()
      $('name').focus({ preventScroll: true })
    }
  }
  li.append(button)
  return li
}

function relocate() {
  if (!current) return
  const active = $('row-' + current.id)
  if (!active) return
  if (narrow.matches) active.after(entry)
  else $('desktop').append(entry)
}
function resetFeedback() {
  copyID++
  clearTimeout(feedbackTimer)
  $('feedback').textContent = ''
  $('manual').hidden = true
  for (const [id, label, icon] of [
    ['share', ui.share, 'link'],
    ['paste', ui.paste, 'copy'],
  ]) {
    $(id).querySelector('span').textContent = label
    $(id)
      .querySelector('use')
      .setAttribute('href', '#' + icon)
  }
}
function choose(r) {
  current = r
  $('notice').hidden = true
  $('full').textContent = prompt(r)
  $('preview').open = false
  displayed++
  resetFeedback()
  for (const node of items.querySelectorAll('button.note')) {
    node.setAttribute('aria-pressed', String(node.dataset.id === r.id))
  }
  $('group').textContent = topics[r.topic]
  $('id').textContent = r.id
  $('name').textContent = displayName(r)
  $('idea').textContent = translated(r)?.test ?? r.en
  const reference = repo + r.guide + '.md'
  $('guide').href = tag === 'en' ? reference : '../guide/#' + tag + '/' + r.guide
  $('guide').querySelector('span').textContent = guides[r.guide]
  if (tag !== 'en') $('guide').title = checks[r.guide]
  if ($('original')) {
    $('original').open = false
    $('original').querySelector('strong').textContent = r.tag
    $('original').querySelector('p').textContent = r.en
    $('technical').href = reference
  }
  $('scopeText').textContent = scopes[r.kind] + ' · ' + languages[r.lang]
  const clip = r.kind === 'captions'
  let extra = ''
  if (clip) {
    const seconds = parseInt(new URL(r.href).searchParams.get('t'))
    extra = ' · ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  }
  $('citation').querySelector('span').textContent = r.source + extra
  $('citation').href = r.href
  $('citation').setAttribute('aria-label', line(ui.openSource, { name: r.source + extra }))
  const label = examples[r.related],
    image = art[r.related][1]
  $('example').href = '../' + r.related
  $('example').querySelector('strong').textContent = label
  $('thumb').hidden = false
  $('thumb').src = exampleArt(image)
  relocate()
}
function draw(pick = '', extra = false) {
  $('notice').hidden = true
  matches = search(rows, read(), localized.get(searchTag), featuredSearch[searchTag])
  const next = matches.length ? [] : partial(rows, read(), localized.get(searchTag))
  partialMatches = new Map(next.map(({ row, words }) => [row, words]))
  opened = extra && partialMatches.size > 0
  $('partial').hidden = !partialMatches.size || opened
  $('overlap').hidden = !opened
  if (opened) matches = Array.from(partialMatches.keys())
  const selected = matches.findIndex((r) => r.id === pick)
  const total = Math.ceil(matches.length / perPage)
  if (selected !== -1) page = Math.floor(selected / perPage) + 1
  page = Math.min(Math.max(page, 1), total || 1)
  const at = (page - 1) * perPage
  $('count').textContent = opened
    ? ui.pieces
    : line(matches.length === 1 ? ui.one : ui.many, { n: formatCount(matches.length) })
  $('empty').hidden = matches.length !== 0
  $('layout').hidden = !matches.length
  $('prev').disabled = page === 1
  $('next').disabled = page >= total
  const pages = Array.from(
    { length: total },
    (_, i) => new Option(line(ui.pagination, { i: i + 1, n: total }), i + 1),
  )
  $('page').replaceChildren(...pages)
  $('page').value = page
  $('page').closest('.pages').hidden = total <= 1
  $('desktop').append(entry)
  items.replaceChildren(...matches.slice(at, at + perPage).map((r, i) => option(i + at, r)))
  if (matches.length) choose(matches[selected === -1 ? at : selected])
  else {
    current = null
    displayed++
    resetFeedback()
  }
  chips()
}
function restore() {
  clearTimeout(linkTimer)
  const query = new URLSearchParams(location.search)
  writing = false
  const q = (query.get('q') || '').slice(0, 140)
  $('q').value = q
  const requested = query.get('in')
  searchTag = q && (requested === 'en' || localized.has(requested)) ? requested : tag
  for (const k of Object.keys(filters)) {
    const val = query.get(k)
    $(k).value = Object.hasOwn(filters[k], val) ? val : ''
  }
  page = /^\d{1,6}$/.test(query.get('page')) ? Number(query.get('page')) : 1
  const note = query.get('note')
  draw(note, query.get('partial') === '1')
  if (note && current?.id !== note) {
    $('notice').hidden = false
    $('notice').textContent = ui.missing
  }
}
function navigate(p) {
  page = p
  draw()
  setURL('push')
  $('results').scrollIntoView({ block: 'start' })
  items.querySelector('.note')?.focus({ preventScroll: true })
}
function replace(writeNow = false) {
  page = 1
  draw()
  clearTimeout(linkTimer)
  if (writeNow) setURL('replace')
  else linkTimer = setTimeout(() => setURL('replace'), 180)
}
function reset() {
  for (const key of fields) $(key).value = ''
  searchTag = tag
  $('q').focus({ preventScroll: true })
  replace(true)
  if ($('q').getBoundingClientRect().top < 3) $('q').scrollIntoView({ block: 'center' })
}
async function copy(id) {
  const turn = displayed
  const value = id === 'share' ? locate(current) : prompt(current)
  resetFeedback()
  const task = copyID
  try {
    await navigator.clipboard.writeText(value)
    if (displayed !== turn || copyID !== task) return
    $(id).querySelector('span').textContent = ui.copied
    $(id).querySelector('use').setAttribute('href', '#check')
    $('feedback').textContent = id === 'share' ? ui.linkCopied : ui.promptCopied
    feedbackTimer = setTimeout(resetFeedback, 1900)
  } catch {
    if (displayed !== turn || copyID !== task) return
    const manual = $('manual')
    manual.hidden = false
    manual.value = value
    manual.focus()
    manual.select()
    $('feedback').textContent = ui.manualCopy
  }
}
function bind() {
  $('paste').onclick = () => copy('paste')
  $('share').onclick = () => copy('share')
  $('reset').onclick = reset
  $('all').onclick = reset
  $('partial').onclick = () => {
    if (!partialMatches.size || writing) return
    // Resolve the current search before adding the expanded list to history.
    setURL('replace')
    draw('', true)
    setURL('push')
    $('results').scrollIntoView({ block: 'start' })
    items.querySelector('.note')?.focus({ preventScroll: true })
  }
  $('edition').onchange = () => {
    const next = $('edition').value
    if (next === tag || !Object.hasOwn(terms, next)) return
    const destination = stateURL(next)
    if (location.hash === '#results' || $('results').getBoundingClientRect().top <= 0)
      destination.hash = 'results'
    location.assign(destination.href)
  }
  $('q').addEventListener('compositionstart', () => {
    writing = true
    clearTimeout(linkTimer)
  })
  $('q').addEventListener('compositionend', () => {
    writing = false
    searchTag = tag
    replace()
  })
  $('q').oninput = (e) => {
    if (writing || e.isComposing) return
    searchTag = tag
    replace()
  }
  $('q').onkeydown = (e) => {
    if (e.key === 'Enter' && !writing && !e.isComposing) {
      e.preventDefault()
      $('results').scrollIntoView({ block: 'start' })
      const first =
        items.querySelector('button.note') || (!$('partial').hidden ? $('partial') : $('all'))
      first.focus({ preventScroll: true })
    }
  }
  for (const id of Object.keys(filters)) {
    $(id).onchange = () => replace(true)
  }
  for (const b of document.querySelectorAll('.suggestions button')) {
    b.onclick = () => {
      for (const k of Object.keys(filters)) $(k).value = ''
      searchTag = tag
      $('q').value = b.textContent
      replace(true)
      if (narrow.matches) $('results').scrollIntoView({ block: 'start' })
    }
  }
  $('thumb').onerror = () => {
    $('thumb').hidden = true
  }
  $('prev').onclick = () => navigate(page - 1)
  $('next').onclick = () => navigate(page + 1)
  $('page').onchange = (e) => navigate(Number(e.target.value))
  entry.onkeydown = (e) => {
    if (e.key === 'Escape' && current) {
      $('row-' + current.id).focus()
    }
  }
  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.isComposing &&
      !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
    ) {
      e.preventDefault()
      $('q').focus()
      $('q').select()
    }
  })
  narrow.addEventListener('change', relocate)
  window.addEventListener('popstate', restore)
  window.addEventListener('pageshow', () => {
    $('edition').value = tag
  })
}
async function boot() {
  try {
    const fetchText = async (path) => {
      const res = await fetch(path)
      if (!res.ok) throw Error('Notebook unavailable')
      return res.text()
    }
    const from = new URLSearchParams(location.search).get('in')
    const wanted = new Set([tag])
    if (from && Object.hasOwn(terms, from)) wanted.add(from)
    wanted.delete('en')
    const [source, ...tables] = await Promise.all([
      fetchText('../notebook.json'),
      ...Array.from(wanted, (key) => fetchText('text/' + key + '.tsv')),
    ])
    rows = index(JSON.parse(source))
    Array.from(wanted).forEach((key, i) => localized.set(key, readEdition(tables[i], rows)))
    $('edition').value = tag
    for (const [id, options] of Object.entries(filters)) {
      $(id).replaceChildren(
        $(id).options[0],
        ...Object.entries(options).map(([k, label]) => new Option(label, k)),
      )
    }
    bind()
    if (location.search) restore()
    else {
      draw()
      if ($('q').value) setURL('replace')
    }
    if (current && location.hash === '#results' && new URLSearchParams(location.search).has('note')) {
      await document.fonts.ready
      if (narrow.matches) $('row-' + current.id)?.scrollIntoView({ block: 'start' })
      else $('results').scrollIntoView({ block: 'start' })
    }
  } catch {
    $('partial').hidden = true
    $('overlap').hidden = true
    $('layout').hidden = true
    $('count').textContent = ui.unavailable
    $('empty').hidden = false
    $('empty').querySelector('h3').textContent = ui.error
    $('empty').querySelector('p').textContent = ui.retry
    $('all').textContent = ui.reload
    $('all').onclick = () => location.reload()
  }
}
boot()
