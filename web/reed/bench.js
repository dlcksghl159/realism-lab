import { WebGLRenderer } from 'three'
import { span } from '../../skills/realism-lab/scripts/look.mjs'
import { wetland } from './wetland.mjs'
import { mix, smooth, rad } from './form.mjs'

const find = (id) => document.getElementById(id)
const keys = ['plumage', 'shine', 'lens', 'water']
const tabs = [...document.querySelectorAll('nav button')]
const studies = {
  plumage: {
    title: 'Where blue begins',
    explain:
      'Turn the light across the wing. Both sides have shadows and gloss. The right side adds a color shift and a thin reflection along the barbs.',
    note: 'Moving glints alone can fool the eye. We tested 15 light directions and measured the color change inside the same wing.',
    names: ['Base shading', 'Feather response'],
    page: 'light',
    label: 'Light direction',
    unit: '°',
    play: 'Sweep light',
    input: [-80, 130, 1, 10],
  },
  shine: {
    title: 'Keep the barbs in view',
    explain:
      'Watch the bright stripes near the tips. The right side compresses the strongest reflections before they reach the color limit.',
    note: 'At 10° in our fixed close view, 1,842 wing pixels reached 254 or higher in a color channel. The softer curve brought that down to 63.',
    names: ['Direct output', 'Soft highlights'],
    page: 'light',
    label: 'Light direction',
    unit: '°',
    play: 'Sweep light',
    input: [-80, 130, 1, 10],
    closer: true,
  },
  lens: {
    title: 'From bank to bokeh',
    explain:
      'Open the lens to a smaller f-number. The left side keeps the reeds sharp. On the right, watch the bright points spread behind the feathers.',
    note: 'The scene separates the distant bank, the kingfisher and the reeds in front. Exposure stays fixed as you change the aperture.',
    names: ['Deep focus', 'Lens blur'],
    page: 'lens',
    label: 'Aperture',
    unit: '',
    play: 'Vary aperture',
    input: [3.5, 22, 0.1, 6.3],
  },
  water: {
    title: 'Beneath the bill',
    explain:
      'Scrub through the dive. The left side reflects a sky color. On the right, a second camera sees the bird and the bank from below the surface.',
    note: 'The reflected camera clips objects below the water. Both sides keep the same ripples and spray. The surface does not simulate underwater refraction.',
    names: ['Sky color', 'Mirrored scene'],
    page: 'lens',
    label: 'From first contact',
    unit: ' ms',
    play: 'Replay dive',
    input: [-93, 360, 1, 12],
  },
}
const pair = find('pair'),
  line = find('line'),
  amount = find('amount')
const image = find('before'),
  canvas = find('after'),
  copy = image.getContext('2d', { alpha: false })
const run = find('run'),
  zoom = find('zoom'),
  loading = find('loading')
const zoomIcon = zoom.querySelector('svg').innerHTML
const playIcon = run.querySelector('svg').innerHTML
let active = location.hash.slice(1)
if (!keys.includes(active)) active = keys[0]
let scene,
  closest,
  value,
  playing = false,
  direction = 1,
  cycle = 0,
  last = 0,
  pending = 0
