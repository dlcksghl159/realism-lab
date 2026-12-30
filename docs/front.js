const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const lessons = JSON.parse($('#localized').textContent)
const labels = JSON.parse($('#responses').textContent)
const language = document.documentElement.lang
const picker = $('.locale')
const switcher = picker.querySelector('summary')
const choices = $$('.choices a').map((a) => [a, a.href])
const entry = new URL(location.href)
const pages = $$('[data-page]')
const order = pages.map((b) => b.dataset.page)
const tabs = $$('[data-topic]')
let lesson = 'prototype'
let view = 'studio'
let terminal = false

// Carry only the selected examples across languages, never a search or clipboard value.
function updateChoices() {
  for (const [link, target] of choices) {
    const u = new URL(target)
    if (lesson !== 'prototype' || entry.searchParams.has('guide')) u.searchParams.set('guide', lesson)
    if (view !== 'studio') u.searchParams.set('view', view)
    if (terminal) u.searchParams.set('install', 'terminal')
    if (['#games', '#guide', '#experiments', '#install'].includes(location.hash)) u.hash = location.hash
    link.href = u.href
  }
}
picker.addEventListener('toggle', () => {
  if (picker.open) updateChoices()
})
document.addEventListener('keydown', (e) => {
  if (picker.open && e.key === 'Escape') {
    picker.open = false
    switcher.focus()
  }
})
for (const event of ['pointerdown', 'focusin'])
  document.addEventListener(event, (e) => {
    if (picker.open && !picker.contains(e.target)) picker.open = false
  })
addEventListener('hashchange', updateChoices)

const invalidate = {}
for (const button of $$('[data-copy]')) {
  const key = button.dataset.copy
  const caption = button.querySelector('span')
  const element = $('#' + key)
  let timer,
    revision = 0
  invalidate[key] = () => {
    clearTimeout(timer)
    revision++
    caption.textContent = key === 'prompt' ? labels.copy : terminal ? labels.command : labels.install
  }
  button.onclick = async () => {
    invalidate[key]()
    const run = revision
    const text = element.innerText.trim()
    try {
      await navigator.clipboard.writeText(text)
      if (run !== revision) return
      caption.textContent = labels.copied
    } catch {
      if (run !== revision) return
      const range = document.createRange()
      range.selectNodeContents(element)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      caption.textContent = labels.manual
    }
    timer = setTimeout(invalidate[key], 2800)
  }
}
for (const tab of tabs)
  tab.onclick = () => {
    if (tab.getAttribute('aria-pressed') === 'true') return
    openLesson(pages.find((b) => b.dataset.group === tab.dataset.topic).dataset.page, true, false)
  }

let writes = []
let queued
function setLessonLink() {
  const u = new URL(location.href)
  u.searchParams.set('guide', lesson)
  u.hash = 'guide'
  history.replaceState(null, '', u)
  writes.push(performance.now())
  updateChoices()
}
function openLesson(id, link = false, scroll = true) {
  if (!Object.hasOwn(lessons, id)) return
  lesson = id
  const [chapter, title, answer, prompt, href, label] = lessons[id]
  const page = pages[order.indexOf(id)]
  for (const b of tabs) b.setAttribute('aria-pressed', String(page.dataset.group === b.dataset.topic))
  for (const b of pages) {
    b.hidden = b.dataset.group !== page.dataset.group
    b.setAttribute('aria-pressed', String(page === b))
  }
  $('#lesson-frame').src = page.dataset.image
  $('#chapter').textContent = chapter
  $('#place').textContent =
    String(order.indexOf(id) + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0')
  $('#question').textContent = title
  $('#answer').textContent = answer
  $('#prompt').textContent = '$realism-lab ' + prompt
  $('#more span').textContent = label
  $('#more').href = href
  $('#prompt-index').hash = id
  $('#edit-prompt').hash = language + '/q-' + id
  invalidate.prompt()
  if (link) {
    clearTimeout(queued)
    // A topic also selects its first item. Do not charge the same entry twice.
    const current = new URL(location.href)
    if (current.searchParams.get('guide') !== lesson || current.hash !== '#guide') {
      const now = performance.now()
      writes = writes.filter((t) => now - t < 10200)
      // WebKit limits History API writes to 100 per 10 s. Leave room for navigation.
      if (writes.length < 90) setLessonLink()
      else queued = setTimeout(setLessonLink, Math.ceil(10200 - (now - writes[0])))
    }
    if (
      scroll &&
      matchMedia('(max-width: 700px)').matches &&
      $('#recipe').getBoundingClientRect().bottom > innerHeight
    ) {
      $('#recipe').scrollIntoView({ block: 'nearest' })
    }
  }
}
for (const button of pages) button.onclick = () => openLesson(button.dataset.page, true)
const requested = entry.searchParams.get('guide')
openLesson(order.includes(requested) ? requested : 'prototype')

for (const button of $$('[data-look]'))
  button.onclick = async () => {
    const name = button.dataset.look
    for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b === button))
    try {
      await $('#' + name).decode()
      if (button.getAttribute('aria-pressed') !== 'true') return
      view = name
      $('#showcase').dataset.mode = view
      $('#description').textContent = labels[view]
      updateChoices()
    } catch {
      if (button.getAttribute('aria-pressed') !== 'true') return
      for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b.dataset.look === view))
      $('#description').textContent = labels.error
    }
  }
