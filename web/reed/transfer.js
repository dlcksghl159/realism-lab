/*! Realism Lab | MIT */
const $ = (id) => document.getElementById(id)
const all = (sel) => [...document.querySelectorAll(sel)]
const menu = $('languages')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) menu.open = false
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
menu.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false
})

const slider = $('scrub'),
  toggle = $('run'),
  box = $('tools'),
  status = $('message'),
  address = $('address')
const views = all('[data-view]')
const tabs = all('#tabs a')
const films = all('section[data-count]').map((node, index) => {
  const media = node.querySelector('canvas') ? document.createElement('video') : null
  if (media) {
    // Keep the MP4 off the wire until play. Some backends fetch a video
    // even with preload="none" or latch the layout size at source assignment.
    media.width = 1920
    media.height = 768
    media.muted = media.playsInline = true
    media.preload = 'none'
    media.setAttribute('aria-hidden', 'true')
    node.querySelector('.plain').append(media)
  }
  const targets = [...node.querySelectorAll('canvas')].map((c) =>
    c.getContext('2d', { alpha: false }),
  )
  return {
    node,
    tab: tabs[index],
    id: node.id,
    media,
    targets,
    count: +node.dataset.count,
    mark: +node.dataset.mark,
    frame: +node.dataset.mark,
    playing: false,
    failed: false,
    ticket: 0,
  }
})
const fps = 24
const clamp = (f, n) => Math.max(1, Math.min(f, n))
let cut,
  layout = 'both',
  timer,
  serial = 0
const frameText = (n) => String(n).padStart(3, '0')
function controls() {
  const active = cut.playing
  const name = active ? toggle.dataset.pause : toggle.dataset.run
  toggle.title = name
  toggle.setAttribute('aria-label', name)
  toggle.querySelector('use').setAttribute('href', active ? '#i-pause' : '#i-run')
  box.querySelector('.transport').hidden = !cut.media
  toggle.disabled = cut.failed
  $('notice').hidden = !cut.failed
}
function counter() {
  const n = cut.frame
  slider.value = String(n)
  slider.style.setProperty('--at', (100 * (n - 1)) / Math.max(1, cut.count - 1) + '%')
  $('count').firstElementChild.textContent = frameText(n)
  $('prev').disabled = n === 1
  $('next').disabled = n === cut.count
}
function clear() {
  serial++
  clearTimeout(timer)
  address.hidden = true
  status.textContent = ''
}
function locationForFrame() {
  return '#' + cut.id + (cut.media ? '/' + cut.frame : '') + (layout === 'both' ? '' : '/' + layout)
}
function updateUrl() {
  const hash = locationForFrame()
  if (location.hash !== hash) {
    try {
      history.replaceState(history.state, '', hash)
    } catch {}
  }
  for (const a of all('#languages a')) a.hash = hash
}
function view(which) {
  layout = which
  $('compare').dataset.layout = which
  views.forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.view === layout))
  })
}
// Every paused exposure has a matching Godot still. Do not rely on a video
// backend returning the requested picture from a paused seek. The lamp goes
// out and back, so the 120 samples cover just 61 different light positions.
function point(clip) {
  const i = clip.frame - 1
  return clip.id === 'light' ? 60 - Math.abs(((i + 30) % 120) - 60) : i
}
function sheetFor(clip) {
  return 'frames/' + clip.id + '-' + Math.floor(point(clip) / 4) + '.webp'
}
function done(clip) {
  clip.node.setAttribute('aria-busy', 'false')
  clip.node.dataset.still = String(clip.frame)
}
function paint(clip, source, row = 0) {
  for (const [i, ctx] of clip.targets.entries()) {
    ctx.drawImage(source, 960 * i, 768 * row, 960, 768, 0, 0, 960, 768)
  }
  clip.node.classList.add('painted')
}
let loading = false,
  cached = null
