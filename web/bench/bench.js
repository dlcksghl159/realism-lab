import { turns, probe } from './path.mjs'
import { readTakes } from './takes.mjs'

const el = (id) => document.getElementById(id)
const all = (selector) => [...document.querySelectorAll(selector)]
const press = (button, current) => button.setAttribute('aria-pressed', String(current))
const hide = (id, off) => el(id).toggleAttribute('hidden', off)
const point = (node, p) => {
  node.setAttribute('cx', p[0])
  node.setAttribute('cy', p[1])
}
const scrub = el('scrub')
let path = 'bend'
function plot() {
  const { keys, note, alt } = turns[path]
  el('alt').textContent = alt
  const t = scrub.valueAsNumber / 100
  const row = probe(path, t)
  const d = 'M71 191H215L' + row.last.join(' ')
  el('route').setAttribute('d', d)
  el('shortcut').setAttribute('d', keys === 3 ? d : 'M71 191L' + row.last.join(' '))
  el('diff').setAttribute('d', 'M' + row.point.join(' ') + 'L' + row.actual.join(' '))
  point(el('point'), row.point)
  point(el('last'), row.last)
  el('actual').setAttribute('transform', 'translate(' + row.actual.join(' ') + ')')
  el('error').textContent = row.gap.toFixed(3) + ' units apart'
  el('second').value = t.toFixed(2) + ' s'
  scrub.setAttribute('aria-valuetext', t.toFixed(2) + ' seconds, ' + el('error').textContent)
  const end = el('endTxt')
  end.setAttribute('x', row.last[0] + (path === 'straight' ? 0 : 34))
  end.setAttribute('y', row.last[1] + (path === 'straight' ? 32 : 5))
  end.textContent = path === 'return' ? '' : '1 s'
  el('firstTxt').textContent = path === 'return' ? '0 and 1 s' : '0'
  el('takeaway').textContent = note
  for (const b of all('#paths button')) press(b, b.dataset.path === path)
}
scrub.oninput = plot
for (const b of all('#paths button'))
  b.onclick = () => {
    path = b.dataset.path
    plot()
  }
el('half').onclick = () => {
  scrub.value = 50
  plot()
}
plot()

let mode = 'metal',
  mip = 'mip'
function chip() {
  const technical = mode === 'metal'
  const force = mip === 'mip'
  const num = technical ? (force ? '145,657' : '8') : force ? '134,056' : '12'
  const map = el('map')
  map.src = mode + '-' + mip + '.png'
  map.alt =
    (technical ? 'Material channels' : 'Light on the engine') +
    (force ? ' with mipmaps forced on.' : ' at the base level.')
  for (const b of all('[data-mode]')) press(b, b.dataset.mode === mode)
  for (const b of all('[data-mip]')) press(b, b.dataset.mip === mip)
  el('sample-note').textContent =
    num + ' of 223,814 covered pixels differ by more than one byte value from the per-material render.'
}
for (const bar of all('.chipControls')) bar.hidden = false
for (const b of all('.chipControls button'))
  b.onclick = () => {
    if (b.dataset.mode) mode = b.dataset.mode
    else mip = b.dataset.mip
    chip()
  }