const initialView = entry.searchParams.get('view')
if (['basic', 'paint'].includes(initialView)) $('[data-look="' + initialView + '"]').click()

const codexCommand = $('#command').textContent.trim().replace(/\s+/g, ' ')
const codexHelp = $('#method').textContent
$('#command').textContent = codexCommand
for (const button of $$('[data-install]'))
  button.onclick = () => {
    terminal = button.dataset.install === 'terminal'
    for (const el of $$('[data-install]')) el.setAttribute('aria-pressed', String(el === button))
    $('#command').textContent = terminal
      ? 'npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex'
      : codexCommand
    $('#method').textContent = terminal ? labels.cli : codexHelp
    invalidate.command()
    updateChoices()
  }
if (entry.searchParams.get('install') === 'terminal') $('[data-install="terminal"]').click()
updateChoices()
const modal = $('dialog'),
  video = $('video')
const cc = $('#cc')
const subtitle = $('video track')
function showCaptionSetting() {
  cc.setAttribute('aria-pressed', String(subtitle.track?.mode === 'showing'))
}
if (subtitle.track && video.textTracks && subtitle.readyState !== 3) {
  cc.hidden = false
  cc.onclick = () => {
    subtitle.track.mode = subtitle.track.mode === 'showing' ? 'disabled' : 'showing'
    showCaptionSetting()
  }
  video.textTracks.addEventListener('change', showCaptionSetting)
  subtitle.addEventListener('error', () => {
    cc.hidden = true
    $('#problem').hidden = false
  })
  showCaptionSetting()
}
video.addEventListener('error', () => {
  if (modal.open && video.getAttribute('src')) $('#problem').hidden = false
})
$('.watch').onclick = (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || !modal.showModal) return
  event.preventDefault()
  modal.showModal()
  $('#problem').hidden = !cc.hidden
  video.src = event.currentTarget.href
  video.play().catch(() => {})
}
$('#dismiss').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) modal.close()
}
modal.onclose = () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
}
// A scrollable shelf keeps the game links reachable with touch, keyboard or a pointer.
const rail = $('#rail')
const ends = () => {
  $('#back').setAttribute('aria-disabled', String(rail.scrollLeft < 2))
  $('#forward').setAttribute(
    'aria-disabled',
    String(rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 2),
  )
}
const games = $$('.game')
function browse(step) {
  const pitch = games[1].offsetLeft - games[0].offsetLeft
  const count = Math.max(1, Math.floor(rail.clientWidth / pitch))
  rail.scrollBy({
    left: step * count * pitch,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
$('#back').onclick = () => browse(-1)
$('#forward').onclick = () => browse(1)
rail.addEventListener('scroll', ends, { passive: true })
new ResizeObserver(ends).observe(rail)
ends()
