import { compare, motion, room } from './media/echo/floor.js'
import { board, strip } from './media/echo/drawing.js'
import { playMono } from './media/echo/pan.js'
import { knock } from './media/echo/knock.js'
const $ = (id) => document.getElementById(id)
const input = new URL(location.href).searchParams
const names = { L: 'Left', R: 'Right', W: 'Wide', D: 'Both', X: 'Sealed' }
const methods = { 0: 'straight', 1: 'centres', 3: '3 points', 5: '5 points' }
const initial = 'DWW'
let stage,
  view,
  map,
  heading = 0,
  playing = -1
const startText = $('feedback').textContent
function text(id, s) {
  $(id).textContent = s
}
function status(s, quiet = false) {
  text('feedback', s)
  $('feedback').toggleAttribute('data-quiet', quiet)
}
function range(id) {
  const el = $(id)
  const stop = (el.value - el.min) / (el.max - el.min)
  el.style.setProperty('--stop', 100 * stop + '%')
  return +el.value
}
function int(name, def, min, max) {
  const val = input.get(name)
  return val !== null && /^\d{1,5}$/.test(val) && +val >= min && +val <= max ? +val : def
}
function setRoom(plan) {
  stage = room(plan)
}
function paint() {
  map = board($('map'), stage, view, [$('earPin'), $('pin')], playing)
}
function describe(i) {
  const hint = view.cues[i]
  if (!hint) return 'No path'
  const s = hint.sector.replace('-', ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}
function update() {
  stopSound()
  const size = +$('policy').value
  const z = range('ear'),
    t = range('source')
  view = compare(stage, z, t, size, heading)
  text('angle', view.gap === null ? '—' : Math.round(view.gap) + '°')
  const [a, b] = view.paths
  const delta = a && b ? Math.abs(a.length - b.length) : null
  text(
    'distance',
    delta === null
      ? '—'
      : delta >= 1000
        ? (delta / 1000).toFixed(1) + ' m'
        : Math.round(delta / 10) + ' cm',
  )
  for (const [id, value, output] of [
    ['ear', z, 'earPos'],
    ['source', t, 'srcPos'],
  ]) {
    const valueText = +(value / 1000).toFixed(2) + ' m'
    text(output, valueText)
    $(id).setAttribute('aria-valuetext', valueText + ' down the floor')
  }
  text('playLabel', 'Play ' + methods[size])
  const sound = typeof AudioContext === 'function' && typeof StereoPannerNode === 'function'
  for (const [i, k] of ['A', 'B'].entries()) {
    text('cue' + k, describe(i))
    const path = view.paths[i],
      el = $('hear' + k)
    text('metres' + k, path ? (path.length / 1000).toFixed(3) + ' m' : '—')
    el.disabled = !path || !sound
    el.title = !sound
      ? 'Web Audio unavailable'
      : path
        ? 'Hear the ' + (i === 0 ? 'solid' : 'dashed') + ' route'
        : 'No open path'
  }
  const facing = 'Listener turned ' + heading * 45 + '° clockwise from the right edge.'
  $('rotate').setAttribute('aria-label', facing + ' Turn 45 degrees more.')
  $('map').setAttribute(
    'aria-label',
    facing +
      ' Solid path, ' +
      describe(0) +
      '. Comparison, ' +
      describe(1) +
      '. ' +
      stage.boxes.length +
      ' solid blocks.',
  )
  $('silent').hidden = sound
  $('center').disabled = !sound
  status(startText, true)
  text(
    'sampleNote',
    !a
      ? b
        ? 'The straight line ignores a sealed wall.'
        : 'No open path. Change a sealed wall to let the knock through.'
      : a.points.length === 2
        ? 'The listener has a clear view. Both routes are direct.'
        : $('center').checked
          ? 'Both channels get equal gain. The direction labels still use the path.'
          : 'Both routes use the same gain. Direction comes from the first turn.',
  )
  paint()
}
function createWalls(plan) {
  setRoom(plan)
  const children = [...plan].map((code, i) => {
    const label = document.createElement('label')
    label.append('Wall ' + (i + 1))
    const sel = document.createElement('select')
    for (const [k, name] of Object.entries(names)) sel.add(new Option(name, k))
    sel.value = code
    sel.id = 'wall' + i
    label.htmlFor = sel.id
    sel.onchange = () => {
      const parts = [...stage.plan]
      parts[i] = sel.value
      setRoom(parts.join(''))
      update()
    }
    label.append(sel)
    return label
  })
  $('walls').replaceChildren(...children)
}
function assign(read = false) {
  const plan = read ? input.get('plan') || initial : initial
  createWalls(/^[LRWDX]{3}$/.test(plan) ? plan : initial)
  heading = read ? int('turn', 0, 0, 7) : 0
  $('ear').value = read ? int('ear', 4500, 500, 9500) : 4500
  $('source').value = read ? int('source', 6500, 500, 9500) : 6500
  const size = read ? int('points', 5, 0, 5) : 5
  $('policy').value = Object.hasOwn(methods, size) ? size : 5
  $('center').checked = read && input.get('center') === '1'
  update()
}
function bind(pin, slider) {
  const el = $(pin)
  let active = null,
    offset = 0
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    const r = el.getBoundingClientRect()
    offset = e.clientY - r.top - r.height / 2
    el.setPointerCapture(e.pointerId)
    active = e.pointerId
  })
  el.addEventListener('lostpointercapture', () => {
    active = null
  })
  el.addEventListener('pointermove', (e) => {
    if (active !== e.pointerId || !map) return
    const rect = $('map').getBoundingClientRect()
    const value = ((e.clientY - offset - rect.top - map.y) * 1000) / map.scale
    $(slider).value = Math.round(value / 50) * 50
    update()
  })
}
let audio,
  sample,
  note,
  token = 0,
  timeout