const descriptions = {
  workshop: 'Brass locomotive with a flatbed of apples on the Godot workbench.',
  piston: 'Godot projects the separate piston markers with a 1.2534 mm offset.',
  pinned: 'Godot displays the 618-key clip and coincident markers at the selected instant.',
  aligned: 'The same two markers overlap with all keys at the same time.',
  train: 'The whole train and wooden track in Godot.',
}
function photo(key) {
  for (const b of all('#gallery button')) press(b, b.dataset.photo === key)
  hide('shot', key === 'film')
  hide('clip', key !== 'film')
  hide('film-description', key !== 'film')
  if (key === 'film') return
  el('clip').pause()
  el('shot').src = key + '.webp'
  el('shot').alt = descriptions[key]
}
window.addEventListener('hashchange', () => {
  if (location.hash === '#film') photo('film')
})
document.querySelector('a[href="#film"]').onclick = () => photo('film')
hide('gallery', false)
for (const b of all('#gallery button')) b.onclick = () => photo(b.dataset.photo)
const params = new URLSearchParams(location.search)
const canvas = el('scene')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const message = (s) => (el('status').textContent = s)
function still() {
  hide('scene', true)
  hide('lenses', true)
  hide('orbit', true)
  hide('markers', true)
  hide('poster', false)
  message('Still · data replay')
  el('action').textContent = 'See offset in Godot photos'
  el('find').onclick = () => {
    photo('piston')
    el('film').scrollIntoView({ block: 'center' })
    document.querySelector('[data-photo=piston]').focus({ preventScroll: true })
  }
  hide('find', false)
}
async function load(file, as) {
  const r = await fetch(file)
  if (!r.ok) throw Error(file)
  return r[as]()
}
const round = (mm) => (mm < 0.00005 ? '< 0.0001' : mm.toFixed(4))
const lenses = all('[data-cam]')
const labels = {
  tyref0: 'Far front wheel',
  tyref1: 'Far rear wheel',
  tyren0: 'Front wheel',
  tyren1: 'Rear wheel',
  slidef: 'Far crosshead',
  sliden: 'Crosshead',
  shaftf: 'Far piston',
  shaftn: 'Piston',
  twinf: 'Far coupling rod',
  twinn: 'Coupling rod',
  mainf: 'Far connecting rod',
  mainn: 'Connecting rod',
  frame: 'Frame',
}
const joints = {
  shaftEnd: 'Piston socket',
  connectingRear: 'Crank pin',
  connectingSlide: 'Crosshead pin',
  couplingFront: 'Front coupling',
  couplingRear: 'Rear coupling',
}
const jointLabel = (key) => (key.endsWith('f') ? 'Far ' : '') + joints[key.slice(0, -1)].toLowerCase()
const pairs = ['godot-p3', 'godot-full60']
const time = el('time')
const format = (t) => t.toFixed(4) + ' s'
function marks(positions, ok) {
  const marker = el('markers')
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!positions || positions.some(([x, y]) => x < 10 || x > w - 10 || y < 25 || y > h - 25)) {
    hide('markers', true)
    return
  }
  hide('markers', false)
  marker.dataset.ok = ok
  const [[x, y], [u, v]] = positions
  const baseline = Math.min(h - 62, Math.max(y, v) + Math.min(66, h * 0.15))
  const d = 'M' + x + ' ' + y + 'V' + baseline + 'H' + u + 'V' + v
  for (const path of all('#leader path')) path.setAttribute('d', d)
  all('#dots circle').forEach((p, j) => point(p, positions[j]))
}

