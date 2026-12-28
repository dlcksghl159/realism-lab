const $ = (s, parent = document) => parent.querySelector(s)
const $$ = (s, parent = document) => [...parent.querySelectorAll(s)]
const movie = $('video')
const query = new URLSearchParams(location.search)
function linkFrame(key, id, part) {
  const next = new URL(location.href)
  next.searchParams.set(key, String(id))
  next.hash = part
  history.replaceState(null, '', next)
}
function startingFrame(key, rows, fallback) {
  const n = rows.findIndex((r) => String(r.i) === query.get(key))
  return n === -1 ? fallback : n
}
const error = (text) => ($('#failure').textContent = text)
const url = (key, n) => 'media/route/pairs/' + key + '-' + n + '.webp'
const rect = (a, tint) => {
  const [x, y, r, b] = a
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    (r - x) +
    '" height="' +
    (b - y) +
    '" stroke="#111" stroke-width="5" fill="none"/>' +
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    (r - x) +
    '" height="' +
    (b - y) +
    '" stroke="' +
    tint +
    '" stroke-width="2.5" fill="none"/>'
  )
}
const hit = (p, q) =>
  Math.max(p[0], q[0]) < Math.min(p[2], q[2]) && Math.max(p[1], q[1]) < Math.min(p[3], q[3])
const onPause = new Set()
let seek = 0,
  buffer
function resetMotion(exception) {
  if (exception !== movie) {
    seek++
    movie.pause()
    $('#movieStatus').textContent = ''
  }
  for (const f of onPause) if (f !== exception) f()
}
movie.addEventListener('play', () => resetMotion(movie))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetMotion()
})

// A static server without byte ranges can return the full movie but expose a
// zero-length seekable interval. Fall back to a complete local buffer on demand.
async function bufferedMovie() {
  const src = $('source', movie).src
  const response = await fetch(src)
  if (!response.ok) throw Error('Movie unavailable')
  return URL.createObjectURL(await response.blob())
}
for (const link of $$('[data-at]'))
  link.onclick = async () => {
    const status = $('#movieStatus')
    const id = ++seek
    const t = Number(link.dataset.at)
    try {
      resetMotion(movie)
      status.textContent = ''
      if (!buffer) {
        movie.currentTime = t
        await movie.play()
        if (id !== seek) return
        if (movie.seekable.length && movie.seekable.end(movie.seekable.length - 1) >= t) {
          if (Math.abs(movie.currentTime - t) > 0.3) movie.currentTime = t
          return
        }
        movie.pause()
        buffer = bufferedMovie().catch((e) => {
          buffer = null
          throw e
        })
      }
      status.textContent = 'Opening this run…'
      const clip = await buffer
      if (id !== seek) return
      if (movie.src !== clip) movie.src = clip
      movie.currentTime = t
      await movie.play()
      if (id === seek) status.textContent = ''
    } catch (e) {
      if (id === seek && e.name !== 'AbortError')
        status.textContent = 'Use the video controls or open the MP4 directly.'
    }
  }
let clearLabel
$('#copy').onclick = async () => {
  const copy = $('#copy')
  const body = $('.prompt p')
  try {
    await navigator.clipboard.writeText(body.textContent.trim().replace(/\s+/g, ' '))
    copy.textContent = 'Copied'
  } catch {
    const selection = getSelection()
    const range = document.createRange()
    range.selectNodeContents(body)
    selection.removeAllRanges()
    selection.addRange(range)
    copy.textContent = 'Text selected'
  }
  clearTimeout(clearLabel)
  clearLabel = setTimeout(() => (copy.textContent = 'Copy prompt'), 2400)
}

