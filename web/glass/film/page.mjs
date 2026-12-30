import {
  frames,
  fps,
  chapters,
  starts,
  subtitles,
  slot,
  frameAt,
  stamp,
  seekTime,
  position,
  link,
  parse,
} from './time.mjs'
import { timing } from '../session.mjs'
const editions = __WORDS__
const $ = (k) => document.getElementById(k)
const movie = $('video')
const language = $('language')
let { tag, frame } = parse(location.hash, editions)
let desired = null,
  retry = false,
  lastMedia,
  lastWrite = '',
  broken = false
const player = $('viewer'),
  range = $('seek'),
  rate = $('speed')
let cover = !frame && !/^#[\w-]+\/0$/.test(location.hash),
  pendingPlay = 0
movie.controls = false
const nameButton = (id, name) => {
  const el = $(id)
  if (el.title === name) return
  el.title = name
  el.setAttribute('aria-label', name)
}
const icon = (id, symbol) => {
  const el = $(id)
  if (el.getAttribute('href') !== symbol) el.setAttribute('href', symbol)
}
function refreshKeys() {
  const t = editions[tag],
    run = !movie.paused && !movie.ended
  nameButton('toggle', run ? t.hold : t.start)
  nameButton('cover', t.watch)
  nameButton('sound', movie.muted ? t.unmute : t.mute)
  nameButton('full', document.fullscreenElement ? t.leave : t.full)
  nameButton('prev', t.back)
  nameButton('next', t.next)
  nameButton('seek', t.seek)
  nameButton('speed', t.speed)
  icon('face', run ? '#pause' : '#triangle')
  icon('volume', movie.muted ? '#quiet' : '#loud')
  icon('corners', document.fullscreenElement ? '#narrow' : '#wide')
  $('cover').hidden = !cover || broken
  $('toggle').disabled = broken
  $('sound').disabled = broken
  $('speed').disabled = broken
  $('full').hidden = !document.fullscreenEnabled && !movie.webkitEnterFullscreen
}
async function toggle() {
  if (broken) return
  if (!movie.paused) {
    movie.pause()
    return
  }
  const id = ++pendingPlay
  if (!movie.readyState) watchLoading()
  try {
    if (movie.ended || frame === frames - 1) movie.currentTime = 0
    await movie.play()
  } catch (err) {
    if (id === pendingPlay && err.name !== 'AbortError') {
      if (movie.error) fallback()
      else movie.controls = true
    }
  }
}
movie.addEventListener('volumechange', refreshKeys)
document.addEventListener('fullscreenchange', refreshKeys)
$('toggle').onclick = toggle
$('cover').onclick = () => {
  $('toggle').focus({ preventScroll: true })
  toggle()
}
$('sound').onclick = () => {
  movie.muted = !movie.muted
  refreshKeys()
}
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled) await player.requestFullscreen()
    else if (movie.webkitEnterFullscreen) movie.webkitEnterFullscreen()
  } catch {
    player.scrollIntoView({ block: 'start' })
  }
}
movie.addEventListener('click', () => {
  if (!movie.controls) toggle()
})
range.oninput = () => seek(range.valueAsNumber)
rate.onchange = () => {
  movie.playbackRate = +rate.value
  $('rate').textContent = rate.selectedOptions[0].textContent
}
window.addEventListener('keydown', (e) => {
  if (
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.isComposing ||
    e.target !== document.body
  )
    return
  if (e.key === ' ' || e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (!e.repeat) toggle()
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    seek(frame + (e.key === 'ArrowLeft' ? -1 : 1))
  }
})
const list = (root, labels, times) => {
  const el = $(root)
  const content = labels.map((words, i) => {
    const b = document.createElement('button')
    const clock = document.createElement('time')
    const line = document.createElement('span')
    const at = times[i]
    clock.textContent = stamp(at).slice(0, 7)
    clock.dateTime = 'PT' + at / fps + 'S'
    line.textContent = words
    b.append(clock, line)
    b.onclick = () => {
      seek(at)
      if (movie.getBoundingClientRect().bottom < 64) movie.scrollIntoView({ block: 'start' })
    }
    return b
  })
  el.replaceChildren(...content)
}
function active(root, current) {
  Array.from($(root).children).forEach((el, i) => {
    if (i === current) el.setAttribute('aria-current', 'time')
    else el.removeAttribute('aria-current')
  })
}
function update(n = frame, force = false) {
  const busy = !movie.paused && !movie.ended
  const which = slot(subtitles, n)
  const changed = force || slot(subtitles, frame) !== which
  frame = n
  if (changed) {
    active('chapters', slot(starts, n))
    active('words', which)
    $('now').textContent = editions[tag].cues[which]
  }
  if (cover && force) $('now').textContent = editions[tag].watch + ' · 26 s'
  $('time').value = stamp(n)
  range.value = n
  range.style.setProperty('--progress', (n / (frames - 1)) * 100 + '%')
  range.setAttribute('aria-valuetext', stamp(n))
  refreshKeys()
  $('prev').disabled = n === 0
  $('next').disabled = n === frames - 1
  if (!busy) {
    const [a, b] = position(n)
    if (b) {
      $('first').href = link(a, tag)
      $('second').href = link(b, tag)
    } else $('match').href = link(a, tag)
    $('pair').hidden = !b
    $('match').hidden = !!b || cover
    if (desired === null) save()
  } else {
    $('pair').hidden = true
    $('match').hidden = true
  }
  $('stop').hidden = !busy
}
function save() {
  const hash = '#' + tag + (cover ? '' : '/' + frame)
  if (hash !== location.hash && hash !== lastWrite) {
    try {
      history.replaceState(null, '', hash)
    } catch {
      return
    }
  }
  lastWrite = hash
}
function translate() {
  const t = editions[tag]
  document.documentElement.lang = tag
  document.title = t.title + ' · Glasshouse'
  for (const el of document.querySelectorAll('[data-w]')) el.textContent = t[el.dataset.w]
  $('short').textContent = t.short
  language.value = tag
  language.setAttribute('aria-label', t.language)
  $('play').href = $('gameName').href = './#' + tag
  movie.setAttribute('aria-label', t.title)
  $('vtt').href = 'text/' + tag + '.vtt'
  $('chapters').setAttribute('aria-label', t.chapters)
  list(
    'chapters',
    chapters.map((name) => t[name]),
    starts,
  )
  list('words', t.cues, subtitles)
  for (const [id, count, match] of [
    ['a', 37, 'first'],
    ['b', 38, 'second'],
  ]) {
    const a = $(id),
      s = timing(count)
    a.href = link(s, tag)
    const gap = count === 37 ? -0.418 : 0.917
    const sign = gap < 0 ? '−' : '+'
    const short = t.tick.replace('{n}', String(count))
    a.querySelector('span').textContent = short + ' ↗'
    a.querySelector('strong').textContent =
      sign +
      Math.abs(gap).toLocaleString(tag, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) +
      ' mm'
    $(match).querySelector('span').textContent = short
  }
  // If the viewer has captions enabled, follow the chosen edition.
  const tracks = Array.from(movie.textTracks)
  if (tracks.some((t) => t.mode === 'showing')) {
    for (const track of tracks) track.mode = track.language === tag ? 'showing' : 'disabled'
  }
  update(frame, true)
}
function seek(n) {
  pendingPlay++
  movie.pause()
  const initial = cover
  cover = false
  lastMedia = undefined
  retry = true
  desired = Math.max(0, Math.min(frames - 1, n))
  update(desired, initial)
  if (!broken) {
    if (movie.readyState >= 1) movie.currentTime = seekTime(desired)
    else {
      movie.preload = 'auto'
      watchLoading()
    }
  } else {
    desired = null
    save()
  }
}
function settle() {
  if (movie.seeking || broken) return
  const byClock = frameAt(movie.currentTime)
  const close = Math.abs(desired - byClock) <= 1
  // A seek issued when metadata arrives can complete at zero in WebKit.
  // Try the requested frame once more, then follow the actual clock.
  if (desired !== null && !close && retry && movie.paused) {
    retry = false
    lastMedia = undefined
    movie.currentTime = seekTime(desired)
    return
  }
  const presented =
    Number.isInteger(lastMedia) && Math.abs(lastMedia - byClock) <= 1 ? lastMedia : byClock
  const n = desired !== null && close ? desired : presented
  desired = null
  update(n)
}
movie.addEventListener('play', () => {
  if (cover) {
    cover = false
    update(0, true)
  }
  desired = null
  lastMedia = undefined
  update(frameAt(movie.currentTime))
})
movie.addEventListener('pause', () => {
  if (broken) return
  update()
  if (!movie.seeking && desired === null) settle()
})
movie.addEventListener('seeked', settle)
movie.addEventListener('timeupdate', () => {
  if (!movie.paused && !movie.seeking && !movie.requestVideoFrameCallback)
    update(frameAt(movie.currentTime))
})
movie.addEventListener('ended', () => {
  desired = null
  update(frames - 1)
})
if (movie.requestVideoFrameCallback) {
  const shown = (_, metadata) => {
    const n = frameAt(metadata.mediaTime, true)
    if (!movie.seeking) {
      lastMedia = n
      if (!movie.paused) update(n)
    }
    movie.requestVideoFrameCallback(shown)
  }
  movie.requestVideoFrameCallback(shown)
}
let deadline
function watchLoading() {
  if (deadline || broken) return
  // Some backends offer a source but never report metadata or a failure.
  deadline = setTimeout(() => {
    deadline = undefined
    if (!movie.readyState) fallback()
  }, 12000)
}
function fallback() {
  if (broken) return
  broken = true
  pendingPlay++
  movie.pause()
  cover = false
  $('unavailable').hidden = false
  $('list').open = true
  desired = null
  update(frame, true)
}
for (const [code, t] of Object.entries(editions)) {
  const option = new Option(t.name, code)
  option.lang = code
  language.add(option)
}
language.onchange = () => {
  movie.pause()
  tag = language.value
  translate()
  save()
}
$('prev').onclick = () => seek(frame - 1)
$('next').onclick = () => seek(frame + 1)
$('stop').onclick = () => {
  movie.pause()
  if (!movie.seeking) settle()
  else update()
  ;($('match').hidden ? $('first') : $('match')).focus({ preventScroll: true })
}
window.addEventListener('hashchange', () => {
  const next = parse(location.hash, editions)
  lastWrite = ''
  movie.pause()
  tag = next.tag
  frame = next.frame
  translate()
  seek(frame)
})
window.addEventListener('pagehide', () => {
  movie.pause()
  save()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) movie.pause()
})
movie.addEventListener('error', fallback)
// Failure of all <source> elements can leave the video without its own error event.
function checkSources() {
  if (movie.error || movie.networkState === movie.NETWORK_NO_SOURCE) fallback()
}
for (const s of movie.querySelectorAll('source'))
  s.addEventListener('error', () => {
    watchLoading()
    setTimeout(checkSources, 0)
  })
window.addEventListener('load', checkSources)
movie.addEventListener('loadedmetadata', () => {
  clearTimeout(deadline)
  deadline = undefined
  if (broken) {
    broken = false
    $('unavailable').hidden = true
    desired = frame
  }
  if (desired !== null) seek(desired)
})
translate()
if (!cover) seek(frame)
if (movie.error) fallback()
if (!movie.readyState && movie.currentSrc.endsWith('.webm')) watchLoading()
document.body.dataset.ready = '1'