async function start() {
  message('Loading samples')
  const data = readTakes(
    ...(await Promise.all([load('takes.json', 'json'), load('poses.bin', 'arrayBuffer')])),
  )
  const {
    index: { times, takes },
    closest,
    sample,
  } = data
  let take = Object.hasOwn(takes, params.get('take')) ? params.get('take') : pairs[0]
  let i = closest(
    params.has('t') && Number.isFinite(Number(params.get('t'))) ? Number(params.get('t')) : 47 / 60,
  )
  let lens = lenses.some((b) => b.dataset.cam === params.get('camera')) ? params.get('camera') : 'full'
  let az = 0,
    tilt = 0,
    zoom = 1,
    scene,
    play = false,
    drag,
    job = 0,
    now,
    origin,
    pace = 0
  let inspect = 'piston',
    flipped = false
  time.max = times.length - 1
  function pose() {
    const state = { id: take, i, lens, flipped, az, tilt, zoom, busy: !!(drag || play) }
    const drawn = scene?.paint(state)
    marks(drawn, sample(take, i).piston < 0.017)
    canvas.dataset.take = take
    canvas.dataset.sample = i
  }
  const showing = () =>
    lens === 'piston' && i === closest(47 / 60) && inspect === 'piston' && pairs.includes(take) && !play
  function reveal() {
    const rect = el('window').getBoundingClientRect()
    if (
      rect.top < -8 ||
      rect.bottom > innerHeight - 12 ||
      el('find').getBoundingClientRect().bottom > innerHeight
    ) {
      el('window').scrollIntoView({ block: 'start' })
    }
  }
  function display() {
    if (scene)
      el('action').textContent = !showing()
        ? pairs.includes(take)
          ? 'Inspect the gap'
          : 'Try the 60 Hz comparison'
        : take === pairs[0]
          ? 'Restore all keys'
          : 'Show the gap again'
    const s = sample(take, i)
    const value = s[inspect]
    const label =
      inspect === 'position'
        ? 'Vertex displacement'
        : inspect === 'meeting'
          ? 'Joint gap'
          : 'Piston offset'
    el('result').textContent = label
    el('gap').textContent = round(value)
    let line = ''
    if (inspect === 'position')
      line = labels[s.part] + ' · furthest vertex from its position on the original mechanism.'
    else if (inspect === 'meeting')
      line =
        jointLabel(s.joint).replace(/^./, (x) => x.toUpperCase()) +
        ' · widest separation of the ten joint pairs.'
    else if (value < 0.00005) line = 'Shaft and socket line up within 0.00005 mm at this sample.'
    else if (value <= 0.017)
      line = 'The piston fits within the 0.017 mm motion allowance at this sample.'
    else line = 'The shaft and its socket are apart. Compare at the same instant with all keys.'
    if (take === 'godot-largeBoth' && inspect === 'piston')
      line = 'Quarter-turn wheel keys and two protected times keep this clip within tolerance.'
    el('explain').textContent = line
    time.value = i
    const stamp = format(s.time)
    el('stamp').textContent = stamp
    time.setAttribute('aria-valuetext', stamp + ', ' + label + ' ' + round(value) + ' millimetres')
    document.querySelector('.track').style.setProperty('--x', 100 * s.time + '%')
    pose()
  }
  function change() {
    const isGodot = take.startsWith('godot-')
    const { keys, peaks, pass } = takes[take]
    const label = el('take')
    label.value = take
    const setting = label.selectedOptions[0].textContent
    el('name').textContent = isGodot
      ? 'Godot 4.8   /   ' +
        (take.startsWith('godot-large')
          ? 'Post-import edit'
          : setting === 'Default import'
            ? 'Default import'
            : setting.split(' · ')[0] + ' import')
      : 'Blender 4.5.11   /   ' + setting.split(' · ')[1]
    el('count').textContent = keys
      ? keys + ' keys'
      : (take === 'blender-sparse' ? '630' : '854') + ' source keys'
    el('goal').textContent = pass ? 'Within target' : 'Outside target'
    el('goal').dataset.ok = pass
    pairs.forEach((id, j) => press(el(j ? 'full' : 'short'), id === take))
    press(el('pinned'), take === 'godot-largeBoth')
    const d = times
      .map(
        (t, k) =>
          (k ? 'L' : 'M') +
          (1000 * t).toFixed(2) +
          ' ' +
          (68 - 49 * data.channel(take, 0, k)).toFixed(3),
      )
      .join('')
    el('area').setAttribute('d', d + 'V68H0Z')
    el('curve').setAttribute('d', d)
    const buttons = ['surface', 'joint']
    buttons.forEach((id, j) => {
      const row = sample(take, peaks[j])
      document.querySelector('#' + id + ' strong').textContent =
        round(j === 0 ? row.position : row.meeting) + ' mm'
      el(id).title = 'Inspect at ' + format(row.time)
    })
    display()
  }
  const speeds = [0.25, 0.0625, 1]
  function step(t) {
    job = 0
    if (play) i = closest((Math.max(t - now, 0) * 0.001 * speeds[pace] + origin) % 1)
    display()
    if (play) queue()
  }
  function queue() {
    if (!job) job = requestAnimationFrame(step)
  }
  function clock(on) {
    play = on
    if (on) {
      now = performance.now()
      origin = times[i]
    }
    el('play').setAttribute('aria-label', on ? 'Pause' : 'Play')
    document.querySelector('#play use').setAttribute('href', on ? '#halt' : '#go')
    queue()
  }
  function seek(k) {
    clock(false)
    i = clamp(k, 0, times.length - 1)
  }
  function select(id) {
    clock(false)
    take = id
    change()
  }
  function reset() {
    az = tilt = 0
    zoom = 1
    queue()
  }
  function shot(key) {
    lens = key
    flipped = false
    for (const b of lenses) press(b, b.dataset.cam === lens)
    reset()
  }
  function peak(j) {
    const k = takes[take].peaks[j]
    inspect = ['position', 'meeting', 'piston'][j]
    const { part, joint } = sample(take, k)
    const piston = j === 0 ? /slidef|shaftf/.test(part) : /^shaftEndf/.test(joint)
    shot(piston ? 'piston' : 'rod')
    flipped = !piston && (j === 0 ? /f[01]?$/.test(part) : joint.endsWith('f'))
    seek(k)
    reveal()
  }
  el('surface').onclick = () => peak(0)
  el('joint').onclick = () => peak(1)
  el('find').onclick = () => {
    const target = showing() && take === pairs[0] ? pairs[1] : pairs[0]
    select(target)
    inspect = 'piston'
    shot('piston')
    seek(closest(47 / 60))
    reveal()
  }
  for (const b of lenses)
    b.onclick = () => {
      inspect = 'piston'
      shot(b.dataset.cam)
    }
  el('take').onchange = (e) => select(e.currentTarget.value)
  el('short').onclick = () => select(pairs[0])
  el('full').onclick = () => select(pairs[1])
  el('pinned').onclick = () => select('godot-largeBoth')
  time.oninput = () => seek(time.valueAsNumber)
  el('previous').onclick = () => seek(i - 1)
  el('next').onclick = () => seek(i + 1)
  el('play').onclick = () => clock(!play)
  el('rate').onclick = () => {
    pace = (pace + 1) % speeds.length
    el('rate').textContent = ['¼×', '1/16×', '1×'][pace]
    clock(play)
  }
  el('homeView').onclick = reset
  const enlarge = (s) => {
    zoom = clamp(zoom * s, 0.72, 2.4)
    queue()
  }
  el('zoomIn').onclick = () => enlarge(1.18)
  el('zoomOut').onclick = () => enlarge(1 / 1.18)
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    canvas.setPointerCapture(drag.id)
    scene?.stop()
  }
  const turn = (x, y) => {
    az -= x * 0.009
    tilt = clamp(tilt + y * 0.006, -0.36, 1.32)
    queue()
  }
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    turn(e.clientX - drag.x, e.clientY - drag.y)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onlostpointercapture = () => {
    drag = null
    queue()
  }
  canvas.ondblclick = reset
  canvas.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const op = {
      ArrowRight: () => turn(16, 0),
      ArrowLeft: () => turn(-16, 0),
      ArrowUp: () => turn(0, 15),
      ArrowDown: () => turn(0, -15),
      Home: reset,
      '+': () => enlarge(1.18),
      '=': () => enlarge(1.18),
      '-': () => enlarge(1 / 1.18),
      ' ': () => clock(!play),
      ',': () => seek(i - 1),
      '.': () => seek(i + 1),
    }
    if (!Object.hasOwn(op, e.key)) return
    e.preventDefault()
    op[e.key]()
  }
  canvas.onwheel = (e) => {
    if (document.activeElement !== canvas || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    enlarge(Math.exp(-0.0011 * e.deltaY))
  }
  el('clip').onplay = () => clock(false)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && play) clock(false)
  })
  for (const id of ['transport', 'compare', 'scores']) hide(id, false)
  shot(lens)
  change()
  if (params.has('flat') || !window.WebGL2RenderingContext) return still()
  message('Loading 3D')
  try {
    const { stage } = await import('./stage.js')
    const light =
      params.has('light') || (!params.has('detail') && matchMedia('(max-width:700px)').matches)
    scene = await stage({
      canvas,
      readings: data,
      light,
      onLoss: () => {
        scene = null
        clock(false)
        still()
      },
    })
    for (const id of ['scene', 'lenses', 'orbit', 'find']) hide(id, false)
    new ResizeObserver(queue).observe(canvas)
    display()
    hide('poster', true)
    message(light ? '3D · light model' : '3D · drag to orbit')
  } catch (error) {
    console.warn('3D unavailable', error.message)
    scene = null
    still()
  }
}
start().catch(() => {
  message('Still · replay unavailable')
  hide('find', true)
  for (const id of ['transport', 'compare', 'scores']) hide(id, true)
})
