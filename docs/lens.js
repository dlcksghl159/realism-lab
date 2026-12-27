const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const node = (kind, content) => {
  const e = document.createElement(kind)
  if (content !== undefined) e.textContent = content
  return e
}
const media = 'media/lens/'
const options = {
  room: [
    'Room map',
    'Look under the bottles and along the tray. Studio adds baked bounce, local reflections and nearby occlusion to the same sun and room map.',
  ],
  cycles: [
    'Path tracer',
    'The browser uses a simplified model and baked light. The reference uses the source geometry and 160 path-tracing samples per pixel.',
  ],
  environment: [
    'No local bounce',
    'The control replaces local diffuse lighting with the room map. Reflections and direct shadows stay in place.',
  ],
  global: [
    'Global reflections',
    'Try the metal below the spout. The local reflection maps and cup proxy are disabled together.',
  ],
  point: [
    'Hard shadows',
    'Both images keep the same direct light. A single shadow comparison removes the soft edge from the sun.',
  ],
  pinhole: [
    'Pinhole',
    'See how the window and tiles change behind the machine when all depths stay in focus.',
  ],
  plain: [
    'Flat paint',
    'The plain surfaces lose their variation in tint, roughness and normal. On two of the ten settled frames the plain version wins.',
  ],
  batch: [
    'Merged frame',
    'Painting after batching changes where the grain lands. Studio restores the original coordinate system of each part.',
  ],
  open: [
    'No occlusion',
    'Watch the narrow gaps between the rods. This switch removes the visibility term on indirect reflections.',
  ],
  flat: [
    'Flat cover',
    'Try either gauge angle. The small apparent shift of the hand and numbers comes from light bending at the crystal.',
  ],
  full: ['Studio', ''],
}
const names = {
  engine: 'Engine',
  limited: 'Limited',
  isotropic: 'Isotropic',
  directional: 'Directional',
  cycles: 'Path tracer',
  seed239: 'Second seed',
}
const root = new URL(location.href)
const query = root.searchParams
const valid = (value, list, fallback) => (list.includes(value) ? value : fallback)
const text = (selector, value) => {
  $(selector).textContent = value
}
const warn = (message = '') => {
  text('#alert', message)
  $('#alert').hidden = !message
}
const two = (x) => String(x).padStart(2, '0')
const fixed = (x) => x.toFixed(2)
const data = await fetch(media + 'scores.json')
  .then((r) => {
    if (!r.ok) throw Error('Missing results')
    return r.json()
  })
  .catch((e) => {
    warn('The measurements did not load. Reload the page to retry.')
    throw e
  })
const poses = Object.keys(data.views)
let view = valid(query.get('view'), poses, poses[0])
let contrast = valid(
  query.get('cut'),
  Object.keys(options).filter((k) => k !== 'full'),
  'room',
)
let samples = query.get('n') === '0' ? 0 : 16
let swap = query.get('swap') === '1'
let track = valid(query.get('path'), Object.keys(data.tracks), 'grate')
let frame = Number(query.get('frame') ?? 10)
if (!Number.isInteger(frame) || frame > 20 || frame < 0) frame = 10
let filter = valid(query.get('filter'), ['engine', 'limited', 'isotropic', 'directional'], 'directional')
let other = valid(query.get('against'), ['cycles', 'engine', 'seed239'], 'cycles')
let ready = 0,
  loaded = 0,
  images = null,
  requested = false,
  movie = null
