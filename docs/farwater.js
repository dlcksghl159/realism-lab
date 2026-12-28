const $ = (q) => document.querySelector(q)
const $$ = (q) => [...document.querySelectorAll(q)]
const media = 'media/harbor/'
const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/'
const address = new URL(location.href)
const choose = (name, value) => {
  for (const el of $$('[data-' + name + ']'))
    el.setAttribute('aria-pressed', String(el.dataset[name] === value))
}
function remember(section, values) {
  const url = new URL(location.href)
  for (const [key, value] of Object.entries(values)) url.searchParams.set(key, String(value))
  url.hash = section
  history.replaceState(null, '', url)
}

// The cinematic camera and the following camera share a 60 Hz input log.
const reels = { film: [$('#movie'), 792, 25.6, 'farwater'], run: [$('#game'), 56, 326 / 30, 'crossing'] }
let camera = 'film'
const player = () => reels[camera][0]
const status = $('#movieStatus')
const poster = $('#posterPlay')
function present() {
  poster.hidden = player().controls
  poster.setAttribute('aria-label', camera === 'film' ? 'Play short film' : 'Play gameplay video')
}
for (const [video] of Object.values(reels)) video.controls = false
poster.onclick = () => {
  player().controls = true
  present()
  player()
    .play()
    .catch(() => {
      status.textContent = 'Use the video controls or open the MP4.'
    })
}
present()
// Some local static servers return the full file for a byte-range request.
// Ask for the clip only when it is chosen, then retain one seekable object URL.
let generation = 0
const buffers = new Map()
async function seek(name, tick, start) {
  const [el, lead, duration] = reels[name]
  const time = Math.max(0, Math.min(duration - 1 / 30, (tick + lead) / 60))
  const token = ++generation
  status.textContent = ''
  el.controls = true
  present()
  el.preload = 'auto'
  const active = () => token === generation && el === player()
  const fallback = 'Use the video controls or open the MP4.'
  const play = () => {
    if (start)
      el.play().catch(() => {
        if (active()) status.textContent = fallback
      })
  }
  let retried = false,
    repeated = false
  const retry = async () => {
    if (!active() || retried || el.currentSrc.startsWith('blob:')) return
    retried = true
    el.pause()
    status.textContent = 'Loading the clip for precise seeking…'
    if (!buffers.has(name)) {
      const response = fetch(el.querySelector('source').src, { cache: 'no-store' })
        .then((r) => {
          if (!r.ok) throw Error('Video unavailable')
          return r.blob()
        })
        .then((blob) => URL.createObjectURL(blob))
      buffers.set(name, response)
    }
    try {
      const src = await buffers.get(name)
      if (!active()) return
      const mode = el.textTracks[0]?.mode
      el.addEventListener(
        'loadedmetadata',
        () => {
          if (!active()) return
          status.textContent = ''
          if (el.textTracks.length && mode) el.textTracks[0].mode = mode
          setTime()
        },
        { once: true },
      )
      el.src = src
      el.load()
    } catch {
      buffers.delete(name)
      if (active()) status.textContent = fallback
    }
  }
  function setTime() {
    if (!active()) return
    if (
      time > 0.01 &&
      !el.currentSrc.startsWith('blob:') &&
      (!el.seekable.length || el.seekable.end(el.seekable.length - 1) < time)
    ) {
      retry()
      return
    }
    // Some decoders report the requested time at seeked but start from zero
    // on the next presentation. Check the clock once it has settled.
    const verify = () => {
      if (!active() || el.seeking || time - el.currentTime < 0.75) return
      if (repeated) return retry()
      repeated = true
      try {
        setTime()
      } catch {
        status.textContent = fallback
      }
    }
    el.addEventListener('seeked', () => setTimeout(verify, 135), { once: true })
    try {
      el.currentTime = time
      play()
    } catch {
      retry()
    }
  }
  // Finish an in-flight camera switch before seeking to a chapter.
  if (el.seeking) {
    let scheduled = true
    const move = () => {
      if (!scheduled) return
      scheduled = false
      setTime()
    }
    el.addEventListener('seeked', move, { once: true })
    setTimeout(move, 650)
  } else if (el.readyState >= 1) setTime()
  else {
    el.addEventListener('loadedmetadata', setTime, { once: true })
    el.load()
  }
}
function switchTo(name, sync = true) {
  if (name === camera) return
  const from = player(),
    seconds = from.currentTime
  const active = !from.paused && !from.ended
  const caption = from.textTracks[0]?.mode === 'showing'
  const at = 60 * seconds - reels[camera][1]
  const started = seconds > 0.01 || active
  from.pause()
  from.hidden = true
  generation++
  camera = name
  const next = player()
  next.hidden = false
  present()
  next.muted = from.muted
  if (next.textTracks.length) next.textTracks[0].mode = caption ? 'showing' : 'disabled'
  choose('reel', camera)
  $('#download').href = media + reels[camera][3] + '.mp4'
  status.textContent = ''
  if (sync && started) seek(name, at, active)
}
for (const button of $$('[data-reel]'))
  button.onclick = () => {
    switchTo(button.dataset.reel)
    remember(camera, {})
  }