function stopSound() {
  token++
  if (note) {
    try {
      note.stop()
    } catch {}
  }
  clearTimeout(timeout)
  playing = -1
  note = null
  for (const id of ['hearA', 'hearB']) $(id).classList.remove('on')
}
async function speak(i) {
  const cue = view.cues[i]
  if (!cue) return
  stopSound()
  const start = token
  try {
    if (!audio || audio.state === 'closed') {
      audio = new AudioContext()
      sample = knock(audio)
    }
    if (audio.state !== 'running') await audio.resume()
    if (start !== token) return
    const centered = $('center').checked
    note = playMono(audio, sample, { pan: cue.pan, centered })
    playing = i
    $(i === 0 ? 'hearA' : 'hearB').classList.add('on')
    status(
      (i === 0 ? 'Corners' : $('policy').selectedOptions[0].textContent) +
        ' · Knock · ' +
        describe(i) +
        (centered ? ' · Centered mix' : ''),
    )
    paint()
    timeout = setTimeout(() => {
      stopSound()
      paint()
    }, 500)
  } catch {
    if (start === token) {
      stopSound()
      status('Audio could not start. Follow the line and use the direction text.')
      paint()
    }
  }
}
async function share() {
  const url = new URL(location.href)
  url.search = new URLSearchParams({
    plan: stage.plan,
    turn: heading,
    source: $('source').value,
    ear: $('ear').value,
    points: $('policy').value,
    center: Number($('center').checked),
  })
  url.hash = 'experiment'
  history.replaceState(null, '', url)
  try {
    await navigator.clipboard.writeText(url.href)
    status('Copied a link to this room and listener.')
  } catch {
    status('This view is now in the address bar. Copy the URL to share it.')
  }
}
let frames,
  action,
  timer = null