function compare() {
  pair.style.setProperty('--line', line.value + '%')
  const names = studies[active].names
  line.setAttribute(
    'aria-valuetext',
    line.value + '% ' + names[0] + ', ' + (100 - Number(line.value)) + '% ' + names[1],
  )
}
function caption() {
  const c = studies[active]
  run.querySelector('span').textContent = playing ? 'Pause' : c.play
  run.querySelector('svg').innerHTML = playing ? '<path d="M5 3h3v14H5zM12 3h3v14h-3z"/>' : playIcon
  zoom.querySelector('span').textContent = closest ? 'Wider' : 'Closer'
  zoom.querySelector('svg').innerHTML = closest ? zoomIcon.replace('M8.5 5.5v6', '') : zoomIcon
}
function select(key) {
  active = key
  playing = false
  const k = keys.indexOf(key),
    study = studies[key]
  tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === k ? 'true' : 'false'))
  for (const prop of ['title', 'explain', 'note', 'label']) find(prop).textContent = study[prop]
  find('number').textContent = 'Alcedo atthis · 0' + (k + 1)
  find('lhs').textContent = study.names[0]
  find('rhs').textContent = study.names[1]
  find('paper').href =
    'https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/' + study.page + '.md'
  amount.min = study.input[0]
  amount.max = study.input[1]
  amount.step = study.input[2]
  amount.value = value = study.input[3]
  closest = !!study.closer
  line.value = key === 'water' ? 49 : 56
  direction = 1
  caption()
  compare()
  request()
}
function resize() {
  const w = pair.clientWidth,
    h = pair.clientHeight
  if (!w || !h) return
  const scale = Math.min(window.devicePixelRatio || 1, 1.75, 1560 / w, 1260 / h)
  const width = Math.max(2, Math.round(w * scale)),
    height = Math.max(2, Math.round(h * scale))
  scene.size(width, height)
  image.width = width
  image.height = height
  find('pixels').textContent = width + ' × ' + height
  request()
}
function frame(now) {
  pending = 0
  const spec = studies[active]
  if (playing) {
    const [lo, hi] = spec.input
    value +=
      (((direction * Math.min(110, now - last)) / 1000) * (hi - lo)) / (active === 'water' ? 6 : 5.4)
    if (value > hi || value < lo) {
      if (active === 'water' && value > hi) {
        playing = false
        caption()
      }
      value = Math.max(lo, Math.min(value, hi))
      direction *= -1
    }
    amount.value = value
  }
  last = now
  const number = Number(amount.value)
  const reading = (active === 'lens' ? 'f/' + number.toFixed(1) : number) + spec.unit
  find('reading').textContent = reading
  amount.setAttribute('aria-valuetext', reading)
  if (!scene) return
  const { camera, fields, material, common } = scene
  const water = active === 'water',
    lens = active === 'lens'
  const time = water ? 7.725 + number * 0.001 : 0.1
  const sunAngle = (water || lens ? -55 : number) * rad
  common.sun.value.set(Math.sin(sunAngle), 0.72, Math.cos(sunAngle)).normalize()
  camera.fov = water ? (closest ? 5.8 : 9.4) : lens ? (closest ? 4.1 : 7.56) : closest ? 2.95 : 5.84
  camera.fov = span(camera.fov, Math.max(1, 1 / camera.aspect))
  if (water) {
    const q = smooth(42, 182, number)
    camera.lookAt(mix(-306, -557, q), -160 + 137 * smooth(168, 314, number), mix(94, -63, q))
  } else if (closest) camera.lookAt(14, 36, 0)
  else camera.lookAt(-12, 36, 0)
  camera.updateProjectionMatrix()
  fields.fStop.value = lens ? number : 6.3
  for (const side of [0, 1]) {
    material.uniforms.colorShift.value = active === 'plumage' ? side : 1
    material.uniforms.rolloff.value = active === 'shine' ? side : 1
    fields.enabled.value = lens ? side : 1
    scene.draw(time, water ? 1920 : null, { mirror: !water || !!side })
    if (!side) copy.drawImage(canvas, 0, 0)
  }
  loading.hidden = true
  document.body.dataset.ready = 'true'
  if (playing) request()
}
function request() {
  if (!pending) pending = requestAnimationFrame(frame)
}
function init() {
  select(active)
  const renderer = new WebGLRenderer({ canvas, preserveDrawingBuffer: true, antialias: false })
  scene = wetland(renderer)
  resize()
  new ResizeObserver(resize).observe(pair)
  line.addEventListener('input', compare)
  amount.addEventListener('input', () => {
    value = Number(amount.value)
    playing = false
    caption()
    request()
  })
  zoom.addEventListener('click', () => {
    closest = !closest
    caption()
    request()
  })
  run.addEventListener('click', () => {
    if (!playing && active === 'water' && value >= studies.water.input[1]) {
      value = studies.water.input[0]
      direction = 1
    }
    playing = !playing
    last = performance.now()
    caption()
    request()
  })
  tabs.forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.study
      if (active !== k) {
        history.replaceState(null, '', '#' + k)
        select(k)
      }
    }),
  )
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      playing = false
      caption()
    } else request()
  })
  canvas.addEventListener('webglcontextlost', () => {
    playing = false
    loading.textContent = 'Restoring the camera…'
    loading.hidden = false
  })
  canvas.addEventListener('webglcontextrestored', request)
}
try {
  init()
} catch {
  loading.hidden = false
  loading.textContent = 'This live view needs WebGL 2. Open Methods and data for the comparison.'
  for (const el of document.querySelectorAll('input,button')) el.disabled = true
}