for (const button of $$('[data-tick]'))
  button.onclick = () => seek(camera, Number(button.dataset.tick), true)
if (location.hash === '#run') switchTo('run', false)
for (const [video] of Object.values(reels)) {
  video.addEventListener('playing', () => {
    video.controls = true
    present()
    status.textContent = ''
  })
  video.addEventListener('error', () => {
    if (video === player()) status.textContent = 'Playback unavailable. Try the MP4 download.'
  })
}

const cases = {
  reflection: [
    'Distant scene',
    'Mirror pass',
    'Where is the reflection?',
    'Watch the red stripe below the float. A second camera renders the pier and buoy from below the water plane. The same waves distort both views.',
    'Tilt the camera. Look for submerged hardware leaking through the mirror, then time the extra pass on your target device.',
    'Only distant scenery appears on the water.',
    'A buoy and a pier reflect in the lake.',
    'studies/docks/water.md',
    'Read the mirror test',
  ],
  shore: [
    'Simple shapes',
    'Shore map',
    'Does the water touch the pier?',
    'Look under the crane and along the right pier. B combines a baked map of the static shoreline with the positions of the boat, rotor and buoys. Foam, shadow and darkening change together.',
    'Sail past the edge at a low angle. Keep moving objects out of the static map. A single baked water level will drift out of place with a large tide.',
    'Broad white rings surround the crane and pier.',
    'Foam breaks up near the structure and a shadow falls into the lake.',
    'examples/harbor/shaders/lake.gdshader',
    'Read the water shader',
  ],
  sun: [
    'Sky light',
    'Sky and sun',
    'What shapes the suit?',
    'Watch the helmet rim, pack and crane counterweight. Both frames have the same sky and exposure. Turning on the directional light also turns on its shadows.',
    'Inspect the reflective tape and painted steel at game size. Check the brightest highlights for clipping before raising the exposure on the shaded side.',
    'The pack is lit by a soft sky.',
    'Low sunlight catches the yellow suit and steel crane.',
    'examples/harbor/src/world.gd',
    'Open the light rig',
  ],
  trees: [
    'Bare banks',
    'Conifers',
    'What makes the shore feel far away?',
    'Trees give a familiar scale to the roof and distant slope. This view turns the whole tree batch off and on. Rocks and terrain stay in place.',
    'Track the top of the forest during a pan. In a separate test, adding depth layers improved still silhouettes at one size but made frame-to-frame errors worse.',
    'The station stands on bare rock.',
    'Pine silhouettes rim the station and the distant hill.',
    'studies/docks/canopy.md',
    'Compare tree layers',
  ],
  boots: [
    'Plain deck',
    'Detail pass',
    'Do the boots feel planted?',
    'Inspect the near heel. B adds local shading at the soles and body, deck normal detail and a dampness response. The boots occupy the same positions.',
    'A still shadow can mask a sliding foot. During a turn, measure a planted marker in the moving deck’s coordinates. Also check the knee at full reach.',
    'A pair of work boots stand on the concrete.',
    'Darker contact shadows and deck relief sit beneath both boots.',
    'studies/docks/gait.md',
    'Check foot motion',
  ],
  marker: [
    'On target',
    'Clear of player',
    'Can you see the helmet?',
    'The diamond in A sits on the projected target. In B the marker moves into free space and points back toward the goal. The target and the player stay put.',
    'Sweep the camera across the near plane. Count overlaps, hidden frames and jumps. The revised layout cleared all 1,575 conflicts on the second grid, but abrupt moves remain.',
    'A diamond covers the deckhand’s helmet.',
    'The same marker moves above the helmet.',
    'studies/docks/guide.md',
    'Inspect the sweeps',
  ],
}
const split = $('#split')
let view = 'reflection',
  revision = 0
