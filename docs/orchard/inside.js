const pairs = {
  title: [
    'Eight layers',
    'From the ground up',
    'Start at the bridge. Follow the light up the wheels and into the brass dome. Eight settings change together here. Pick a close-up to try one at a time.',
    'A green steam engine crosses an iron bridge next to a watermill.',
    'film',
    'orchard',
  ],
  contact: [
    'Contact shadows',
    'Moving shade',
    'Look between the sleepers below the engine. A small field of shade moves with each wagon, even where the track is already out of the sun.',
    'Two red wheels and a metal connecting rod above a line of wooden sleepers.',
    'occlusion',
    'ride',
  ],
  shade: [
    'Sun shadows',
    'Direct light',
    'Look at the grass to the right of the fruit stand. The edge of the canopy and even the two thin supports leave a mark.',
    'A striped market stall with crates of apples in a meadow.',
    'reflection',
    'market',
  ],
  current: [
    'Water reflections',
    'Planar mirror',
    'Find the wheels in the stream. A second camera looks back across the surface. The water distorts its image and mixes it with the colour of the riverbed.',
    'A steam engine crosses a stream between grassy banks.',
    'reflection',
    'bridge',
  ],
  room: [
    'Workshop light',
    'Room and reflections',
    'Watch the edge of the cab roof, then the gold trim. The same workshop that fills the space behind the model also sends light back from the metal.',
    'The green cab of engine No. 27 in front of the station.',
    'probe',
    'brass',
  ],
  mill: [
    'Shared shade',
    'Ambient occlusion',
    'Look where the mill meets the ground. Baking shade with the whole set in place also affects how the material weathers in crevices.',
    'A brick mill with a timber wheel at the edge of the bank.',
    'earth',
    'mill',
  ],
}
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s))
const plate = $('#plate'),
  layers = $('#layers'),
  changes = $('#changes'),
  wipe = $('#wipe'),
  enlarge = $('#enlarge')
const dialog = $('dialog'),
  scroll = $('.scroll'),
  copy = $('#copy'),
  mag = $('#mag'),
  reveal = $('#reveal')
const subject = $('#subject'),
  report = $('#report'),
  legend = $('#legend')
const cards = all('[data-view]'),
  buttons = all('[data-split]')
const base = 'https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/'
let name,
  serial = 0,
  prints,
  split = 80,
  mask = false,
  heat