// One combined WebP for both sides. Commit its image, caption, bounds and
// scrubber position together, even when completed requests arrive out of order.
async function decode(src) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
function show(root, pic) {
  root.style.setProperty('--image', 'url("' + pic.src + '")')
}
function icon(which) {
  return '<svg aria-hidden="true"><use href="#' + which + '"/></svg>'
}
function viewer(key, rows) {
  const root = $('#' + key)
  const pan = key === 'pan'
  const start = pan ? 78 : 134,
    rate = pan ? 55 : 30
  const initial = rows.findIndex((r) => r.i === start)
  const dims = pan ? [1288, 800] : [1248, 702]
  const title = pan ? 'Camera' : 'Waypoint'
  const sides = ['before', 'after']
  const captions = pan
    ? ['Original collision boxes', 'With surface coverage']
    : ['Projected guide', 'With space reserved']
  const small = matchMedia('(max-width: 700px)')
  const picture = (_, i) =>
    '<figure class="framebox ' +
    sides[i] +
    '">' +
    '<div class="picture" role="img"><svg aria-hidden="true" viewBox="0 0 ' +
    dims.join(' ') +
    '"></svg></div>' +
    '<figcaption class="readout"><strong>' +
    captions[i] +
    '</strong><span></span></figcaption></figure>'
  root.innerHTML =
    '<div class="modes"><div class="choices" role="group" aria-label="' +
    title +
    ' views">' +
    ['Before', 'Both', 'After']
      .map((k) => '<button data-mode="' + k.toLowerCase() + '">' + k + '</button>')
      .join('') +
    '</div>' +
    '<label class="overlay"><input type="checkbox" ' +
    (pan ? 'checked' : '') +
    '>' +
    (pan ? 'Show rays' : 'Bounds') +
    '</label></div>' +
    '<div class="pair">' +
    sides.map(picture).join('') +
    '</div>' +
    '<div class="controls"><div class="transport"><button aria-label="Previous frame">' +
    icon('step') +
    '</button>' +
    '<button class="loop" aria-label="Play in slow motion">' +
    icon('watch') +
    '</button>' +
    '<button aria-label="Next frame">' +
    icon('step') +
    '</button></div>' +
    '<div class="track"><input aria-label="' +
    title +
    ' frame" type="range" min="' +
    rows[0].i +
    '" max="' +
    rows.at(-1).i +
    '" value="' +
    start +
    '"><output></output></div>' +
    '<button class="rewind" aria-label="Reset to frame ' +
    start +
    '">Reset</button></div>' +
    '<p class="status" role="status"></p>'
  root.style.setProperty('--ratio', dims.join('/'))
  let chosen = false
  function mode(value) {
    root.dataset.mode = value
    for (const b of $$('.choices button', root))
      b.setAttribute('aria-pressed', String(b.dataset.mode === value))
  }
  function auto() {
    if (!chosen) mode(small.matches ? 'before' : 'both')
  }
  small.addEventListener('change', auto)
  auto()
  for (const b of $$('.choices button', root))
    b.onclick = () => {
      chosen = true
      mode(b.dataset.mode)
    }
  const overlay = $('.overlay input', root)
  overlay.onchange = () => root.classList.toggle('detail', overlay.checked)
  overlay.onchange()
  const [back, loop, next] = $$('.transport button', root)
  const slider = $('.track input', root)
  const info = $('output', root),
    status = $('.status', root)
  const frames = $$('.framebox', root)
  const cache = new Map()
  function get(index) {
    if (!cache.has(index)) {
      const promise = decode(url(key, rows[index].i)).catch((e) => {
        cache.delete(index)
        throw e
      })
      cache.set(index, promise)
    }
    return cache.get(index)
  }
  let live = -1,
    requested = initial,
    sequence = 0,
    running = false,
    timer
  function pause() {
    running = false
    clearTimeout(timer)
    $('use', loop).setAttribute('href', '#watch')
    loop.setAttribute('aria-label', 'Play in slow motion')
  }
  onPause.add(pause)
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((items) => {
      if (!items[0].isIntersecting) pause()
    })
    observer.observe(root)
  }
  function paint(frame, r, which) {
    const data = r[which]
    const readout = $('.readout span', frame)
    const pic = $('.picture', frame)
    const svg = $('svg', pic)
    let message, fail, shapes
    if (pan) {
      const n = [...data.m].filter((k) => k === '1').length
      fail = n > 0 || data.line
      message =
        n + ' / 35 hit · center ' + (data.line ? 'blocked' : 'clear') + ' · ' + data.d.toFixed(2) + ' m'
      shapes = [...data.m]
        .map((v, i) => {
          // Edge samples are inset slightly for visibility.
          const x = 15 + ((i % 7) * (dims[0] - 30)) / 6,
            y = 15 + (Math.floor(i / 7) * (dims[1] - 30)) / 4
          const bad = v === '1'
          return (
            '<circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="' +
            (bad ? 11 : 7) +
            '" fill="' +
            (bad ? '#ff6f3b' : '#eefefa') +
            '" stroke="#122020" stroke-width="3"/>' +
            (bad
              ? '<path stroke="#152121" stroke-width="3" d="M' +
                (x - 5) +
                ' ' +
                (y - 5) +
                'l10 10m-10 0 10-10"/>'
              : '')
          )
        })
        .join('')
    } else {
      const [plate, arrow] = data || []
      const a = !!plate && hit(r.player, plate),
        b = !!arrow && hit(r.player, arrow)
      fail = a || b
      message = !data
        ? 'Guide hidden'
        : a && b
          ? 'Both boxes overlap'
          : a
            ? 'Plate box overlaps'
            : b
              ? 'Arrow box overlaps'
              : 'Bounds clear'
      shapes =
        rect(r.player, '#7ffff0') +
        (data ? data.map((p, i) => rect(p, (i ? b : a) ? '#ff6636' : '#ffde62')).join('') : '')
    }
    readout.className = fail ? 'warn' : 'clear'
    readout.textContent = message
    svg.innerHTML = shapes
    const scene = pan
      ? 'View past the loading station toward the courier.'
      : 'The courier jumps a conveyor with the package on its back.'
    pic.setAttribute('aria-label', scene + ' ' + message)
  }
  const prefetch = (i) => {
    if (i >= 0 && i < rows.length && !navigator.connection?.saveData) get(i).catch(() => {})
  }
  async function go(index, warm = false) {
    const n = ++sequence
    requested = Math.max(0, Math.min(rows.length - 1, index))
    const r = rows[requested]
    slider.value = r.i
    root.setAttribute('aria-busy', 'true')
    let image
    try {
      image = await get(requested)
      if (image.naturalWidth !== dims[0] || image.naturalHeight !== dims[1] * 2)
        throw Error('Unexpected frame')
    } catch {
      if (n !== sequence) return
      pause()
      root.setAttribute('aria-busy', 'false')
      status.textContent = 'Frame unavailable. Move the slider to retry.'
      if (live >= 0) slider.value = rows[live].i
      return
    }
    if (n !== sequence) return
    status.textContent = ''
    show(root, image)
    live = requested
    for (let i = 0; i < 2; i++) paint(frames[i], r, sides[i])
    const seconds = (r.i / rate).toFixed(3) + ' s'
    info.innerHTML = 'Frame ' + r.i + '<small>' + seconds + '</small>'
    slider.setAttribute('aria-valuetext', 'Frame ' + r.i + ' at ' + seconds)
    root.dataset.frame = r.i
    root.setAttribute('aria-busy', 'false')
    back.disabled = live === 0
    next.disabled = live === rows.length - 1
    if (warm) {
      prefetch(live + 1)
      prefetch(live - 1)
    }
    if (running) {
      prefetch(live + 2)
      timer = setTimeout(() => go((live + 1) % rows.length, true), 160)
    }
  }
  function manual(i) {
    pause()
    linkFrame(key, rows[Math.max(0, Math.min(i, rows.length - 1))].i, pan ? 'camera' : 'marker')
    go(i, true)
  }
  slider.oninput = () => manual(slider.valueAsNumber - rows[0].i)
  back.onclick = () => manual(requested - 1)
  next.onclick = () => manual(requested + 1)
  $('.rewind', root).onclick = () => manual(initial)
  loop.onclick = () => {
    if (running) {
      pause()
      linkFrame(key, rows[requested].i, pan ? 'camera' : 'marker')
      return
    }
    resetMotion(pause)
    running = true
    $('use', loop).setAttribute('href', '#halt')
    loop.setAttribute('aria-label', 'Pause playback')
    go((requested + 1) % rows.length, true)
  }
  return go(startingFrame(key, rows, initial))
}

