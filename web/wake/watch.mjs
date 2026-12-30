// Capture the displayed frame before navigation. Reopen its simulation clock in Wake.
import { index, timeAt } from './watch-time.mjs'
import { inkReader } from './ink.mjs'
const readNumber = inkReader(__PRINTED_CLOCK__)
const { locales, shots } = __WAKE_WATCH__
const $ = (key) => document.getElementById(key)
const movie = $('film'),
  select = $('language'),
  start = $('start')
const bar = $('position'),
  viewer = $('viewer')
let presented = false,
  request = null
const clampFrame = (n) => Math.max(0, Math.min(1919, n))
function transport() {
  const playing = !movie.paused && !movie.ended
  $('toggle').setAttribute('aria-label', playing ? words.pause : words.play)
  $('triangle').toggleAttribute('hidden', playing)
  $('pause-icon').toggleAttribute('hidden', !playing)
  $('expand').hidden = !viewer.requestFullscreen && !movie.webkitEnterFullscreen
  $('expand').setAttribute('aria-label', document.fullscreenElement ? words.restore : words.expand)
}
// A decoder may first resample to the element's layout box. Preserve the
// print's native grid for paused reads, then fit it into the visible screen.
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (width && height) {
      movie.style.setProperty('--fit', Math.min(width / 1920, height / 1080))
      movie.classList.add('fitted')
    }
  }).observe(movie.parentElement)
}
const marks = shots.map((v) => v.cut)
const media = '../media/wake/'
const buttons = []
let language = '',
  words,
  active = -1,
  latest = 0,
  broken = false,
  chosen = '',
  pending = 0