const format = (n) => n.toLocaleString('en-US')
function read() {
  const q = new URL(location).searchParams
  const value = q.get('split') ?? ''
  return {
    key: Object.hasOwn(pairs, q.get('view')) ? q.get('view') : 'title',
    cut: /^\d{1,3}$/.test(value)
      ? Math.min(Number(value), 100)
      : q.has('view') && q.get('view') !== 'title'
        ? 50
        : 80,
    mark: q.get('mask') === '1',
  }
}
function remember(push = false) {
  const url = new URL(location)
  url.searchParams.set('view', name)
  url.searchParams.set('split', split)
  if (mask) url.searchParams.set('mask', '1')
  else url.searchParams.delete('mask')
  if (url.hash && url.hash !== '#compare') url.hash = ''
  history[push ? 'pushState' : 'replaceState']({}, '', url)
}
function decode(key, side) {
  const img = new Image()
  img.alt = ''
  img.className = side
  img.decoding = 'sync'
  img.draggable = false
  img.src = 'frames/' + key + '-' + side + '.webp'
  return img.decode().then(() => {
    if (img.naturalWidth !== 1600 || img.naturalHeight !== 900) throw Error('Wrong frame size')
    return img
  })
}
function markPixels([off, on]) {
  const map = document.createElement('canvas')
  const w = (map.width = 1600),
    h = (map.height = 900)
  const ctx = map.getContext('2d', { alpha: false, willReadFrequently: true })
  function pixels(img) {
    ctx.drawImage(img, 0, 0)
    return ctx.getImageData(0, 0, w, h)
  }
  const a = pixels(off).data,
    b = pixels(on),
    out = b.data
  let n = 0
  for (let i = 0; i < out.length; i += 4) {
    const l = out[i] * 0.21 + out[i + 1] * 0.72 + out[i + 2] * 0.07
    const peak = Math.max(
      Math.abs(out[i] - a[i]),
      Math.abs(out[i + 1] - a[i + 1]),
      Math.abs(out[i + 2] - a[i + 2]),
    )
    if (peak >= 8) {
      n++
      out[i] = 254
      out[i + 1] = 159 + l * 0.29
      out[i + 2] = 55 + l * 0.11
    } else {
      out[i] = 7 + 0.24 * l
      out[i + 1] = 27 + 0.27 * l
      out[i + 2] = 34 + 0.32 * l
    }
  }
  ctx.putImageData(b, 0, 0)
  return { map, n }
}
function cut(percent, force = false) {
  split = Number(percent)
  const pos = split + '%'
  for (const input of [wipe, reveal]) {
    input.value = String(split)
    input.setAttribute('aria-valuetext', split + '% on, ' + (100 - split) + '% off')
  }
  plate.style.setProperty('--split', pos)
  plate.classList.toggle('slot-start', split === 0)
  plate.classList.toggle('slot-end', split === 100)
  plate.querySelector('.left').hidden = split < 19
  plate.querySelector('.right').hidden = split > 81
  const state = split === 0 || split === 100 ? split : 50
  buttons.forEach((el) =>
    el.setAttribute(
      'aria-pressed',
      String((!mask || el.closest('dialog') !== null) && Number(el.dataset.split) === state),
    ),
  )
  if (dialog.open || force) syncCopy()
}
function paint() {
  if (!prints) return
  if (mask && !heat) {
    try {
      heat = markPixels(prints)
    } catch {
      mask = false
      remember()
      report.textContent = $('#how').textContent =
        'Unable to read individual pixels here. The split view is still available.'
    }
  }
  if (mask) {
    const count = heat.n
    legend.textContent = `Gold marks ${((100 * count) / (1600 * 900)).toFixed(1)}% of the frame (${format(count)} pixels). At least one colour channel changed by 8 or more.`
    layers.replaceChildren(heat.map)
    report.textContent = legend.textContent
  } else {
    layers.replaceChildren(...prints)
  }
  legend.hidden = !mask
  $('#how').hidden = mask
  plate.classList.toggle('mask', mask)
  changes.setAttribute('aria-pressed', String(mask))
  wipe.hidden = mask
  cut(split)
}
function busy(b) {
  plate.setAttribute('aria-busy', String(b))
  ;[changes, enlarge, wipe, ...buttons].forEach((el) => (el.disabled = b))
}
async function show({ key, cut: value, mark }, push = false) {
  const run = ++serial
  if (dialog.open) dialog.close()
  ;[name, split, mask] = [key, value, mark]
  prints = heat = null
  if (push) remember(true)
  busy(true)
  $('#loading').hidden = false
  $('#failure').hidden = true
  $('#legend').hidden = true
  $('#how').hidden = false
  $('#how').textContent = 'Drag the line or use the arrow keys. The left side has the effect on.'
  layers.replaceChildren()
  document.body.removeAttribute('data-ready')
  const [head, sub, story, alt, source, stop] = pairs[key]
  $('#number').textContent = '0' + (Object.keys(pairs).indexOf(key) + 1) + ' / 06   ' + sub
  subject.textContent = head
  $('#note').textContent = story
  $('#tour').href = '../line/?tour=' + stop
  $('#method').href = base + source + '.md'
  layers.setAttribute('aria-label', alt + ' ' + story)
  for (const card of cards) {
    if (card.dataset.view === key) card.setAttribute('aria-current', 'true')
    else card.removeAttribute('aria-current')
  }
  try {
    const loaded = await Promise.all(['off', 'on'].map((side) => decode(key, side)))
    if (run !== serial) return
    prints = loaded
    report.textContent = head + '. ' + story
    paint()
    busy(false)
    $('#loading').hidden = true
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    if (serial === run) document.body.dataset.ready = key
  } catch {
    if (run !== serial) return
    $('#loading').hidden = true
    $('#failure').hidden = false
    $('#message').textContent = 'Could not load both images for ' + head + '.'
    plate.setAttribute('aria-busy', 'false')
  }
}
$('#retry').onclick = async () => {
  await show(read())
  if (prints) (mask ? changes : wipe).focus()
  else $('#retry').focus()
}
cards.forEach((card) =>
  card.addEventListener('click', (event) => {
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    if (name !== card.dataset.view || !prints)
      show(
        {
          key: card.dataset.view,
          cut: new URL(location).searchParams.has('split') ? split : 50,
          mark: mask,
        },
        true,
      )
  }),
)
window.addEventListener('popstate', () => {
  const next = read()
  if (prints && next.key === name && next.cut === split && next.mark === mask) return
  show(next)
})
wipe.oninput = () => {
  cut(wipe.value)
  remember()
}
buttons.forEach(
  (el) =>
    (el.onclick = () => {
      if (mask) {
        mask = false
        paint()
      }
      cut(el.dataset.split)
      remember()
    }),
)
changes.onclick = () => {
  mask = !mask
  paint()
  remember()
}
function syncCopy() {
  if (!dialog.open) return
  const width = copy.clientWidth
  const x = scroll.scrollLeft + Math.min(width, scroll.clientWidth) * (split / 100)
  const point = Math.max(0, Math.min(x, width))
  copy.style.setProperty('--split', point + 'px')
  $('.scroll .blade').hidden = mask || split === 0 || split === 100
}
let centre = [0.5, 0.5]
function scale() {
  const factor = Number(mag.value)
  const [u, v] = centre
  const w = Math.min(scroll.clientWidth, (scroll.clientHeight * 16) / 9) * factor
  copy.style.width = w + 'px'
  scroll.scrollLeft = u * w - scroll.clientWidth * 0.5
  scroll.scrollTop = v * ((w * 9) / 16) - scroll.clientHeight * 0.5
  mag.setAttribute('aria-valuetext', factor + ' times')
  syncCopy()
}
scroll.addEventListener('scroll', () => {
  if (!dialog.open) return
  centre = [
    scroll.scrollWidth === scroll.clientWidth
      ? 0.5
      : (scroll.scrollLeft + scroll.clientWidth * 0.5) / copy.clientWidth,
    scroll.scrollHeight === scroll.clientHeight
      ? 0.5
      : (scroll.scrollTop + scroll.clientHeight * 0.5) / copy.clientHeight,
  ]
  syncCopy()
})
mag.oninput = scale
new ResizeObserver(() => {
  if (dialog.open) scale()
}).observe(scroll)
enlarge.onclick = () => {
  const label = subject.textContent
  $('#bigtitle').textContent = label + (mask ? ' · Changes' : '')
  $('.scroll').setAttribute(
    'aria-label',
    label + ', scroll to pan. ' + layers.getAttribute('aria-label'),
  )
  copy.replaceChildren(...prints.map((im) => im.cloneNode()))
  if (mask) {
    const map = heat.map.cloneNode()
    map.getContext('2d').drawImage(heat.map, 0, 0)
    copy.append(map)
  }
  const bar = document.createElement('span')
  bar.className = 'blade'
  copy.append(bar)
  reveal.hidden = $('.bar .group').hidden = mask
  $('dialog .hint').textContent =
    'Scroll to pan a magnified image.' +
    (mask ? ' Gold marks changed pixels.' : ' The lower slider moves the dividing line.')
  centre = [0.5, 0.5]
  mag.value = '1'
  dialog.showModal()
  scale()
  cut(split)
}
reveal.oninput = () => {
  cut(reveal.value)
  remember()
}
$('#dismiss').onclick = () => dialog.close()
dialog.addEventListener('close', () => {
  if (dialog.open) return
  copy.replaceChildren()
  if (!enlarge.disabled) enlarge.focus({ preventScroll: true })
})
show(read())
const film = $('video'),
  chapters = all('[data-at]'),
  notice = $('#video-status')
