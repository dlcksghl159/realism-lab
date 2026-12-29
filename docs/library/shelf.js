import {
  index,
  find,
  topics,
  languages,
  scopes,
  guides,
  examples,
  exampleArt,
  prompt,
} from './catalog.js'

const $ = (id) => document.getElementById(id)
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/skills/realism-lab/references/'
const perPage = 8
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
const read = () => Object.fromEntries(fields.map((k) => [k, $(k).value]))
const nameFor = (r) => r.source + ' · ' + r.lang.toUpperCase()

function setURL(action) {
  clearTimeout(linkTimer)
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(read())) if (value) query.set(key, value)
  if (page > 1) query.set('page', page)
  if (current) query.set('note', current.id)
  const url = new URL('./', location.href)
  url.search = query.toString()
  if (url.href !== location.href) history[action + 'State'](null, '', url.href)
}
function locate(r) {
  const url = new URL('./', location.href)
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
  left.append(build('strong', '', r.tag), build('small', '', nameFor(r)))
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
  clearTimeout(feedbackTimer)
  $('feedback').textContent = ''
  $('manual').hidden = true
  for (const [id, label, icon] of [
    ['share', 'Copy link', 'link'],
    ['paste', 'Copy prompt', 'copy'],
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
  $('name').textContent = r.tag
  $('idea').textContent = r.en
  $('guide').href = repo + r.guide + '.md'
  $('guide').querySelector('span').textContent = guides[r.guide] + ' guide'
  $('scopeText').textContent = scopes[r.kind] + ' · ' + languages[r.lang]
  const clip = r.kind === 'captions'
  let extra = ''
  if (clip) {
    const seconds = parseInt(new URL(r.href).searchParams.get('t'))
    extra = ' · ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  }
  $('citation').querySelector('span').textContent = r.source + extra
  $('citation').href = r.href
  $('citation').setAttribute('aria-label', 'Open ' + r.source + extra + ' in a new tab')
  const [label, image] = examples[r.related]
  $('example').href = '../' + r.related
  $('example').querySelector('strong').textContent = label
  $('thumb').hidden = false
  $('thumb').src = exampleArt(image)
  relocate()
}
function draw(pick = '') {
  $('notice').hidden = true
  matches = find(rows, read())
  const selected = matches.findIndex((r) => r.id === pick)
  const total = Math.ceil(matches.length / perPage)
  if (selected !== -1) page = Math.floor(selected / perPage) + 1
  page = Math.min(Math.max(page, 1), total || 1)
  const at = (page - 1) * perPage
  $('count').textContent = matches.length + (matches.length === 1 ? ' note' : ' notes')
  $('empty').hidden = matches.length !== 0
  $('layout').hidden = !matches.length
  $('prev').disabled = page === 1
  $('next').disabled = page >= total
  const pages = Array.from(
    { length: total },
    (_, i) => new Option('Page ' + (i + 1) + ' of ' + total, i + 1),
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
  }
  chips()
}
function restore() {
  clearTimeout(linkTimer)
  const query = new URLSearchParams(location.search)
  const q = (query.get('q') || '').slice(0, 140)
  $('q').value = q
  for (const k of Object.keys(filters)) {
    const val = query.get(k)
    $(k).value = Object.hasOwn(filters[k], val) ? val : ''
  }
  page = /^\d{1,6}$/.test(query.get('page')) ? Number(query.get('page')) : 1
  const note = query.get('note')
  draw(note)
  if (note && current?.id !== note) {
    $('notice').hidden = false
    $('notice').textContent = 'That note is unavailable in this selection. Showing the matching results.'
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
  $('q').focus({ preventScroll: true })
  replace(true)
  if ($('q').getBoundingClientRect().top < 3) $('q').scrollIntoView({ block: 'center' })
}
async function copy(id) {
  const turn = displayed
  const value = id === 'share' ? locate(current) : prompt(current)
  resetFeedback()
  try {
    await navigator.clipboard.writeText(value)
    if (displayed !== turn) return
    $(id).querySelector('span').textContent = 'Copied'
    $(id).querySelector('use').setAttribute('href', '#check')
    $('feedback').textContent = id === 'share' ? 'Link copied' : 'Prompt copied'
    feedbackTimer = setTimeout(resetFeedback, 1900)
  } catch {
    if (displayed !== turn) return
    const manual = $('manual')
    manual.hidden = false
    manual.value = value
    manual.focus()
    manual.select()
    $('feedback').textContent = 'Select and copy the text below.'
  }
}
function bind() {
  $('paste').onclick = () => copy('paste')
  $('share').onclick = () => copy('share')
  $('reset').onclick = reset
  $('all').onclick = reset
  $('q').oninput = () => replace()
  $('q').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      $('results').scrollIntoView({ block: 'start' })
      items.querySelector('button.note')?.focus({ preventScroll: true })
    }
  }
  for (const id of Object.keys(filters)) {
    $(id).onchange = () => replace(true)
  }
  for (const b of document.querySelectorAll('.suggestions button')) {
    b.onclick = () => {
      for (const k of Object.keys(filters)) $(k).value = ''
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
}
async function boot() {
  try {
    const res = await fetch('../notebook.json')
    if (!res.ok) throw Error('No notebook')
    rows = index(await res.json())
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
    $('layout').hidden = true
    $('count').textContent = 'Notes unavailable'
    $('empty').hidden = false
    $('empty').querySelector('h3').textContent = 'The notebook could not load.'
    $('empty').querySelector('p').textContent = 'Reload the page or use the offline index in the skill.'
    $('all').textContent = 'Reload'
    $('all').onclick = () => location.reload()
  }
}
boot()
