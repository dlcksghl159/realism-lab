import { explorer } from './profile.js'
const $ = (id) => document.getElementById(id)
let state = new URL(location.href)
let korean = (state.searchParams.get('lang') || navigator.language || 'en')
  .toLowerCase()
  .startsWith('ko')
const t = (en, ko) => (korean ? ko : en)
const originals = Array.from(document.querySelectorAll('[data-ko]'), (e) => [e, e.textContent])
const names = Array.from(document.querySelectorAll('[data-label-ko]'), (e) => [
  e,
  e.getAttribute('aria-label'),
])
const url = () => history.replaceState(null, '', state)
const modes = ['box', 'mesh']
const contexts = modes.map((id) => $(id).getContext('2d', { alpha: false }))
let wheel = null,
  refreshProfile,
  displayed = 22,
  target = 22,
  shot = 'track',
  clip,
  objectURL,
  request
let playing = false,
  ready = false,
  error = false,
  poster,
  raised = false,
  caster = true

function shadow() {
  $('raised').setAttribute('aria-pressed', raised)
  $('caster').setAttribute('aria-pressed', caster)
  const position = raised ? t('124.25 mm gap', '124.25mm 간격') : t('Touching', '바닥에 닿음')
  const light = caster ? t('Shadows on', '그림자 켬') : t('Shadows off', '그림자 끔')
  $('control').src = 'media/ground/' + (raised ? 'box' : 'mesh') + (caster ? '-lit' : '-off') + '.webp'
  $('control').alt = t('Tire', '타이어') + ' · ' + position + ' · ' + light
  $('controlLegend').textContent = position + ' / ' + light
}
$('raised').onclick = () => {
  raised = !raised
  shadow()
}
$('caster').onclick = () => {
  caster = !caster
  shadow()
}

function language() {
  document.documentElement.lang = t('en', 'ko')
  document.title = t('First contact — Realism Lab', '바퀴는 왜 뜰까? — 리얼리즘 랩')
  for (const [node, en] of originals) node.textContent = t(en, node.dataset.ko)
  for (const [node, en] of names) node.setAttribute('aria-label', t(en, node.dataset.labelKo))
  $('language').lang = t('ko', 'en')
  $('language').textContent = t('한국어', 'English')
  const home = './?lang=' + t('en', 'ko')
  document.querySelectorAll('.home').forEach((x) => (x.href = home))
  $('get').href = home + '#install'
  $('movie').href = 'media/ground/first-contact' + t('', '.ko') + '.mp4'
  shadow()
  status()
  readings(displayed)
  refreshProfile?.()
}
$('language').onclick = () => {
  state = new URL(location.href)
  korean = !korean
  state.searchParams.set('lang', t('en', 'ko'))
  state.hash = location.hash
  url()
  language()
}