function save() {
  const u = new URL(location.href)
  u.search = ''
  const q = u.searchParams
  for (const [key, x, initial] of [
    ['view', view, poses[0]],
    ['cut', contrast, 'room'],
    ['n', samples, 16],
    ['swap', Number(swap), 0],
    ['path', track, 'grate'],
    ['frame', frame, 10],
    ['filter', filter, 'directional'],
    ['against', other, 'cycles'],
  ])
    if (x !== initial) q.set(key, x)
  if (u.href !== location.href) history.replaceState(null, '', u)
}
const asset = (key, name, n) => media + key + '-' + name + (name === 'cycles' ? '' : '-' + n) + '.webp'
async function load(url) {
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  await img.decode()
  return img
}
function divide() {
  const percent = Number($('#divide').value)
  $('#wipe').style.setProperty('--p', percent + '%')
  $('#left').hidden = percent < 34
  $('#right').hidden = percent > 66
  $('#divide').setAttribute(
    'aria-valuetext',
    percent + '% ' + $('#left').textContent + ', ' + (100 - percent) + '% ' + $('#right').textContent,
  )
}
function mode(k, v) {
  k.setAttribute('aria-pressed', String(v))
}
function choose(key) {
  view = key
  render()
}
function drawBars() {
  const list = $('#bars')
  list.replaceChildren()
  text('#mode', samples === 16 ? '16 samples' : '1 sample')
  for (const [key, item] of Object.entries(data.views)) {
    const row = node('button')
    row.className = 'barRow'
    const { room, full } = item.values[samples]
    const bars = node('span')
    bars.className = 'scale'
    for (const v of [room[0], full[0]]) {
      const i = node('i')
      i.style.width = (100 * v) / 28 + '%'
      bars.append(i)
    }
    row.append(node('strong', item.name), bars, node('span', fixed(room[0]) + ' / ' + fixed(full[0])))
    row.setAttribute(
      'aria-label',
      item.name + ', room ' + fixed(room[0]) + ', studio ' + fixed(full[0]) + '. Compare this angle',
    )
    row.onclick = () => {
      swap = false
      contrast = 'room'
      choose(key)
      $('#stills').scrollIntoView({ block: 'start' })
      $('#divide').focus({ preventScroll: true })
    }
    list.append(row)
  }
}
async function render() {
  const id = ++ready
  delete $('#wipe').dataset.ready
  const meta = data.views[view]
  const rgb = meta.values[samples]
  const compared = contrast === 'cycles'
  const panels = compared ? ['full', 'cycles'] : [contrast, 'full']
  const [front, back] = swap ? panels.reverse() : panels
  $('#cut').value = contrast
  for (const el of $$('[data-samples]')) mode(el, Number(el.dataset.samples) === samples)
  for (const el of $$('[data-pose]')) mode(el, el.dataset.pose === view)
  text('#index', 'View ' + two(poses.indexOf(view) + 1) + ' / 10')
  text('#where', meta.name)
  text('#camera', meta.lens + ' mm  ·  ƒ/' + meta.stop)
  text('#story', options[contrast][1])
  const value = (k) => (k === 'cycles' ? 0 : rgb[k][0])
  for (const [i, key] of [
    ['A', front],
    ['B', back],
  ]) {
    const e = $('#number' + i)
    e.classList.toggle('chosen', key === 'full')
    e.textContent = fixed(value(key))
    e.setAttribute('aria-label', options[key][0] + ' ' + e.textContent)
  }
  const change = compared ? 0 : (100 * (value(contrast) - value('full'))) / value(contrast)
  text(
    '#diff',
    compared
      ? 'Path tracer is the reference'
      : Math.abs(change) < 0.005
        ? 'Less than 0.005% change here'
        : 'Studio has ' + Math.abs(change).toFixed(2) + '% ' + (change < 0 ? 'more' : 'less') + ' error',
  )
  text('#left', options[front][0])
  text('#right', options[back][0])
  divide()
  save()
  warn()
  const urls = [front, back].map((k) => asset(view, k, samples))
  $('#wipe').setAttribute('aria-busy', 'true')
  $('.pending').hidden = false
  try {
    const images = await Promise.all(urls.map(load))
    if (id !== ready) return
    for (const [img, selector, k] of [
      [images[0], '#a', front],
      [images[1], '#b', back],
    ]) {
      img.id = selector.slice(1)
      img.alt = meta.name + ', ' + options[k][0]
      img.width = 1280
      img.height = 720
      $(selector).replaceWith(img)
    }
    $('#wipe').dataset.ready = view + '-' + contrast + '-' + samples
  } catch {
    if (id === ready) {
      warn('An image could not be loaded. Choose an angle to retry.')
      $('#wipe').dataset.ready = 'unavailable'
      for (const photo of $$('.wipe img')) photo.removeAttribute('src')
    }
  } finally {
    if (id === ready) {
      $('.pending').hidden = true
      $('#wipe').setAttribute('aria-busy', 'false')
    }
  }
}
function expand(value) {
  const focus = $('#open')
  const target = $('#optical')
  target.classList.toggle('expanded', value)
  mode(focus, value)
  focus.title = value ? 'Close expanded comparison' : 'Expand comparison'
  focus.setAttribute('aria-label', focus.title)
  for (const el of $$('header,footer,.skip,.headline,#angles,.panel,.finding,.motion,.data'))
    el.inert = value
  if (value) {
    target.setAttribute('role', 'dialog')
    target.setAttribute('aria-modal', 'true')
    target.setAttribute('aria-label', 'Expanded comparison')
  } else {
    target.removeAttribute('role')
    target.removeAttribute('aria-modal')
    target.removeAttribute('aria-label')
  }
  ;(value ? $('#divide') : focus).focus({ preventScroll: true })
}
$('#open').onclick = () => expand(!$('#optical').classList.contains('expanded'))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#optical').classList.contains('expanded')) expand(false)
})
for (const [k, key] of poses.entries()) {
  const b = node('button')
  b.dataset.pose = key
  const name = data.views[key].name
  b.setAttribute('aria-label', name)
  b.title = name
  const img = new Image()
  img.alt = ''
  img.loading = 'lazy'
  img.fetchPriority = 'low'
  img.src = asset(key, 'full', 16)
  b.append(img, node('span', two(k + 1)))
  b.onclick = () => choose(key)
  $('#angles').append(b)
}
$('#cut').onchange = (e) => {
  contrast = e.target.value
  swap = false
  render()
}
$('#flip').onclick = () => {
  swap = !swap
  render()
}
$('#divide').oninput = divide
for (const e of $$('[data-samples]'))
  e.onclick = () => {
    samples = Number(e.dataset.samples)
    render()
    drawBars()
  }
