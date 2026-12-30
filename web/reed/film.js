const get = (key) => document.getElementById(key)
const all = (s) => [...document.querySelectorAll(s)]
const editions = __WORDS__
let text = editions[document.documentElement.lang]
const frameText = (n) => text.frame.replace('{n}', n)
const pending = get('notice')
const screen = document.querySelector('.screen')
const reel = get('reel')
const watch = get('watch')
const cc = get('cc')
const captions = () => reel.textTracks[0]
function showSetting() {
  const track = captions()
  if (!track) return
  const enabled = track.mode === 'showing'
  cc.hidden = false
  cc.setAttribute('aria-pressed', String(enabled))
  cc.lastElementChild.textContent = enabled ? text.on : text.off
}
if (reel.textTracks) {
  for (const event of ['change', 'addtrack']) reel.textTracks.addEventListener(event, showSetting)
  reel.addEventListener('loadedmetadata', showSetting)
  showSetting()
  cc.addEventListener('click', () => {
    const track = captions()
    if (!track) return
    track.mode = track.mode === 'showing' ? 'disabled' : 'showing'
    showSetting()
  })
}
const shots = all('.shots button')
const plate = get('board')
const transport = document.querySelector('.transport')
const slider = get('scrub')
const play = get('loop')
const surface = all('.viewer canvas').map((canvas) => canvas.getContext('2d', { alpha: false }))
const labels = all('.reading')
const ctx = get('moveNote')
const profiles = __CURVES__
const modeButtons = all('#moves button')
const shotsBar = document.querySelector('.shots')
function markChapter() {
  const t = reel.currentTime
  const match = shots.filter((s) => Number(s.dataset.frame) <= t * 60 + 0.0001).at(-1)
  for (const shot of shots) {
    if (shot === match) shot.setAttribute('aria-current', 'true')
    else shot.removeAttribute('aria-current')
  }
}

function roll() {
  watch.hidden = true
  screen.classList.remove('opening')
  reel.controls = true
}
function opening() {
  reel.controls = false
  screen.classList.add('opening')
  watch.hidden = false
}
function unavailable() {
  pending.hidden = false
  roll()
}
async function show(shot) {
  cancel()
  const goal = shot ? Number(shot.dataset.frame) / 60 : 0
  const origin = shot || watch
  pending.hidden = true
  roll()
  if (shot) screen.scrollIntoView({ block: 'nearest' })
  try {
    reel.currentTime = goal
    const started = reel.play()
    if (origin === watch) reel.focus({ preventScroll: true })
    await started
  } catch (e) {
    if (e.name === 'NotAllowedError') reel.focus({ preventScroll: true })
    else if (e.name !== 'AbortError') unavailable()
  }
}
watch.addEventListener('click', () => show())
reel.addEventListener('play', () => {
  cancel()
  roll()
})
reel.addEventListener('timeupdate', markChapter)
reel.addEventListener('loadedmetadata', markChapter)
reel.addEventListener('error', unavailable)
reel.addEventListener('ended', () => {
  const focused = document.activeElement === reel
  if (document.fullscreenElement || reel.webkitDisplayingFullscreen) return
  opening()
  if (focused) watch.focus({ preventScroll: true })
})
for (const shot of shots) shot.addEventListener('click', () => show(shot))
shotsBar.hidden = false
if (reel.error) unavailable()
else if (reel.paused && reel.currentTime === 0) opening()
markChapter()
if (location.hash === '#description') get('description').open = true
pending
  .querySelector('a[href="#description"]')
  .addEventListener('click', () => (get('description').open = true))

// Each small sheet holds six synchronized pairs, left and right in one image.
let key = 'home'
let version = 0,
  run = 0,
  looping = false,
  frame = 24,
  ready = false