async function still() {
  const clip = cut
  delete clip.node.dataset.still
  if (clip.playing) return
  if (clip.frame === clip.mark || !clip.media) {
    clip.node.classList.remove('painted')
    done(clip)
    return
  }
  clip.node.setAttribute('aria-busy', 'true')
  const src = sheetFor(clip)
  if (cached?.name === src) {
    paint(clip, cached.image, point(clip) % 4)
    done(clip)
    return
  }
  // Bound peak work on a fast scrub. Finish the current sheet, then ask
  // only for the most recent position. Nothing asynchronous paints directly.
  if (loading) return
  loading = true
  const sheet = new Image()
  sheet.src = src
  try {
    await sheet.decode()
    if (
      sheet.naturalWidth !== 1920 ||
      sheet.naturalHeight !== (src === 'frames/light-15.webp' ? 768 : 3072)
    )
      throw Error('dimensions')
    cached = { name: src, image: sheet }
  } catch {
    if (cut === clip && !clip.playing && src === sheetFor(clip)) {
      clip.frame = clip.mark
      status.textContent = box.dataset.error
      counter()
      updateUrl()
    }
  } finally {
    loading = false
    still()
  }
}

function cancel(clip) {
  if (!clip.ticket) return
  if (clip.media.cancelVideoFrameCallback) clip.media.cancelVideoFrameCallback(clip.ticket)
  else cancelAnimationFrame(clip.ticket)
  clip.ticket = 0
}
function follow(clip) {
  const v = clip.media
  const frame = (_, data) => {
    clip.ticket = 0
    if (cut !== clip || !clip.playing) return
    if (!v.seeking && v.readyState >= 2 && !clip.pending) {
      // Some backends report a monotonically increasing mediaTime on repeat.
      const precise = data && Math.abs(data.mediaTime - v.currentTime) < 2 / fps
      const f = precise
        ? Math.floor(data.mediaTime * fps + 0.0001)
        : Math.floor(v.currentTime * fps)
      clip.frame = clamp(1 + f, clip.count)
      paint(clip, v)
      counter()
    }
    follow(clip)
  }
  clip.ticket = v.requestVideoFrameCallback?.(frame) ?? requestAnimationFrame(frame)
}
function stop(clip) {
  if (!clip?.media) return
  clip.playing = false
  cancel(clip)
  clip.media.pause()
  if (clip === cut) controls()
}
function fail(clip) {
  stop(clip)
  clip.failed = true
  if (clip === cut) {
    controls()
    still()
    updateUrl()
  }
}
// The readout starts at one. Start playback inside the chosen exposure.
function start(clip) {
  if (!clip.playing || clip !== cut) return
  clip.pending = false
  clip.media.currentTime = (clip.frame - 0.5) / fps
}
function setFrame(frame) {
  stop(cut)
  clear()
  cut.frame = clamp(frame, cut.count)
  counter()
  still()
  updateUrl()
}
async function play() {
  const clip = cut
  if (!clip.media || clip.failed) return
  if (clip.playing) {
    setFrame(clip.frame)
    return
  }
  clear()
  if (clip.frame === clip.count) clip.frame = 1
  clip.playing = true
  controls()
  counter()
  clip.node.setAttribute('aria-busy', 'false')
  delete clip.node.dataset.still
  if (!clip.media.src) clip.media.src = clip.node.querySelector('.save').href
  clip.pending = !clip.media.readyState
  if (!clip.pending) start(clip)
  follow(clip)
  try {
    await clip.media.play()
  } catch (e) {
    if (e.name !== 'AbortError' && clip.playing) fail(clip)
  }
}
function choose(clip, frame, which) {
  stop(cut)
  clear()
  cut = clip
  for (const c of films) {
    const on = c === clip
    c.node.hidden = !on
    c.tab.setAttribute('aria-selected', String(on))
    c.tab.tabIndex = on ? 0 : -1
  }
  clip.node.querySelector('.slot').append(box)
  box.hidden = false
  slider.max = String(clip.count)
  $('count').lastElementChild.textContent = String(clip.count)
  controls()
  view(which)
  clip.frame = clamp(frame, clip.count)
  counter()
  still()
  updateUrl()
}
function route() {
  const m = /^#(clock|light|tuck)(?:\/(\d{1,5}))?(?:\/(a|b))?$/.exec(location.hash)
  const clip = films.find((c) => c.id === m?.[1]) || films[0]
  choose(clip, m?.[2] ? Number(m[2]) : clip.mark, m?.[3] || 'both')
}
function setup(clip, i) {
  const { node, tab, media } = clip
  tab.setAttribute('role', 'tab')
  node.setAttribute('role', 'tabpanel')
  node.tabIndex = 0
  tab.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    e.preventDefault()
    if (cut !== clip) choose(clip, clip.frame, layout)
  })
  tab.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const jumps = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: films.length - 1, ' ': i }
    if (!Object.hasOwn(jumps, e.key)) return
    e.preventDefault()
    const next = films[(jumps[e.key] + films.length) % films.length]
    next.tab.focus()
    next.tab.click()
  })
  const alt = node.querySelector('.description')
  alt.className = 'hide'
  alt.hidden = false
  if (!media) return
  media.controls = false
  media.addEventListener('loadedmetadata', () => {
    if (
      Math.abs(media.duration - clip.count / fps) > 0.003 ||
      media.videoWidth !== 1920 ||
      media.videoHeight !== 768
    )
      fail(clip)
    else start(clip)
  })
  media.addEventListener('error', () => fail(clip))
  media.addEventListener('pause', () => {
    if (clip.playing && media.paused && !media.ended && clip === cut) setFrame(clip.frame)
  })
  media.addEventListener('ended', () => {
    if (clip === cut && clip.playing) {
      stop(clip)
      clip.frame = 1
      play()
    }
  })
  if (media.error || !media.canPlayType('video/mp4')) fail(clip)
}
async function copy() {
  if (cut.playing) setFrame(cut.frame)
  clear()
  updateUrl()
  const id = serial,
    url = new URL(location.href)
  url.hash = locationForFrame()
  try {
    await navigator.clipboard.writeText(url.href)
    if (id !== serial) return
    status.textContent = $('copy').dataset.shared
    timer = setTimeout(clear, 2400)
  } catch {
    if (id !== serial) return
    const input = address.querySelector('input')
    address.hidden = false
    input.value = url.href
    input.focus()
    input.select()
  }
}
function boot() {
  $('tabs').setAttribute('role', 'tablist')
  films.forEach(setup)
  $('key').addEventListener('click', () => setFrame(cut.mark))
  toggle.addEventListener('click', play)
  $('prev').addEventListener('click', () => setFrame(cut.frame - 1))
  $('next').addEventListener('click', () => setFrame(cut.frame + 1))
  slider.addEventListener('input', () => setFrame(+slider.value))
  views.forEach((b) =>
    b.addEventListener('click', () => {
      clear()
      view(b.dataset.view)
      updateUrl()
    }),
  )
  $('copy').addEventListener('click', copy)
  $('compare').addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !cut.media || e.target.closest('input,a')) return
    const steps = { ArrowLeft: cut.frame - 1, ArrowRight: cut.frame + 1, Home: 1, End: cut.count }
    if (e.key === ' ' && !e.target.closest('button')) {
      e.preventDefault()
      play()
    }
    if (!Object.hasOwn(steps, e.key)) return
    e.preventDefault()
    setFrame(steps[e.key])
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && cut.playing) setFrame(cut.frame)
  })
  menu.addEventListener('toggle', () => {
    if (menu.open && cut.playing) setFrame(cut.frame)
  })
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#compare') route()
  })
  route()
  document.body.classList.add('ready')
}
if (films.every((c) => c.targets.every(Boolean))) boot()
else
  for (const { node, media } of films)
    if (media) {
      media.controls = true
      media.poster = node.querySelector('.take img').src
      media.src = node.querySelector('.save').href
      media.removeAttribute('aria-hidden')
      media.setAttribute('aria-label', node.querySelector('.description').textContent)
    }
