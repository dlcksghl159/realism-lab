// All state is local to this tab. The fragment names only a language and a take.
const words = __WORDS__
const letters = 'ABCDE'.split('')
const $ = (id) => document.getElementById(id)
const el = (type, klass) => {
  const item = document.createElement(type)
  if (klass) item.className = klass
  return item
}
const range = $('seek'),
  film = $('movie'),
  stage = $('viewer')
const base = '../media/quiet/'
const fixed = 4.25,
  length = 7
function parse() {
  const [code, take] = location.hash.slice(1).split(/[./]/)
  return [Object.hasOwn(words, code) ? code : 'en', letters.includes(take) ? take : null]
}
let [lang, pick] = parse()
const random = () => letters[Math.floor(Math.random() * letters.length)]
let first = pick || random(),
  take = first,
  lens = 'bench'
let revealed = false,
  stopped = false,
  intro = true,
  broken = false
let pending = null,
  owner = 0,
  raf = 0,
  file = ''
const media = () => (lens === 'bench' ? 'bench' : 'side')
const still = (k) => base + k + (media() === 'bench' ? '.webp' : '.png')
const label = (node, s) => {
  if (node.title !== s) {
    node.title = s
    node.setAttribute('aria-label', s)
  }
}
const icon = (id, s) => {
  if ($(id).getAttribute('href') !== '#' + s) $(id).setAttribute('href', '#' + s)
}
const mark = (node, on) => node.setAttribute('aria-pressed', String(on))
const hadTime = () => (Number.isFinite(film.currentTime) ? film.currentTime : 0)
function time() {
  const value = stopped ? fixed : (pending ?? hadTime())
  return Math.min(length, Math.max(0, value))
}
const stamp = (s) => '0:0' + Math.floor(s)
function meter() {
  const t = time(),
    v = Math.round(t * 1000)
  if (range.valueAsNumber !== v) range.value = String(v)
  range.style.setProperty('--t', v / 70 + '%')
  range.setAttribute('aria-valuetext', stamp(t) + ' / 0:07')
  $('elapsed').value = stamp(t)
}
function live() {
  meter()
  if (!film.paused && !film.ended) raf = requestAnimationFrame(live)
  else controls()
}
function controls() {
  const t = words[lang],
    go = !film.paused && !film.ended && !stopped
  const done = film.ended || time() >= 6.999
  const full = !!document.fullscreenElement
  label($('play'), go ? t.pause : done ? t.again : t.play)
  label($('max'), full ? t.leave : t.full)
  icon('face', go ? 'halt' : done ? 'again' : 'go')
  icon('corner', full ? 'close' : 'wide')
  $('max').hidden = !document.fullscreenEnabled && !film.webkitEnterFullscreen
  $('curtain').hidden = !intro || revealed || broken
  $('play').disabled = range.disabled = broken
  $('error').hidden = !broken || stopped
  stage.dataset.pose = String(stopped)
  $('exact').hidden = !stopped
  mark($('freeze'), stopped)
  meter()
}
function seek(t) {
  if (film.readyState < 1 || !Number.isFinite(film.duration)) {
    pending = t
  } else {
    pending = null
    film.currentTime = t
  }
  meter()
}
function sync() {
  const t = words[lang]
  stage.dataset.lens = lens
  $('exact').alt = t[take]
  if (stopped) $('exact').src = still(take)
  $('active').textContent = t.letter + ' ' + take
  $('action').textContent = t[take]
  $('desc').open = false
  if (revealed) {
    const show = $('sequence')
    show.className = lens === 'side' ? 'tiny' : lens === 'zoom' ? 'zoom' : ''
    for (const k of letters) {
      const key = $('key' + k),
        thumb = $('stamp' + k)
      label(key, t.letter + ' ' + k + (first === k ? ' · ' + t.firstTake : ''))
      mark(key, k === take)
      const text = t.letter + ' ' + k
      mark(thumb, k === take && stopped)
      thumb.querySelector('span').textContent = text
      let src = still(k)
      const img = thumb.firstElementChild
      if (img.getAttribute('src') !== src) img.src = src
      label(thumb, text + ' · ' + t.frame)
    }
    for (let b of $('lenses').children) mark(b, b.dataset.lens === lens)
    $('reminder').textContent = t.reminder + ' · ' + first
    $('note').textContent = $('response').value.trim() || t.noNote
    $('same').href = '#' + lang + '.' + take
    $('tiny').hidden = lens === 'bench'
  }
  controls()
}
function source(at = 0) {
  const next = base + 'quiet-' + take + '-' + media() + '.mp4'
  $('file').href = $('rescue').href = next
  film.setAttribute('aria-label', 'Thimble · ' + words[lang].silent + (revealed ? ' · ' + take : ''))
  film.poster = media() === 'bench' ? base + 'open.webp' : ''
  if (next !== file || broken) {
    ++owner
    film.pause()
    broken = false
    file = next
    film.controls = false
    film.src = next
    pending = at
    film.load()
  } else if (!stopped && Math.abs(at - hadTime()) > 0.002) seek(at)
  sync()
}
function locale() {
  const t = words[lang]
  document.documentElement.lang = lang
  document.title = 'Thimble · ' + t.silent + ' · Realism Lab'
  for (let node of document.querySelectorAll('[data-s]')) node.textContent = t[node.dataset.s]
  $('home').href = lang === 'en' ? '../' : '../index.' + lang + '.html'
  $('language').value = lang
  $('response').placeholder = t.placeholder
  $('reason').placeholder = t.optional
  $('takes').setAttribute('aria-label', t.letter)
  $('lenses').setAttribute('aria-label', t.block)
  label($('language'), t.language)
  label(range, t.seek)
  film.setAttribute('aria-label', 'Thimble · ' + t.silent + (revealed ? ' · ' + take : ''))
  sync()
}
function curtain() {
  intro = false
  $('curtain').hidden = true
}
function failure() {
  if (!film.error) return
  broken = true
  film.controls = false
  controls()
}
function pause() {
  ++owner
  film.pause()
  cancelAnimationFrame(raf)
  controls()
}
async function toggle() {
  if (broken) return
  if (!film.paused && !film.ended) {
    pause()
    return
  }
  let step = ++owner
  if (stopped) {
    stopped = false
    seek(fixed)
  } else if (film.ended || time() >= 6.999) seek(0)
  curtain()
  controls()
  try {
    await film.play()
  } catch (e) {
    if (step !== owner || e.name === 'AbortError') return
    if (film.error) failure()
    else film.controls = true
  }
}
function action(k, view, hold) {
  const where = hold || stopped ? fixed : time() >= 6.999 || broken ? 0 : time()
  pause()
  take = k
  lens = view
  stopped = hold
  source(where)
}
function focusFilm() {
  if (stage.getBoundingClientRect().top < 0 || stage.getBoundingClientRect().bottom > innerHeight)
    stage.scrollIntoView({ block: 'center', behavior: 'instant' })
  ;(broken ? $('freeze') : $('play')).focus({ preventScroll: true })
}
function watch() {
  pause()
  curtain()
  revealed = true
  $('first').hidden = true
  $('after').hidden = false
  $('proof').hidden = false
  if (!casts()) {
    for (const k of letters) {
      const key = el('button')
      key.type = 'button'
      key.id = 'key' + k
      key.textContent = k
      key.addEventListener('click', () => action(k, lens, stopped))
      $('takes').append(key)
      const thumb = el('button'),
        img = el('img')
      img.alt = ''
      thumb.type = 'button'
      thumb.id = 'stamp' + k
      thumb.append(img, el('span'))
      thumb.addEventListener('click', () => {
        action(k, lens, true)
        focusFilm()
      })
      $('sequence').append(thumb)
    }
  }
  source(time() >= 6.999 ? 0 : time())
  $('active').focus({ preventScroll: true })
  if ($('paper').getBoundingClientRect().top >= innerHeight)
    $('paper').scrollIntoView({ block: 'start' })
}
function casts() {
  return $('takes').childElementCount > 0
}
function restart(id) {
  pause()
  take = first = id || random()
  $('response').value = ''
  $('reason').value = ''
  $('note').replaceChildren()
  for (let node of document.querySelectorAll('details')) node.open = false
  $('first').hidden = false
  $('after').hidden = true
  $('proof').hidden = true
  intro = true
  revealed = stopped = false
  lens = 'bench'
  source()
  document.querySelector('header').scrollIntoView({ block: 'start' })
  if (!broken) $('curtain').focus({ preventScroll: true })
}
film.addEventListener('loadedmetadata', () => {
  if (pending != null) seek(pending)
  controls()
})
film.addEventListener('error', failure)
film.addEventListener('play', () => {
  curtain()
  cancelAnimationFrame(raf)
  live()
  controls()
})
for (const event of ['pause', 'ended', 'emptied', 'seeked', 'durationchange']) {
  film.addEventListener(event, () => {
    if (film.paused) cancelAnimationFrame(raf)
    controls()
  })
}
film.addEventListener('timeupdate', meter)
$('language').addEventListener('change', (e) => {
  lang = e.target.value
  history.replaceState(null, '', '#' + lang + (pick ? '.' + pick : ''))
  locale()
})
window.addEventListener('hashchange', () => {
  let [code, id] = parse()
  lang = code
  if (id && revealed && id !== take) action(id, lens, stopped)
  else if (id && !revealed && id !== first) {
    if (!$('response').value) restart(id)
    else {
      id = first
      history.replaceState(null, '', '#' + lang + '.' + first)
    }
  }
  pick = id
  locale()
})
$('curtain').addEventListener('click', () => {
  toggle()
  $('play').focus({ preventScroll: true })
})
$('play').addEventListener('click', toggle)
$('stage').addEventListener('click', (e) => {
  if ((e.target === film && !film.controls) || e.target === $('exact')) toggle()
})
$('commit').addEventListener('click', watch)
for (let b of $('lenses').children)
  b.addEventListener('click', () => action(take, b.dataset.lens, stopped))
$('freeze').addEventListener('click', () => action(take, lens, !stopped))
$('back').addEventListener('click', () => {
  action(first, 'bench', false)
  seek(0)
  focusFilm()
})
$('clear').addEventListener('click', () => {
  pick = null
  history.replaceState(null, '', '#' + lang)
  restart(null)
})
range.addEventListener('input', () => {
  const t = range.valueAsNumber * 0.001
  curtain()
  stopped = false
  seek(t)
  controls()
})
$('max').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled) await stage.requestFullscreen()
    else if (film.webkitEnterFullscreen && !stopped) film.webkitEnterFullscreen()
  } catch {
    if (!film.error) film.controls = true
  }
})
document.addEventListener('fullscreenchange', controls)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('pagehide', pause)
film.controls = false
$('transport').hidden = false
locale()
source()
document.body.dataset.ready = 'true'