function wipe(amount, link = true) {
  split.value = String(amount)
  const value = Number(split.value)
  $('#wipe').style.setProperty('--split', value + '%')
  for (const [id, active] of [
    ['showA', value === 100],
    ['showB', value === 0],
    ['splitView', value > 0 && value < 100],
  ])
    $('#' + id).setAttribute('aria-pressed', String(active))
  const seam = $('.seam')
  seam.hidden = value === 100 || value === 0
  split.setAttribute(
    'aria-valuetext',
    value + '% ' + cases[view][0] + ', ' + (100 - value) + '% ' + cases[view][1],
  )
  if (link) remember('compare', { view, split: value })
}
async function show(key, link = true) {
  if (!Object.hasOwn(cases, key)) return
  const action = ++revision
  const image = (side) => {
    const img = new Image()
    img.src = media + key + '-' + side + '.webp'
    return img
  }
  const a = image('a'),
    b = image('b')
  const notice = $('#viewStatus')
  $('#wipe').setAttribute('aria-busy', 'true')
  try {
    await Promise.all([a.decode(), b.decode()])
    if (action !== revision) return
    const [left, right, title, desc, test, altA, altB, href, go] = cases[key]
    view = key
    $('#left').src = a.src
    $('#right').src = b.src
    $('#left').alt = altA
    $('#right').alt = altB
    $('#number').textContent = String(Object.keys(cases).indexOf(key) + 1).padStart(2, '0') + ' / 06'
    $('#showA b').textContent = left
    $('#showB b').textContent = right
    $('#question').textContent = title
    $('#description').textContent = desc
    $('#finding').textContent = test
    $('#study').firstChild.textContent = go + ' '
    $('#study').href = repo + href
    choose('view', key)
    const initial = address.searchParams.get('split')
    const stored = initial !== null && /^\d{1,3}$/.test(initial) && Number(initial) <= 100
    wipe(!link && stored ? Number(initial) : key === 'marker' ? 42 : 46, link)
    notice.textContent = ''
  } catch {
    if (action === revision) notice.textContent = 'Could not load both views. Try the selection again.'
  } finally {
    if (action === revision) $('#wipe').removeAttribute('aria-busy')
  }
}
split.oninput = () => wipe(split.value, false)
split.onchange = () => wipe(split.value)
for (const button of $$('[data-view]')) button.onclick = () => show(button.dataset.view)
$('#showA').onclick = () => wipe(100)
$('#showB').onclick = () => wipe(0)
$('#splitView').onclick = () => wipe(50)
const initialView = address.searchParams.get('view')
show(Object.hasOwn(cases, initialView) ? initialView : 'reflection', false)

// Read the engine decisions directly. No interpolation or probabilistic estimate.
const station = $('#station'),
  jump = $('#jump'),
  press = $('#press')
const controls = [station, jump, press]
const plural = (n) => (Math.abs(n) === 1 ? ' tick' : ' ticks')
const timing = (n) => (n === 0 ? 'on press' : n + plural(n) + ' later')
const signed = (n) => (n < 0 ? '−' + Math.abs(n) : '+' + n)
const relative = (n, unit) => (n === 0 ? 'on time' : Math.abs(n) + unit + (n < 0 ? ' early' : ' late'))
const ms = (n) => Math.round((n * 1000) / 60)
const outcome = (name, accepted, rejected, hit) => {
  const el = $(name)
  const state = accepted === null ? 'Miss' : rejected === null ? 'Success' : 'Mixed'
  el.dataset.state = state.toLowerCase()
  el.querySelector('strong').textContent = state
  el.querySelector('span').textContent =
    state === 'Mixed'
      ? 'Rejected, then accepted ' + timing(accepted - hit)
      : accepted === null
        ? 'Rejected ' + timing(rejected - hit)
        : 'Accepted ' + timing(accepted - hit)
}
async function load() {
  for (const c of controls) c.disabled = true
  const response = await fetch(media + 'timing.json')
  if (!response.ok) throw Error('Missing rows')
  const { rows, ticks, landings } = await response.json()
  if (ticks !== 60 || rows.length !== 288 || landings.length !== 3) throw Error('Invalid table')
  for (const [name, el] of [
    ['station', station],
    ['jump', jump],
  ]) {
    const value = address.searchParams.get(name)
    if ([...el.options].some((o) => o.value === value)) el.value = value
  }
  const requested = address.searchParams.get('press')
  let list = [],
    offset = requested !== null && /^-?\d{1,2}$/.test(requested) ? Number(requested) : -3
  const paint = (link) => {
    const [n, j, d, first, fast, accepted, early, late] = list[Number(press.value)]
    offset = d
    const txt = relative(ms(d), ' ms')
    $('#delta').textContent = txt
    press.setAttribute('aria-valuetext', txt + ' relative to original landing')
    const range =
      first === null
        ? 'Station never in range during this attempt.'
        : first === 0
          ? 'First in range on the original landing tick.'
          : 'First in range ' + relative(first, plural(first)) + '.'
    $('#context').textContent =
      range + ' Press offsets use the original landing at tick ' + landings[n] + '.'
    outcome('#fast', fast, fast === null ? d : null, d)
    outcome('#old', accepted, early, d)
    outcome('#late', accepted, late, d)
    if (link) remember('timing', { station: n, jump: j, press: d })
  }
  const refresh = (link = true) => {
    list = rows.filter((r) => r[0] === Number(station.value) && r[1] === Number(jump.value))
    if (!list.length) throw Error('Missing timings')
    press.max = list.length - 1
    const nearest = list.reduce((a, b) => (Math.abs(a[2] - offset) <= Math.abs(b[2] - offset) ? a : b))
    press.value = list.indexOf(nearest)
    $('#first').textContent = signed(ms(list[0][2])) + ' ms'
    $('#last').textContent = signed(ms(list.at(-1)[2])) + ' ms'
    paint(link)
  }
  refresh(false)
  for (const c of controls) c.disabled = false
  station.onchange = jump.onchange = () => refresh()
  press.oninput = () => paint(false)
  press.onchange = () => paint(true)
}
load().catch(() => {
  $('#timingStatus').textContent =
    'The replay table could not be loaded. The example shows a press three ticks before boarding the tender.'
})