const cache = new Map()
function load(name, chunk) {
  const path = 'moves/' + name + '-' + chunk + '.webp'
  let promise = cache.get(path)
  if (promise) cache.delete(path)
  else
    promise = new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () =>
        img.naturalWidth === 1216 && img.naturalHeight === 2052
          ? resolve(img)
          : reject(Error('Incomplete sheet'))
      img.onerror = () => reject(Error('Missing sheet'))
      img.src = path
    })
  cache.set(path, promise)
  while (cache.size > 3) cache.delete(cache.keys().next().value)
  return promise
}
function curve(name) {
  const path = get(name)
  const k = name === 'orange' ? 0 : 1
  const rows = profiles[key].values
  const d = rows
    .map((v, i) => (i ? 'L' : 'M') + (i + 1) * 10 + ',' + (50 - v[k] * 2).toFixed(1))
    .join('')
  path.setAttribute('d', d)
}
function pressed(buttons, next) {
  for (const b of buttons) b.setAttribute('aria-pressed', b === next ? 'true' : 'false')
}
function cancel() {
  if (looping) version++
  looping = false
  run++
  play.textContent = text.slow
}
function fallback() {
  cancel()
  transport.hidden = true
  plate.hidden = false
  cache.clear()
}
function printFrame(num) {
  get('number').textContent = frameText(String(num).padStart(4, '0'))
  slider.value = String(frame)
  const n = Math.abs(frame - 24)
  const relative =
    frame === 24
      ? text.at
      : frame === 23
        ? text.oneEarlier
        : frame === 25
          ? text.oneLater
          : (frame < 24 ? text.earlier : text.later).replace('{n}', n)
  slider.setAttribute('aria-valuetext', frameText(num) + ' · ' + relative)
}
async function at(next) {
  const request = ++version
  const scene = key,
    profile = profiles[scene]
  try {
    const pair = await load(scene, Math.floor(next / 6))
    if (request !== version || scene !== key) return
    surface.forEach((c, i) => c.drawImage(pair, i * 608, (next % 6) * 342, 608, 342, 0, 0, 608, 342))
    const v = profile.values[next - 1]
    for (const [i, node] of labels.entries()) node.textContent = v ? v[i].toFixed(2) : '—'
    frame = next
    slider.parentElement.style.setProperty('--t', String(frame / 47))
    const num = profile.at - 24 + next
    printFrame(num)
    get('minus').disabled = next === 0
    get('plus').disabled = next === 47
    plate.hidden = true
    transport.hidden = false
    transport.dataset.frame = num
    transport.dataset.move = scene
    if (looping && next < 42 && next % 6 === 1) load(scene, Math.floor(next / 6) + 1).catch(() => {})
  } catch (e) {
    if (request === version) fallback()
  }
}
function pick(t) {
  cancel()
  return at(Math.max(0, Math.min(47, t)))
}
function select(b) {
  key = b.dataset.move
  pressed(modeButtons, b)
  ctx.textContent = text[key + 'Hint']
  const backup = plate.querySelector('img')
  backup.src = 'moves/' + key + '.webp'
  backup.alt = text[key] + '. ' + text.fallbackAlt
  plate.querySelector('figcaption').textContent = text[key] + ' · ' + text.plate
  curve('orange')
  curve('teal')
  return pick(24)
}
async function playSample() {
  if (looping) {
    cancel()
    return
  }
  reel.pause()
  const job = ++run
  looping = true
  play.textContent = text.paused
  let current = frame === 47 || frame === 24 ? 0 : frame
  let start = performance.now()
  const next = async (now) => {
    if (job !== run) return
    if (now >= start) {
      await at(current)
      if (job !== run) return
      if (current === 47) {
        cancel()
        return
      }
      current++
      start = Math.max(start + 1000 / 15, performance.now())
    }
    requestAnimationFrame(next)
  }
  requestAnimationFrame(next)
}
async function activate() {
  if (ready) return
  ready = true
  get('moves').hidden = false
  await select(modeButtons[2])
}
modeButtons.forEach((b) => b.addEventListener('click', () => select(b)))
get('minus').onclick = () => pick(frame - 1)
get('plus').onclick = () => pick(frame + 1)
get('join').onclick = () => pick(24)
slider.oninput = () => pick(slider.valueAsNumber)
const scope = slider.parentElement
function pointer(event) {
  const r = slider.getBoundingClientRect()
  const n = Math.round((47 * (event.clientX - r.left - 10)) / (r.width - 20))
  if (n !== frame || looping) pick(n)
}
scope.addEventListener('pointerdown', (event) => {
  if (event.target === slider || event.button !== 0 || !event.isPrimary) return
  scope.setPointerCapture(event.pointerId)
  slider.focus({ preventScroll: true })
  pointer(event)
})
scope.addEventListener('pointermove', (event) => {
  if (scope.hasPointerCapture(event.pointerId)) pointer(event)
})
play.onclick = playSample
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancel()
})
if ('IntersectionObserver' in window) {
  const listener = new IntersectionObserver(
    (rows) => {
      if (rows[0].isIntersecting) {
        listener.disconnect()
        activate()
      }
    },
    { rootMargin: '360px 0px' },
  )
  listener.observe(get('cuts'))
} else activate()