function status() {
  $('play').setAttribute('aria-label', playing ? t('Pause', '일시정지') : t('Play', '재생'))
  $('play')
    .querySelector('path')
    .setAttribute('d', playing ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M6 3v18l15-9z')
  $('status').textContent = error
    ? t('Clip unavailable. Try again or open the film.', '영상을 다시 시도하거나 해설 영상을 여세요.')
    : clip && !ready
      ? t('Loading paired frames…', '비교 영상 불러오는 중…')
      : ''
}
function readings(n) {
  if (!wheel) return
  const [d, r] = wheel[n]
  $('number').textContent = String(n).padStart(3, '0') + ' / 090'
  $('roll').textContent = String(n * 2 - 90).replace('-', '−') + '°'
  $('boxgap').textContent = d.toFixed(2)
  $('radgap').textContent = r.toFixed(3) + ' mm'
  $('cursor').setAttribute('x1', 10 * n)
  $('cursor').setAttribute('x2', 10 * n)
  $('frame').setAttribute('aria-valuetext', n + ' / 90, ' + (n * 2 - 90) + '°, ' + d.toFixed(2) + ' mm')
}
function draw(source, n) {
  contexts.forEach((c, j) => c.drawImage(source, 960 * j, 0, 960, 540, 0, 0, 960, 540))
  displayed = n
  $('frame').value = n
  readings(n)
}
function stop() {
  playing = false
  clip?.pause()
  status()
}
function drop() {
  stop()
  request?.abort()
  if (clip) {
    clip.removeAttribute('src')
    clip.load()
  }
  if (objectURL) URL.revokeObjectURL(objectURL)
  clip = objectURL = request = null
  ready = false
}
function playback(v) {
  if (!playing || clip !== v || v.seeking) return
  v.play().catch(() => {
    if (clip !== v || !playing) return
    error = true
    stop()
  })
}
function selectView(view) {
  const old = target
  drop()
  error = false
  shot = view
  for (const id of ['track', 'contact']) $(id).setAttribute('aria-pressed', id === view)
  const img = (poster = new Image())
  img.onload = () => {
    if (img === poster && !ready) draw(img, 22)
  }
  img.src = 'media/ground/' + view + '.webp'
  target = old
  status()
  if (old !== 22 && wheel) seek(old)
}
function load() {
  if (clip) return clip
  const v = (clip = document.createElement('video'))
  v.playsInline = true
  v.muted = true
  v.preload = 'auto'
  v.loop = false
  error = false
  request = new AbortController()
  let pending = false
  function schedule() {
    if (pending || v !== clip || !playing || v.paused) return
    pending = true
    function tick(now, meta) {
      pending = false
      if (v !== clip || !playing || v.paused) return
      if (!v.seeking && v.readyState >= 2) {
        const n = meta ? Math.round(meta.mediaTime * 30) : Math.floor(v.currentTime * 30)
        target = Math.max(0, Math.min(90, n))
        draw(v, target)
      }
      schedule()
    }
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(tick)
    else requestAnimationFrame(tick)
  }
  v.onplaying = schedule
  v.onloadedmetadata = () => {
    if (v === clip) v.currentTime = (target + 0.15) / 30
  }
  v.onseeked = () => {
    if (v !== clip || v.seeking) return
    if (Math.floor(v.currentTime * 30) !== target) {
      v.currentTime = (target + 0.15) / 30
      return
    }
    ready = true
    draw(v, target)
    status()
    if (playing) playback(v)
  }
  v.onended = () => {
    if (v !== clip) return
    target = 90
    draw(v, 90)
    stop()
  }
  const fail = () => {
    if (v !== clip) return
    drop()
    error = true
    status()
  }
  v.onerror = fail
  fetch('media/ground/' + shot + '.mp4', { signal: request.signal })
    .then((r) => {
      if (!r.ok) throw Error('Clip')
      return r.blob()
    })
    .then((blob) => {
      if (v !== clip) return
      objectURL = URL.createObjectURL(blob)
      v.src = objectURL
    })
    .catch(fail)
  status()
  return v
}
function seek(n) {
  stop()
  target = n
  $('frame').value = n
  const v = load()
  if (v.readyState >= 1) v.currentTime = (n + 0.15) / 30
}
$('play').onclick = () => {
  if (playing) {
    stop()
    return
  }
  if (target >= 90) seek(0)
  playing = true
  const v = load()
  if (ready) playback(v)
  status()
}
$('frame').oninput = (e) => seek(Number(e.target.value))
$('back').onclick = () => seek((target + 90) % 91)
$('next').onclick = () => seek((target + 1) % 91)
for (const id of ['track', 'contact'])
  $(id).onclick = () => {
    if (id !== shot) selectView(id)
  }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('pagehide', drop)

selectView('track')
language()
async function data() {
  const response = await fetch('ground.json')
  if (!response.ok) throw Error('Measurements unavailable')
  const measurements = await response.json()
  wheel = measurements.wheel
  if (measurements.version !== 1 || wheel.length !== 91) throw Error('Unexpected measurements')
  readings(displayed)
  $('line').setAttribute(
    'd',
    'M0 40 L' + wheel.map(([d], n) => n * 10 + ' ' + (39 - (38 * d) / 125)).join(' L') + ' L900 40 Z',
  )
  for (const id of ['frame', 'back', 'next', 'play']) $(id).disabled = false
  refreshProfile = await explorer(measurements, t)
}
data().catch((e) => {
  if (wheel)
    $('basis').textContent = t(
      'Diagram unavailable. Reload this page.',
      '투영도를 불러오지 못했습니다. 새로고침하세요.',
    )
  else
    $('status').textContent = t(
      'Measurements unavailable. Open the film above.',
      '데이터를 불러오지 못했습니다. 위 해설 영상을 열어 보세요.',
    )
  console.error(e)
})