const tag = (name, txt) => {
  const el = document.createElement(name)
  el.textContent = txt
  return el
}
for (const [id, copy] of Object.entries(locales)) {
  const item = tag('option', copy.name)
  item.value = id
  item.lang = id
  select.append(item)
}
for (let k = 0; k < shots.length; k++) {
  const button = tag('button', '')
  button.type = 'button'
  const seconds = marks[k]
  const at = tag('time', stamp(seconds))
  at.dateTime = 'PT' + seconds + 'S'
  button.append(tag('b', '0' + (k + 1)), tag('span', ''), at)
  button.addEventListener('click', () => jump(k))
  buttons.push(button)
  $('cuts').append(button)
}
function stamp(seconds) {
  return '0:' + String(seconds).padStart(2, '0')
}
function target(s, t, fixed, title = false) {
  const params = [language]
  if (s.key !== 'water') params.push('test=' + s.key)
  if (!fixed) params.push('take=a')
  if (s.view === '2d' && !title) params.push('view=2d')
  if (title) {
    const a = (t * Math.PI) / 4
    params.push(
      'azimuth=' + (0.205 + 0.042 * Math.sin(a - 0.74)),
      'elevation=' + (0.077 - 0.014 * Math.cos(a)),
      'distance=' + (5.39 - 0.44 * Math.sin(a + 0.71)),
    )
  }
  if (s.rate) params.push('rate=' + s.rate)
  params.push('ink=1', 'speed=0.5', 't=' + t)
  return './#' + params.join('&')
}
function sync(time) {
  if (!words || !Number.isFinite(time)) return
  latest = time
  const n = clampFrame(Math.round(time * 60))
  bar.value = String(n)
  bar.setAttribute('aria-valuetext', time.toFixed(3) + ' s')
  $('elapsed').textContent = stamp(movie.ended ? 32 : Math.floor(time))
  const k = index(time),
    q = shots[k]
  if (active !== k) {
    active = k
    for (const [n, button] of buttons.entries()) button.setAttribute('aria-pressed', String(k === n))
    $('moment').textContent = words[q.key + 'Title']
    $('caption').textContent = words.descriptions[k]
    for (const key of ['a', 'b']) $('choice-' + key).textContent = words[q.key + key.toUpperCase()]
    if (broken) {
      $('still').src = media + q.key + '.webp'
      $('still').alt = words.descriptions[k]
    }
  }
  const t = timeAt(q, time, broken)
  $('at').textContent =
    Number(t.toFixed(3)).toLocaleString(language, {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }) + ' s'
  const full = !broken && (time < 4 || time >= 28)
  $('a').href = target(q, t, false, full)
  $('b').href = target(q, t, true, full)
}
function refreshLink() {
  const playing = movie.paused === false
  if (playing) movie.pause()
  freeze()
}
for (const id of ['a', 'b']) {
  $(id).addEventListener('pointerdown', refreshLink)
  $(id).addEventListener('click', refreshLink)
}
function seek(time, attempt = 0, phase = 0.5) {
  const frame = clampFrame(Math.round(time * 60))
  pending = time
  presented = false
  request = null
  if (broken) {
    sync(time)
    return
  }
  start.hidden = time > 0 || !movie.paused
  sync(frame / 60)
  if (movie.readyState < 1) return
  pending = null
  if (!frame && !movie.currentTime && !movie.seeking) {
    movie.removeAttribute('aria-busy')
    return
  }
  movie.setAttribute('aria-busy', 'true')
  request = { frame, attempt }
  movie.currentTime = (frame + phase) / 60
}
function landed() {
  const token = request
  if (broken || pending !== null || movie.seeking) return
  if (!token) {
    freeze()
    return
  }
  // Let the paused image arrive. A newer drag or source switch owns its own seek.
  function confirmPicture() {
    if (broken || request !== token || movie.seeking) return
    const { frame, attempt } = token
    const clock = Math.floor(movie.currentTime * 60)
    const picture = readNumber(movie, frame)
    if (attempt < 4 && movie.paused) {
      if (picture === null && (frame === 240 || frame === 1679) && attempt === 0) {
        seek(frame / 60, 1, frame === 240 ? 0.79 : 0.21)
        return
      }
      if (Math.abs(clock - frame) > 12 && picture === null) {
        seek(frame / 60, attempt + 1)
        return
      }
      if (picture !== null && picture !== frame) {
        seek(frame / 60, attempt + 1, picture < frame ? 0.63 + attempt * 0.08 : 0.37 - attempt * 0.08)
        return
      }
    }
    request = null
    movie.removeAttribute('aria-busy')
    sync((picture ?? (Math.abs(clock - frame) > 12 ? clampFrame(clock) : frame)) / 60)
  }
  // On some decoders the first animation after seeked still reads an
  // intermediate picture, even when the cursor is already stationary.
  if (movie.requestVideoFrameCallback) requestAnimationFrame(confirmPicture)
  else requestAnimationFrame(() => requestAnimationFrame(confirmPicture))
}
function jump(k) {
  const time = marks[k]
  seek(time)
  history.replaceState(null, '', '#' + language + '/' + shots[k].key)
}
function notes() {
  const page = $('script')
  page.replaceChildren()
  for (const [j, q] of shots.entries()) {
    const item = tag('article', '')
    item.append(tag('h3', stamp(q.cut) + ' · ' + words[q.key]))
    item.append(tag('p', words.descriptions[j]))
    item.append(tag('p', words[q.key + 'Method']))
    const result = tag('p', '')
    for (const [k, value] of q.rms.entries()) {
      const letter = 'AB'[k],
        text = words[q.key + letter]
      const number = value.toLocaleString(language, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      const label = value < 0.01 ? '< ' + (0.01).toLocaleString(language) : number
      if (k) result.append(tag('br', ''))
      result.append(tag('strong', letter + ' · ' + text + '   ' + label + ' mm'))
    }
    item.append(result)
    item.append(tag('p', words[q.key + 'Cost']))
    const open = tag('a', words.open)
    open.href = target(q, q.peak, true)
    item.append(open)
    page.append(item)
  }
}
function unavailable() {
  broken = true
  request = null
  movie.removeAttribute('aria-busy')
  active = -1
  movie.hidden = true
  $('transport').hidden = true
  viewer.classList.add('fallback')
  start.hidden = true
  $('error').hidden = false
  $('still').hidden = false
  sync(pending ?? latest)
}
function edition(key, time) {
  language = Object.hasOwn(locales, key) ? key : 'en'
  words = locales[language]
  active = -1
  document.documentElement.lang = language
  document.title = 'Wake · ' + words.film + ' · Realism Lab'
  select.value = language
  $('lab').href = language === 'en' ? '../' : '../index.' + language + '.html'
  for (const el of document.querySelectorAll('[data-copy]')) el.textContent = words[el.dataset.copy]
  for (const el of document.querySelectorAll('[data-label]'))
    el.setAttribute('aria-label', words[el.dataset.label])
  movie.setAttribute('aria-label', words.film)
  for (const [k, button] of buttons.entries())
    button.querySelector('span').textContent = words[shots[k].key]
  notes()
  transport()
  const file = media + 'wake' + (language === 'ko' ? '.ko' : '') + '.mp4'
  if (file !== chosen) {
    chosen = file
    pending = time
    $('mp4').href = file
    broken = false
    $('error').hidden = true
    $('still').hidden = true
    movie.hidden = false
    movie.controls = false
    movie.tabIndex = -1
    viewer.classList.remove('fallback')
    $('transport').hidden = false
    movie.src = file
  }
  seek(time)
}
function route() {
  const [lang, key] = location.hash.slice(1).split('/')
  const mark = shots.find((q) => q.key === key)
  edition(lang, mark?.cut ?? 0)
}
select.addEventListener('change', () => {
  const t = latest
  movie.pause()
  edition(select.value, t)
  history.replaceState(null, '', '#' + language + (t >= 4 && t < 28 ? '/' + shots[index(t)].key : ''))
})
movie.addEventListener('error', () => {
  if (movie.error) unavailable()
})
movie.addEventListener('loadedmetadata', () => {
  if (pending !== null) seek(pending)
})
function freeze() {
  if (broken || movie.seeking || request || pending !== null) return
  const n = clampFrame(Math.round(latest * 60))
  const guess =
    Math.abs(n - movie.currentTime * 60) < 12 ? n : clampFrame(Math.floor(movie.currentTime * 60))
  sync((readNumber(movie, guess) ?? guess) / 60)
}
movie.addEventListener('play', () => {
  start.hidden = true
  transport()
})
movie.addEventListener('pause', () => {
  transport()
  freeze()
})
movie.addEventListener('ended', () => {
  transport()
  sync(1919 / 60)
})
function timerFallback() {
  if (broken || pending !== null || request || movie.paused || movie.seeking || presented) return
  sync(clampFrame(Math.floor(movie.currentTime * 60 + 0.0001)) / 60)
}
movie.addEventListener('seeked', landed)
movie.addEventListener('timeupdate', timerFallback)
if (movie.requestVideoFrameCallback) {
  function visible(_, frame) {
    // mediaTime identifies the decoded frame sent to the compositor, whereas
    // the playback clock can already be partway through the next frame.
    if (
      !broken &&
      !movie.paused &&
      !request &&
      pending === null &&
      !movie.seeking &&
      Math.abs(movie.currentTime - frame.mediaTime) < 0.12
    ) {
      presented = true
      sync(clampFrame(Math.round(frame.mediaTime * 60)) / 60)
    }
    movie.requestVideoFrameCallback(visible)
  }
  movie.requestVideoFrameCallback(visible)
}
function toggle() {
  if (broken) return
  if (movie.paused) {
    if (movie.ended) seek(0)
    movie.play().catch((e) => {
      if (e.name !== 'AbortError' && movie.error) unavailable()
    })
  } else movie.pause()
}
function step(delta) {
  movie.pause()
  seek(clampFrame(Math.round(latest * 60) + delta) / 60)
}
bar.addEventListener('input', () => {
  movie.pause()
  seek(Number(bar.value) / 60)
})
$('previous').addEventListener('click', () => step(-1))
$('forward').addEventListener('click', () => step(1))
for (const el of [start, movie, $('toggle')]) el.addEventListener('click', toggle)
$('expand').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (viewer.requestFullscreen) await viewer.requestFullscreen()
    else movie.webkitEnterFullscreen()
  } catch {
    if (movie.webkitSupportsFullscreen) movie.webkitEnterFullscreen()
  }
})
document.addEventListener('fullscreenchange', transport)
window.addEventListener('hashchange', route)
route()