// These two fixed crops use independent cargo and browser guide layers.
// The low byte is the green channel, bit eight is the parcel silhouette.
async function showLoupe() {
  const box = $('#loupe')
  if (query.get('mark') === '130' || location.hash === '#loupe') box.open = true
  const src = await fetch('media/route/loupe.json')
  if (!src.ok) throw Error()
  const clips = await src.json()
  const level = $('#cutoff', box)
  const steps = $$('[data-threshold]', box)
  const tiles = $$('canvas', box).map((el) => {
    const ctx = el.getContext('2d')
    const n = el.dataset.clip
    const pixels = clips[n].pixels
    if (pixels.length !== 32 * 24) throw Error()
    const count = $('b', el.parentElement)
    return (min) => {
      let shared = 0
      for (const [i, x] of pixels.entries()) {
        const parcel = x >= 256,
          arrow = (x & 255) >= min
        const hit = parcel && arrow
        shared += Number(hit)
        ctx.fillStyle = hit ? '#ff713d' : parcel ? '#44b7bd' : arrow ? '#fff6d5' : '#111a1d'
        const a = (i % 32) * 10,
          b = Math.floor(i / 32) * 10
        ctx.fillRect(a, b, 10, 10)
        ctx.fillStyle = '#111a1d'
        ctx.fillRect(a, b, 1, 10)
        ctx.fillRect(a, b, 10, 1)
        if (hit) ctx.fillRect(a + 4, b + 4, 3, 3)
      }
      count.textContent = shared + ' shared ' + (shared === 1 ? 'pixel' : 'pixels')
      el.setAttribute(
        'aria-label',
        'Frame ' + n + '. ' + count.textContent + ' between the arrow and parcel.',
      )
    }
  })
  function apply() {
    const v = level.valueAsNumber
    for (const draw of tiles) draw(v)
    $('#level', box).textContent = v + ' / 255'
    for (const el of steps) el.setAttribute('aria-pressed', String(+el.dataset.threshold === v))
  }
  level.oninput = apply
  for (const el of steps)
    el.onclick = () => {
      level.value = el.dataset.threshold
      apply()
    }
  apply()
  $('.zooms', box).hidden = false
}
showLoupe().catch(() => {
  $('#zoomError').textContent = 'The enlarged pixel samples could not load.'
})