const water = { crown: 651, leave: 768, flight: 821 }
let active = 'crown',
  failed = false
function describeWater() {
  prints.forEach((img, i) => {
    img.alt = text[active + (i ? 'B' : 'A')]
  })
  get('markTime').textContent = frameText(water[active])
  get('glimpse').textContent = failed ? text.error : text[active]
}
const choices = all('#moments button')
const prints = all('.prints img')
let selection = 0
async function changeMoment(b) {
  const shot = b.dataset.shot
  const request = ++selection
  const images = ['a', 'b'].map((id) => {
    const img = new Image()
    img.src = 'stills/' + shot + '-' + id + '.webp'
    return img
  })
  try {
    await Promise.all(images.map((im) => im.decode()))
    if (request !== selection) return
    pressed(choices, b)
    prints.forEach((img, i) => {
      img.src = images[i].src
    })
    active = shot
    failed = false
    describeWater()
  } catch (e) {
    if (request === selection) {
      failed = true
      describeWater()
    }
  }
}
for (const b of choices) b.addEventListener('click', () => changeMoment(b))
get('moments').hidden = false

// The links also work without JS. A normal click keeps the live video, camera
// sample, open transcript, caption preference and current water comparison.
const languages = get('languages')
const trigger = languages.querySelector('summary')
const closeLanguages = (focus = false) => {
  languages.open = false
  if (focus) trigger.focus({ preventScroll: true })
}
// A sequence of immediate changes should publish just its last track.
// Several simultaneous replacements can disable the surviving track in Firefox.
let trackRequest = 0
function updateTrack(lang) {
  const request = ++trackRequest
  queueMicrotask(() => {
    if (request !== trackRequest) return
    const old = reel.querySelector('track')
    if (old.srclang === lang) {
      showSetting()
      return
    }
    const mode = old.track.mode
    const child = document.createElement('track')
    child.kind = 'captions'
    child.label = text.name
    child.srclang = lang
    child.src = text.vtt
    old.replaceWith(child)
    child.track.mode = mode
    showSetting()
  })
}
function translate(link) {
  const lang = link.lang
  if (lang === document.documentElement.lang) return
  text = editions[lang]
  document.documentElement.lang = lang
  document.title = 'Reedlight · ' + text.title + ' · Realism Lab'
  for (const tag of all('meta[name="description"],meta[property="og:description"]'))
    tag.content = text.meta
  for (const a of all('#languages a')) {
    if (a === link) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  for (const node of all('[data-word]')) node.textContent = text[node.dataset.word]
  for (const node of all('[data-label]')) node.setAttribute('aria-label', text[node.dataset.label])
  for (const node of all('[data-alt]')) node.alt = text[node.dataset.alt]
  get('install').href = text.github
  get('studio').href = text.studio
  for (const a of all('[data-camera]')) a.href = text.gamePath
  updateTrack(lang)
  plate.querySelector('img').alt = text[key] + '. ' + text.fallbackAlt
  plate.querySelector('figcaption').textContent = text[key] + ' · ' + text.plate
  play.textContent = looping ? text.paused : text.slow
  ctx.textContent = ready ? text[key + 'Hint'] : ''
  if (transport.dataset.frame) printFrame(Number(transport.dataset.frame))
  describeWater()
  const target = new URL(link.href)
  target.search = location.search
  target.hash = location.hash
  try {
    history.replaceState(history.state, '', target)
  } catch {
    /* File viewers can restrict URL changes. */
  }
}
languages.addEventListener('click', (event) => {
  const link = event.target.closest('a')
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  if (!Object.hasOwn(editions, link.lang)) return
  event.preventDefault()
  translate(link)
  closeLanguages(true)
})
languages.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && languages.open) {
    event.preventDefault()
    closeLanguages(true)
  }
})
document.addEventListener('click', (event) => {
  if (languages.open && !languages.contains(event.target)) closeLanguages()
})
document.addEventListener('focusin', (event) => {
  if (languages.open && !languages.contains(event.target)) closeLanguages()
})
