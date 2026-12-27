import { explorer } from './profile.js'
const $ = (id) => document.getElementById(id)
let state = new URL(location.href)
const url = () => history.replaceState(null, '', state)
const modes = ['box', 'mesh']
const contexts = modes.map((id) => $(id).getContext('2d', { alpha: false }))
let wheel = null,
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
  const position = raised ? '124.25 mm gap' : 'Touching'
  const light = caster ? 'Shadows on' : 'Shadows off'
  $('control').src = 'media/ground/' + (raised ? 'box' : 'mesh') + (caster ? '-lit' : '-off') + '.webp'
  $('control').alt = 'Tire' + ' · ' + position + ' · ' + light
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

function prepare() {
  shadow()
  status()
  readings(displayed)
}
function status() {
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play')
  $('play')
    .querySelector('path')
    .setAttribute('d', playing ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M6 3v18l15-9z')
  $('status').textContent = error
    ? 'Clip unavailable. Try again or open the film.'
    : clip && !ready
      ? 'Loading paired frames…'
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
prepare()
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
  await explorer(measurements)
}
data().catch((e) => {
  if (wheel) $('basis').textContent = 'Diagram unavailable. Reload this page.'
  else $('status').textContent = 'Measurements unavailable. Open the film above.'
  console.error(e)
})
