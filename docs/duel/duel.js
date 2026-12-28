/** A pose is constant across an orbit. Load a single requested layer at a time. */
const $ = (q) => document.querySelector(q)
const $$ = (q) => [...document.querySelectorAll(q)]
const camera = $('#camera'),
  figure = $('#viewport'),
  photo = $('#photo'),
  choice = $('#guess'),
  result = $('#result')
const q = new URLSearchParams(location.search)
let data
let rule = q.get('call') === 'b' ? 'fit' : 'early'
let angle = q.has('angle') ? Number(q.get('angle')) : 75
let index = 0,
  width = q.get('width') === '320' ? 320 : 960
let layer = q.get('show') === 'masks'
let revealed = layer || q.get('show') === 'result'
let rev = 0,
  delay
function press(key, selected) {
  for (const b of $$('[data-' + key + ']'))
    b.setAttribute('aria-pressed', String(b.dataset[key] === String(selected)))
}
function state() {
  const u = new URL(location.href)
  for (const key of ['call', 'angle', 'width', 'show', 'layer']) u.searchParams.delete(key)
  if (rule === 'fit') u.searchParams.set('call', 'b')
  if (index) u.searchParams.set('angle', data.cameras[index])
  if (revealed) u.searchParams.set('show', layer ? 'masks' : 'result')
  else if (layer) u.searchParams.set('layer', 'masks')
  if (width !== 960) u.searchParams.set('width', width)
  if (u.hash === '#film') u.hash = ''
  if (u.href !== location.href) history.replaceState(null, '', u)
}
function announce(line) {
  $('#announce').textContent = line
}
function marker(src) {
  const coords = src.points.map((x) => (x * 960) / width)
  const [a, b, x, y] = coords
  const joint = src.pixels > 0
  for (const [part, u, v] of [
    ['tip', a, b],
    ['mask', x, y],
  ]) {
    const circle = $('#' + part)
    circle.setAttribute('cx', u)
    circle.setAttribute('cy', v)
    circle.setAttribute('r', joint ? 15 : Math.max(3, Math.min(7, Math.hypot(x - a, y - b) / 4)))
  }
  $('#ruler').setAttribute('d', joint ? '' : 'M' + a + ' ' + b + 'L' + x + ' ' + y)
  $('#measure').removeAttribute('hidden')
}
function zoom(src, image) {
  if (src.gap > 11) return
  const [x, y, u, v] = src.points
  const canvas = $('#patch')
  const g = canvas.getContext('2d')
  if (!g) return
  g.clearRect(0, 0, 19, 19)
  g.imageSmoothingEnabled = false
  g.drawImage(image, Math.floor((x + u) / 2) - 9, Math.floor((y + v) / 2) - 9, 19, 19, 0, 0, 19, 19)
  $('#detail').hidden = false
}
function loadView(entry, src, announceLoad, ready) {
  const profile = rule + '-' + (layer ? width : 'full')
  figure.classList.toggle('changed', photo.dataset.profile !== profile)
  const token = ++rev
  const path = 'frames/' + entry.label + (layer ? '-' + width + '.png' : '.webp')
  const alt = layer
    ? 'Blade in turquoise, mask in red and any shared pixels in gold.'
    : 'A still of the countercut from ' +
      entry.az +
      ' degrees. Turn the camera or inspect the silhouettes.'
  clearTimeout(delay)
  $('#loading').hidden = true
  $('#retry').hidden = true
  $('#measure').setAttribute('hidden', '')
  $('#detail').hidden = true
  function loaded(image) {
    if (token !== rev) return
    clearTimeout(delay)
    if (photo.getAttribute('src') !== path) photo.src = path
    photo.dataset.profile = profile
    $('#azimuth').textContent = entry.az + '°'
    ready()
    photo.alt = alt
    photo.classList.toggle('mask', layer)
    $('#loading').hidden = true
    $('.legend').hidden = !layer
    if (layer && revealed) {
      marker(src)
      zoom(src, image)
    }
    figure.classList.remove('failed', 'changed')
    figure.setAttribute('aria-busy', 'false')
    if (announceLoad) announce(alt)
  }
  if (photo.getAttribute('src') === path && photo.complete && photo.naturalWidth) {
    loaded(photo)
    return
  }
  const image = new Image()
  figure.setAttribute('aria-busy', 'true')
  if (figure.classList.contains('changed')) {
    $('#azimuth').textContent = '…'
    $('#reading').textContent = 'Loading view…'
    $('#meaning').textContent = ''
  }
  delay = setTimeout(() => {
    if (token === rev) $('#loading').hidden = false
  }, 200)
  image.src = path
  image
    .decode()
    .then(() => loaded(image))
    .catch(() => {
      if (token !== rev) return
      clearTimeout(delay)
      $('#loading').hidden = true
      $('#retry').hidden = false
      figure.classList.add('failed')
      $('#reading').textContent = 'View unavailable'
      $('#meaning').textContent = ''
      $('#azimuth').textContent = '—'
      $('.legend').hidden = true
      figure.setAttribute('aria-busy', 'false')
    })
}
function show({ answer, save = true, focus = false, live = false } = {}) {
  const take = data[rule],
    entry = take.keys[index]
  const src = entry[width],
    hit = take.mm === 0
  camera.value = index
  const angle = entry.az + '°'
  camera.setAttribute('aria-valuetext', angle + ', view ' + (index + 1) + ' of ' + data.cameras.length)
  $('#previous').disabled = index === 0
  $('#next').disabled = index === data.cameras.length - 1
  $('#layers').setAttribute('aria-pressed', String(layer))
  press('density', width)
  press('rule', rule)
  choice.hidden = revealed
  result.hidden = !revealed
  $('#stamp').textContent = 'Point awarded · Tick ' + take.time
  const d = $('#distance')
  d.dataset.touch = hit ? 'yes' : 'no'
  d.textContent = hit ? 'Contact' : '114 mm clear'
  let detail = hit
    ? 'The blade reaches the mask at tick 211. The fitted rule waits two ticks longer.'
    : 'The first rule stops the blade against an invisible capsule around Ember. The steel is still 11.4 cm away.'
  if (answer === 'hit' || answer === 'miss') {
    detail = (hit === (answer === 'hit') ? 'You saw it. ' : 'A tricky angle. ') + detail
  }
  if (answer || !revealed || $('#verdict').dataset.rule !== rule) {
    $('#verdict').textContent = detail
    $('#verdict').dataset.rule = rule
  }
  function ready() {
    $('#reading').textContent = src.pixels
      ? src.pixels.toLocaleString('en-US') + (src.pixels === 1 ? ' shared pixel' : ' shared pixels')
      : src.gap.toFixed(1) + ' px apart'
    $('#meaning').textContent = src.pixels
      ? hit
        ? 'The two silhouettes overlap in this view.'
        : 'The silhouettes overlap. The surfaces are separated in depth.'
      : 'Distance between the nearest occupied pixel centres.'
    if (live && revealed) announce(d.textContent + '. ' + $('#reading').textContent + ' at ' + angle)
  }
  if (focus) d.focus({ preventScroll: true })
  if (save) state()
  loadView(entry, src, live && !revealed, ready)
}
function seek(value, live = false) {
  const n = Math.max(0, Math.min(data.cameras.length - 1, Math.round(value)))
  if (index !== n) {
    index = n
    show({ live })
  }
}
function connect() {
  if (q.get('layer') === 'masks') layer = true
  index = Math.max(0, data.cameras.indexOf(angle))
  $('.ticks').replaceChildren(...data.cameras.map(() => document.createElement('i')))
  camera.max = data.cameras.length - 1
  camera.oninput = () => seek(Number(camera.value))
  camera.onchange = () => {
    if (revealed) announce($('#reading').textContent)
  }
  $('#previous').onclick = () => seek(index - 1, true)
  $('#next').onclick = () => seek(index + 1, true)
  for (const button of $$('[data-preset]'))
    button.onclick = () => seek(Number(button.dataset.preset), true)
  for (const button of $$('[data-density]'))
    button.onclick = () => {
      width = Number(button.dataset.density)
      layer = true
      show({ live: true })
    }
  for (const button of $$('[data-rule]'))
    button.onclick = () => {
      rule = button.dataset.rule
      show({ live: true })
    }
  $('#layers').onclick = () => {
    layer = !layer
    show({ live: true })
  }
  $('#retry button').onclick = () => {
    camera.focus({ preventScroll: true })
    show({ live: true })
  }
  $('#other').onclick = () => {
    rule = rule === 'early' ? 'fit' : 'early'
    show({ focus: true })
  }
  for (const button of $$('[data-answer]'))
    button.onclick = () => {
      revealed = true
      show({ answer: button.dataset.answer, focus: true })
    }
  $('#resetCall').onclick = () => {
    rule = 'early'
    index = 0
    revealed = layer = false
    width = 960
    show({ live: true })
    camera.focus({ preventScroll: true })
  }
  let drag
  figure.addEventListener('pointerdown', (ev) => {
    if (ev.button || !ev.isPrimary || ev.target.closest('button')) return
    drag = { start: ev.clientX, index, id: ev.pointerId, scale: figure.clientWidth * 0.79 }
    figure.setPointerCapture(ev.pointerId)
  })
  figure.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== drag?.id) return
    seek(drag.index + ((ev.clientX - drag.start) / drag.scale) * (data.cameras.length - 1))
  })
  figure.addEventListener('lostpointercapture', () => {
    drag = null
  })
  figure.addEventListener('pointercancel', () => {
    drag = null
  })
  $('#thin').onclick = (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
    ev.preventDefault()
    rule = 'early'
    width = 960
    index = data.cameras.indexOf(50)
    layer = revealed = true
    show()
    $('#call').scrollIntoView()
    $('[data-density="320"]').focus({ preventScroll: true })
  }
  document.body.classList.add('ready')
  show({ save: false })
}
try {
  const res = await fetch('views.json')
  if (!res.ok) throw Error('Missing camera data')
  data = await res.json()
  connect()
} catch {
  document.body.classList.remove('ready')
  $('#fallback').hidden = false
}
