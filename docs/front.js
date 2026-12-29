import { lessons } from './lessons.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const pages = $$('[data-page]')
const order = pages.map((b) => b.dataset.page)
const tabs = $$('[data-topic]')
for (const tab of tabs)
  tab.onclick = () => {
    if (tab.getAttribute('aria-pressed') === 'true') return
    openLesson(pages.find((b) => b.dataset.group === tab.dataset.topic).dataset.page, true, false)
  }
function openLesson(id, link = false, scroll = true) {
  if (!Object.hasOwn(lessons, id)) return
  const [chapter, title, answer, prompt, href, label] = lessons[id]
  const page = pages[order.indexOf(id)]
  for (const b of tabs) b.setAttribute('aria-pressed', String(page.dataset.group === b.dataset.topic))
  for (const b of pages) {
    b.hidden = b.dataset.group !== page.dataset.group
    b.setAttribute('aria-pressed', String(page === b))
  }
  $('#lesson-frame').src =
    (page.dataset.group === 'capture' ? 'reed/stills/' : 'media/') + page.dataset.still + '.webp'
  $('#chapter').textContent = chapter
  $('#place').textContent =
    String(order.indexOf(id) + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0')
  $('#question').textContent = title
  $('#answer').textContent = answer
  $('#prompt').textContent = '$realism-lab ' + prompt
  $('#more span').textContent = label
  $('#more').href = href
  $('#prompt-index').hash = id
  $('[data-copy=prompt] span').textContent = 'Copy prompt'
  if (link) {
    const u = new URL(location.href)
    u.searchParams.set('guide', id)
    u.hash = 'guide'
    history.replaceState(null, '', u)
    if (
      scroll &&
      matchMedia('(max-width: 700px)').matches &&
      $('#recipe').getBoundingClientRect().bottom > innerHeight
    ) {
      $('#recipe').scrollIntoView({ block: 'nearest' })
    }
  }
}
for (const button of $$('[data-page]')) button.onclick = () => openLesson(button.dataset.page, true)
const requested = new URLSearchParams(location.search).get('guide')
openLesson(order.includes(requested) ? requested : 'prototype')
for (const button of $$('[data-look]'))
  button.onclick = async () => {
    const name = button.dataset.look
    for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b === button))
    try {
      await $('#' + name).decode()
      if (button.getAttribute('aria-pressed') !== 'true') return
      $('#showcase').dataset.mode = name
      $('#description').textContent = {
        basic: 'Clay. The pale bird still has separate feather edges and shadows. Reeds are in focus.',
        paint: 'Color. Look for the bright crown and the reflection in the eye. Reeds are still crisp.',
        studio: 'Lens. Focus stays on the near eye. The reeds soften to green.',
      }[name]
    } catch {
      if (button.getAttribute('aria-pressed') !== 'true') return
      const shown = $('#showcase').dataset.mode || 'studio'
      for (const b of $$('[data-look]')) b.setAttribute('aria-pressed', String(b.dataset.look === shown))
      $('#description').textContent = 'The comparison image could not be loaded.'
    }
  }
for (const button of $$('[data-copy]')) {
  let timer
  const caption = button.querySelector('span'),
    label = caption.textContent
  button.onclick = async () => {
    clearTimeout(timer)
    const element = $('#' + button.dataset.copy)
    try {
      await navigator.clipboard.writeText(element.innerText.trim())
      caption.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(element)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      caption.textContent = 'Text selected. Use Copy.'
    }
    timer = setTimeout(() => {
      if (caption.textContent === 'Copied' || caption.textContent === 'Text selected. Use Copy.')
        caption.textContent =
          button.dataset.copy === 'command' &&
          $('[data-install=terminal]').getAttribute('aria-pressed') === 'true'
            ? 'Copy command'
            : label
    }, 2400)
  }
}
const codexCommand = $('#command').textContent.trim().replace(/\s+/g, ' ')
const codexHelp = $('#method').textContent
$('#command').textContent = codexCommand
for (const button of $$('[data-install]'))
  button.onclick = () => {
    const cli = button.dataset.install === 'terminal'
    for (const el of $$('[data-install]')) el.setAttribute('aria-pressed', String(el === button))
    $('#command').textContent = cli
      ? 'npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex'
      : codexCommand
    $('#method').textContent = cli
      ? 'Run from your project root with Node 22.20 or later. Change the agent flag for another client.'
      : codexHelp
    $('[data-copy=command] span').textContent = cli ? 'Copy command' : 'Copy install prompt'
  }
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