let notice
$('#share').onclick = async () => {
  clearTimeout(notice)
  save()
  const url = new URL(location.href)
  url.hash = 'stills'
  try {
    await navigator.clipboard.writeText(url.href)
    text('#share span', 'Link copied')
  } catch {
    prompt('Copy the link to this comparison', url.href)
  }
  notice = setTimeout(() => text('#share span', 'Copy link'), 1700)
}
function position() {
  text('#ordinal', two(frame + 1) + ' / 21')
  $('#frame').value = frame
  $('#frame').setAttribute('aria-valuetext', 'Frame ' + (frame + 1) + ' of 21')
  if (!images) return
  const [w, h] = data.tracks[track].size
  for (const [i, canvas] of $$('.replay canvas').entries()) {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const context = canvas.getContext('2d', { alpha: false })
    context.drawImage(images[i], (frame % 3) * w, Math.floor(frame / 3) * h, w, h, 0, 0, w, h)
  }
}
function stop() {
  if (movie != null) {
    cancelAnimationFrame(movie)
    movie = null
  }
  text('#roll', 'Play')
  $('#roll').setAttribute('aria-label', 'Play motion test')
  mode($('#roll'), false)
}
function play() {
  if (!images) return
  if (movie != null) {
    stop()
    save()
    return
  }
  let previous = performance.now()
  let direction = frame === 20 ? -1 : 1
  text('#roll', 'Pause')
  $('#roll').setAttribute('aria-label', 'Pause motion test')
  mode($('#roll'), true)
  const advance = (now) => {
    if (now - previous > 100) {
      if (frame === 20) direction = -1
      if (frame === 0) direction = 1
      frame += direction
      previous = now - ((now - previous) % 100)
      position()
    }
    movie = requestAnimationFrame(advance)
  }
  movie = requestAnimationFrame(advance)
}
function setup() {
  const values = data.tracks[track].values
  const seeds = track === 'grate'
  if (!seeds && other === 'seed239') other = 'cycles'
  $('#against option[value=seed239]').disabled = !seeds
  $('#model').value = filter
  $('#against').value = other
  for (const el of $$('[data-path]')) mode(el, el.dataset.path === track)
  const body = $('#rows')
  body.replaceChildren()
  for (const [key, score] of Object.entries(values)) {
    if (key === 'seed239') continue
    const tr = node('tr')
    const heading = node('th', names[key])
    heading.scope = 'row'
    tr.classList.toggle('active', key === filter)
    tr.append(heading, node('td', fixed(score[0])), node('td', fixed(score[1])))
    body.append(tr)
  }
  text(
    '#noise',
    seeds
      ? 'Two path-traced renders with different seeds disagreed by ' +
          fixed(values.seed239[0]) +
          ' in color and ' +
          fixed(values.seed239[1]) +
          ' in change on this path.'
      : 'Each score averages frames 2–21 against the path tracer. Frame 1 initializes the first difference.',
  )
  text('#fetch', 'Load the ' + track + ' comparison')
  position()
  save()
}
async function replay() {
  stop()
  const id = ++loaded
  delete $('#replay').dataset.ready
  images = null
  setup()
  for (const c of $$('.replay canvas')) {
    const [w, h] = data.tracks[track].size
    c.width = w
    c.height = h
  }
  for (const el of $$('.shuttle button,.shuttle input')) el.disabled = true
  $('.loader').hidden = false
  if (!requested) return
  $('#fetch').hidden = true
  text('#motionStatus', 'Loading two synchronized views…')
  try {
    const clips = await Promise.all([filter, other].map((k) => load(media + track + '-' + k + '.webp')))
    if (id !== loaded) return
    const [w, h] = data.tracks[track].size
    if (clips.some((c) => c.width !== 3 * w || c.height !== 7 * h)) throw Error('Unexpected frame grid')
    images = clips
    position()
    for (const el of $$('.shuttle button,.shuttle input')) el.disabled = false
    $('.loader').hidden = true
    text('#motionStatus', '')
    $('#replay').dataset.ready = track + '-' + filter + '-' + other
  } catch {
    if (id === loaded) {
      text('#motionStatus', 'Could not load a view. Try again.')
      $('#fetch').hidden = false
    }
  }
}
$('#fetch').onclick = () => {
  requested = true
  replay().then(() => {
    if (images) $('#roll').focus({ preventScroll: true })
  })
}
for (const el of $$('[data-path]'))
  el.onclick = () => {
    track = el.dataset.path
    requested = true
    replay()
  }
$('#model').onchange = (e) => {
  filter = e.target.value
  requested = true
  replay()
}
$('#against').onchange = (e) => {
  other = e.target.value
  requested = true
  replay()
}
$('#roll').onclick = play
function step(x) {
  stop()
  frame = (x + 21) % 21
  position()
  save()
}
$('#frame').oninput = (e) => step(Number(e.target.value))
$('#back').onclick = () => step(frame - 1)
$('#forward').onclick = () => step(frame + 1)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) stop()
}).observe($('#replay'))
drawBars()
setup()
render()