function lights(rows) {
  const root = $('#illumination'),
    box = $('#wipe'),
    slider = $('#wipe input')
  const stops = $$('.stops button'),
    splits = $$('[data-split]')
  const notes = [
    'Collect at bay 01',
    'Load the parcel',
    'Choose a route',
    'Cross the belt',
    'Enter gate C',
    'Deliver to bay 02',
  ]
  const state = $('#where')
  const photos = new Map()
  let seq = 0
  async function select(n) {
    const id = ++seq
    root.setAttribute('aria-busy', 'true')
    try {
      if (!photos.has(n)) photos.set(n, decode(url('light', rows[n].i)))
      const image = await photos.get(n)
      if (id !== seq) return
      show(box, image)
      stops.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)))
      state.textContent = 'Frame ' + rows[n].i
      $('.surface', box).setAttribute(
        'aria-label',
        notes[n] + '. Flat fill on the left and local light on the right.',
      )
      root.dataset.frame = rows[n].i
      root.classList.add('ready')
    } catch {
      photos.delete(n)
      if (id === seq) state.textContent = 'Try another view.'
    } finally {
      if (id === seq) root.setAttribute('aria-busy', 'false')
    }
  }
  function update() {
    box.style.setProperty('--x', slider.value + '%')
    $('.left', box).hidden = slider.valueAsNumber < 22
    $('.right', box).hidden = slider.valueAsNumber > 78
    slider.setAttribute(
      'aria-valuetext',
      slider.value + '% flat fill, ' + (100 - slider.valueAsNumber) + '% local light',
    )
    for (const b of splits) b.setAttribute('aria-pressed', String(b.dataset.split === slider.value))
  }
  slider.oninput = update
  for (const b of splits)
    b.onclick = () => {
      slider.value = b.dataset.split
      update()
    }
  stops.forEach(
    (b, n) =>
      (b.onclick = () => {
        linkFrame('light', rows[n].i, 'light')
        select(n)
      }),
  )
  update()
  return select(startingFrame('light', rows, 0))
}
try {
  const src = await fetch('media/route/frames.json')
  if (!src.ok) throw Error('No frame data')
  const data = await src.json()
  await Promise.all([viewer('pan', data.pan), viewer('mark', data.mark), lights(data.light)])
} catch {
  error('Frame data unavailable. Reload to retry, or use the links to the studies below.')
}