function stop() {
  if (timer !== null) cancelAnimationFrame(timer)
  timer = null
  text('advance', 'Play')
}
function chart() {
  const tick = range('frame')
  for (const [i, policy] of ['shortest', 'active'].entries()) {
    const k = i ? 'B' : 'A',
      track = $('track' + k)
    const changes = frames.reduce((n, f, index) => {
      const prev = frames[index - 1]?.[policy]
      return n + Number(!!prev && !!f[policy] && prev !== f[policy])
    }, 0)
    const value = frames[tick][policy]
    const s =
      (value ? names[value] : 'Silent') + ' · ' + changes + (changes === 1 ? ' switch' : ' switches')
    text('number' + k, s)
    track.setAttribute(
      'aria-label',
      (i ? 'Keep previous' : 'Shortest') + '. At tick ' + tick + ', ' + s + ' in the clip.',
    )
    strip(track, frames, policy, tick)
  }
  text('elapsed', ((tick + 1) / 60).toFixed(2) + ' s')
  $('frame').setAttribute(
    'aria-valuetext',
    'Tick ' +
      tick +
      '. Shortest, ' +
      $('numberA').textContent +
      '. Keep previous, ' +
      $('numberB').textContent,
  )
}
function resetMotion() {
  stop()
  action = $('action').value
  frames = motion(+$('wallCount').value, +$('shake').value, +$('margin').value, action)
  const last = frames.map((f) => f.active).lastIndexOf('L')
  const diff = last + 1 - 61
  const line =
    action === 'idle'
      ? 'The source jitters around the midpoint. Both openings stay available.'
      : action === 'door'
        ? 'The left door shuts at tick 30. Both doors shut at tick 60 and reopen at tick 90.'
        : last === 119
          ? 'The held route never settles on the right in this crossing.'
          : 'The clean crossing reaches the right door at tick 61. The held cue settles ' +
            (diff === 0
              ? 'on that tick.'
              : Math.abs(diff) +
                ' tick' +
                (Math.abs(diff) === 1 ? '' : 's') +
                (diff > 0 ? ' later.' : ' earlier.'))
  text('story', line)
  chart()
}
function toggle() {
  if (timer !== null) {
    stop()
    return
  }
  if (+$('frame').value === 119) $('frame').value = 0
  const at = performance.now() - +$('frame').value * 55
  const run = (now) => {
    const tick = Math.max(0, Math.floor((now - at) / 55))
    $('frame').value = Math.min(119, tick)
    chart()
    if (tick >= 119) stop()
    else timer = requestAnimationFrame(run)
  }
  text('advance', 'Pause')
  timer = requestAnimationFrame(run)
}

function start() {
  for (const [k, options, initial] of [
    ['margin', [20, 50, 100, 200, 400], 50],
    ['shake', [0, 4, 16, 64, 160], 16],
  ]) {
    for (const v of options) $(k).add(new Option(v + ' mm', v))
    $(k).value = initial
  }
  for (const id of ['action', 'wallCount', 'margin', 'shake']) $(id).onchange = resetMotion
  $('advance').onclick = toggle
  $('frame').oninput = () => {
    stop()
    chart()
  }
  $('rotate').onclick = () => {
    heading = (heading + 1) % 8
    update()
    status(
      'Facing ' +
        heading * 45 +
        '° clockwise from the right edge. Corners · ' +
        describe(0) +
        '. Comparison · ' +
        describe(1) +
        '.',
    )
  }
  $('policy').onchange = update
  $('center').onchange = update
  $('source').oninput = update
  $('ear').oninput = update
  $('resetAll').onclick = () => assign()
  $('copy').onclick = share
  $('hearA').onclick = () => speak(0)
  $('hearB').onclick = () => speak(1)
  bind('pin', 'source')
  bind('earPin', 'ear')
  assign(true)
  resetMotion()
  const draw = () => {
    paint()
    chart()
  }
  const observer = new ResizeObserver(draw)
  for (const id of ['map', 'trackA']) observer.observe($(id))
  document.fonts.ready.then(draw)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSound()
      stop()
      paint()
    }
  })
  document.body.dataset.ready = 'yes'
}
try {
  start()
} catch (e) {
  $('error').hidden = false
  text('error', 'The floor could not load. Open the research for paths and results.')
  console.error(e)
}