const cc = $('#captions')
const track = $('video track')
const captionMode = () => {
  const on = track.track?.mode === 'showing'
  cc.setAttribute('aria-pressed', String(on))
  cc.querySelector('span').textContent = on ? 'On' : 'Off'
}
if (track.track && film.textTracks && track.readyState !== 3) {
  cc.hidden = false
  cc.onclick = () => {
    track.track.mode = track.track.mode === 'showing' ? 'disabled' : 'showing'
    captionMode()
  }
  film.textTracks.addEventListener('change', captionMode)
  track.addEventListener('error', () => {
    cc.hidden = true
    notice.textContent = 'The captions could not load. Read the transcript below.'
  })
  captionMode()
}
let jump = 0
for (const chapter of chapters) {
  chapter.addEventListener('click', async (event) => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const id = ++jump
    notice.textContent = ''
    film.scrollIntoView({ block: 'nearest' })
    film.focus({ preventScroll: true })
    try {
      if (film.error) film.load()
      film.currentTime = Number(chapter.dataset.at)
      await film.play()
    } catch {
      if (id === jump)
        notice.textContent = film.error
          ? 'Video unavailable. Try the 1080p download or read the transcript below.'
          : 'Use the player controls to start the film.'
    }
  })
}
film.addEventListener('playing', () => (notice.textContent = ''))
film.addEventListener(
  'error',
  () => (notice.textContent = 'Video unavailable. Try the 1080p download or read the transcript below.'),
)
film.addEventListener('timeupdate', () => {
  const now = chapters
    .filter((chapter) => Number(chapter.dataset.at) <= film.currentTime + 0.0005)
    .at(-1)
  chapters.forEach((el) => {
    if (el === now) el.setAttribute('aria-current', 'true')
    else el.removeAttribute('aria-current')
  })
})

// Wrong actions and misses from studies/line/targets.json. Deliberate blanks excluded.
const rules = [
  ['track', 15933, 66114, 'Whole track'],
  ['lead', 5577, 166352, 'Nearby wagon with a clear lead'],
  ['proxy', 220, 519020, 'Small target only'],
]
const weight = $('#weight')
function score() {
  const price = Number(weight.value)
  const rows = rules
    .map(([key, wrong, miss, title]) => ({
      row: $('[data-rule="' + key + '"]'),
      title,
      total: miss + wrong * price,
    }))
    .sort((a, b) => a.total - b.total)
  const unit = format(price) + (price === 1 ? ' tap' : ' taps')
  $('#price').textContent = unit
  weight.setAttribute('aria-valuetext', unit)
  for (const { row, total } of rows) {
    row.style.setProperty('--cost', (100 * total) / 525000 + '%')
    row.querySelector('b').textContent = format(total)
    row.classList.toggle('best', total === rows[0].total)
  }
  $('#answer').textContent =
    rows[0].title +
    ' costs ' +
    format(rows[1].total - rows[0].total) +
    ' fewer taps than the next option.'
}
score()
weight.oninput = score
window.addEventListener('pageshow', score)
