import { pilot, paths } from '../../studies/moon/crossings.mjs'
import { timing, moment } from './replay.js'
import { Night } from './night.js'
import { sites } from './dial.js'
import { View } from './view.js'
import { prepare } from './prepare.js'
import { portrait, tableau } from './camera.js'
import { audio, voices } from './foley.js'
import { preferences } from './prefs.js'
import { driver } from './input.js'
import { Schedule } from './schedule.js'
import { frameStamp } from '../../skills/realism-lab/scripts/frame.mjs'
import { menu } from './menu.js'
import { indicators } from './hud.js'
import { booth } from './photo.js'
import { announce, byId, changeIcon, focus, glyphs, label, write, bindScreen } from './ui.js'

const root = document.body
const canvas = byId('surface'),
  front = byId('front'),
  panel = byId('panel')
const plan = preferences()
const { prefs } = plan
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const coarse = matchMedia('(pointer: coarse)')
const ui = indicators(plan)
const fx = audio(plan)
const still = () => prefs.motion === 'Reduced' || (prefs.motion === 'System' && reduced.matches)
const query = new URLSearchParams(location.search)
const small = query.has('lite')
let automatic = coarse.matches ? 1 : 2
let software = false,
  quality = automatic
let scene = 'title',
  game = portrait(),
  tour = null,
  path = null,
  pinned = null,
  found = ''
let view,
  dirty = true,
  manual = false,
  failed = false,
  refreshFrame = false
let schedule = new Schedule()
let ticks = 0,
  seconds = 0,
  previous = 0,
  drawn = 0,
  slow = 0,
  count = 0,
  photoFrom = null
glyphs()
const screenMode = bindScreen()
const api = {
  stage,
  command,
  device,
  apply,
  scope,
  first,
  clear,
  record(stamp, edit) {
    const now = performance.now()
    const t = stamp > 0 && stamp <= now ? stamp : now
    const offset = previous && !manual ? Math.min(100, t - previous) : 0
    schedule.record(offset, edit)
  },
  dirty() {
    dirty = true
  },
  game: () => game,
  tour: () => tour,
  found: () => found,
  target,
  snap() {
    render()
    return canvas
  },
  pin(i) {
    pinned = game.goals.includes(i) ? i : null
    dirty = true
  },
  capture: (e) => dialogs.capture(e),
  capturePad: (e) => dialogs.capturePad(e),
  mapOpen: () => dialogs.name() === 'map',
  canScreen: () => document.fullscreenEnabled,
  returned(from) {
    if (scene === 'title')
      focus((from && front.querySelector('[data-cmd="' + from + '"]')) || byId('begin'))
    else if (scene === 'play') canvas.focus({ preventScroll: true })
    dirty = true
  },
}
const photo = booth(api)
const input = driver(api, plan)
const dialogs = menu(api, plan)
const begin = byId('begin')
canvas.tabIndex = -1

function stage() {
  if (failed) return 'failed'
  if (photoFrom) return 'photo'
  if (panel.open) return 'panel'
  return scene === 'play' && tour ? 'tour' : scene
}
function scope() {
  const s = stage()
  return s === 'failed' ? byId('failure') : s === 'panel' ? panel : s === 'photo' ? byId('photo') : front
}
function first() {
  const s = stage()
  return s === 'failed'
    ? byId('failure').querySelector('a')
    : s === 'panel'
      ? dialogs.entry()
      : s === 'photo'
        ? photo.first()
        : begin
}
function device(kind) {
  if (root.dataset.input === kind) return
  root.dataset.input = kind
  ui.legend(tour)
  dirty = true
}
function clear() {
  input.clear(true)
  schedule.clear(input.quiet())
  game.interrupt()
  previous = 0
  dirty = true
}
function target() {
  return game.goals.includes(pinned) ? pinned : game.next
}
function apply() {
  const mute = front.querySelector('[data-cmd=mute]')
  root.classList.toggle('still', still())
  root.classList.toggle('contrast', prefs.contrast)
  root.classList.toggle('large', prefs.large)
  changeIcon(mute, prefs.sound ? 'sound' : 'mute')
  label(mute, prefs.sound ? 'Mute sound' : 'Enable sound')
  fx.sync()
  ui.legend(tour)
  dirty = true
}
function switchTo(next, now, run = null) {
  dialogs.reset()
  input.clear()
  photo.close()
  photoFrom = null
  scene = next
  game = now
  tour = run
  schedule = new Schedule()
  path = tour ? pilot(game, paths.west) : null
  pinned = null
  ticks = seconds = previous = count = slow = 0
  found = ''
  root.dataset.state = scene
  front.hidden = next !== 'title'
  byId('play').hidden = next !== 'play'
  ui.reset(tour)
  api.returned()
}
function run(mode, run = null) {
  if (!view || failed) return
  if (!run) {
    plan.mode = mode
    plan.save()
  }
  switchTo('play', new Night(mode), run)
  announce(run ? 'Watch the west route' : 'Wind three moons and return to the sky clock')
}
function openShot() {
  if (!view || failed || photoFrom) return
  photoFrom = { via: panel.open, button: document.activeElement }
  if (panel.open) dialogs.suspend()
  clear()
  front.hidden = byId('play').hidden = true
  photo.open(scene === 'win' ? 'clock' : 'beetle')
}
function closeShot() {
  const parent = photoFrom
  photoFrom = null
  photo.close()
  clear()
  front.hidden = scene !== 'title'
  byId('play').hidden = scene !== 'play'
  if (parent.via) dialogs.resume()
  else if (scene === 'play') api.returned()
  else focus(parent.button?.dataset?.cmd ? parent.button : begin)
}
function command(cmd) {
  if (cmd === 'reload') {
    location.reload()
    return
  }
  if (failed) return
  fx.wake()
  if (photoFrom) {
    if (cmd === 'back') closeShot()
    else photo.handle(cmd)
    return
  }
  if (cmd === 'photo') {
    openShot()
    return
  }
  if (cmd === 'screen') {
    screenMode()
    return
  }
  if (cmd === 'back' && !panel.open) {
    if (scene === 'play') cmd = 'pause'
    else if (scene === 'win') {
      seconds = 6
      dialogs.handle('win')
      return
    } else return
  }
  if (dialogs.handle(cmd)) {
    if (cmd === 'setting-sound') fx.wake()
    fx.play('tap', 0.134)
    return
  }
  if (cmd === 'mute') {
    prefs.sound = !prefs.sound
    plan.save()
    fx.wake()
    apply()
  } else if (cmd === 'menu') switchTo('title', portrait())
  else if (cmd === 'repeat' && timing(tour)) run('play', tour)
  else if (cmd === 'retry') switchTo('play', game.retry())
  else if (cmd === 'restart') run(game.mode)
  else if (cmd.startsWith('run-')) run(cmd.slice(4))
  else if (cmd.startsWith('tour-')) run('play', cmd.slice(5))
  fx.play('tap', 0.17)
}
document.addEventListener('click', (e) => {
  const control = e.target.closest('button[data-cmd]')
  if (control && !control.disabled) command(control.dataset.cmd)
})
function deactivate() {
  fx.hush()
  input.clear()
  previous = 0
  if (scene === 'play' && !panel.open && !photoFrom && !failed) dialogs.handle('pause')
  else if (dialogs.name() === 'bind' && panel.open) dialogs.back()
}
window.addEventListener('blur', deactivate)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) deactivate()
  else {
    previous = 0
    dirty = true
  }
})
window.addEventListener('resize', api.dirty)
window.addEventListener('focus', api.dirty)
reduced.addEventListener('change', apply)
device(coarse.matches ? 'touch' : 'keys')
apply()

function advance(ms) {
  if (panel.open || photoFrom || failed) return
  if (scene === 'title') {
    seconds += ms / 1000
    return
  }
  if (scene === 'win') {
    seconds += ms / 1000
    if (seconds >= (still() ? 1.1 : 5.4)) dialogs.handle('win')
    return
  }
  ticks = schedule.advance(ms, (edit) => {
    if (game.finish) return
    const request = path ? { ...path(), bell: game.clock === moment(tour) } : edit
    const events = game.step(request)
    voices(game, events, fx.play)
    for (const event of events) {
      ui.handle(game, event)
      if (event.type === 'caught') found = event.eye
    }
    if (pinned !== null && !game.goals.includes(pinned)) pinned = null
  })
  if (!game.finish) return
  if (game.finish === 'caught') {
    dialogs.handle('caught')
    return
  }
  scene = 'win'
  root.dataset.state = scene
  byId('play').hidden = true
  clear()
  seconds = ticks = 0
  announce('The sky clock wakes')
}

function resize() {
  quality = small ? 0 : ({ Detail: 2, Balanced: 1, Light: 0 }[prefs.quality] ?? automatic)
  const w = Math.max(1, innerWidth),
    h = Math.max(1, innerHeight)
  const budget = software && quality === 0 ? 182000 : [420000, 1060000, 2190000][quality]
  const ratio = Math.min(
    devicePixelRatio || 1,
    [1, 1.36, 1.8][quality],
    Math.sqrt(budget / (w * h)),
    3840 / w,
    3840 / h,
  )
  const width = Math.max(1, Math.round(w * ratio)),
    height = Math.max(1, Math.round(h * ratio))
  const samples = quality > 1 ? 4 : 0
  if (
    canvas.width !== width ||
    canvas.height !== height ||
    view.lens.target.samples !== samples ||
    view.lens.target.width !== width
  )
    view.size(width, height, samples)
}

function render() {
  if (!view || failed) return
  resize()
  tableau(view, game, {
    still: still() || (software && scene === 'title'),
    page: scene,
    t: seconds,
    alpha: game.finish ? 1 : Math.max(0, Math.min(1, ticks)),
    photo: photoFrom ? photo.config : null,
    quality,
  })
  if (scene === 'play') ui.render(game, target(), input.quiet(), tour)
  refreshFrame = manual || !!photoFrom || panel.open || (scene === 'title' && (still() || software))
  dirty = false
}
function adapt(interval) {
  if (scene !== 'play' || prefs.quality !== 'Auto' || !interval || small || !automatic) return
  if (interval > 27) slow++
  if (++count === 72) {
    if (slow >= 35) automatic--
    count = slow = 0
  }
}
function loop(time) {
  if (failed) return
  try {
    if (refreshFrame && !dirty && !document.hidden) {
      // WebKit on Windows may still present the preceding canvas under a new HUD.
      // Present the same scene once more when no animation is ticking.
      refreshFrame = false
      view.draw()
    }
    if (!manual && !document.hidden) {
      input.poll(time)
      time = frameStamp(previous, time, previous || performance.now())
      const running = !panel.open && !photoFrom
      const elapsed = previous && running ? Math.max(0, time - previous) : 0
      previous = running ? time : 0
      if (running) {
        adapt(elapsed)
        advance(Math.min(100, elapsed))
      }
      const resting = scene === 'title' && (still() || software || time - drawn < 32)
      if (dirty || (running && !resting)) {
        render()
        drawn = time
      }
    } else if (dirty && !document.hidden) render()
    requestAnimationFrame(loop)
  } catch (e) {
    fail(e)
  }
}
function fail(error) {
  if (failed) return
  failed = true
  fx.hush()
  if (panel.open) panel.close()
  photo.close()
  front.hidden = byId('play').hidden = canvas.hidden = true
  byId('poster').hidden = byId('failure').hidden = false
  write(
    byId('failNote'),
    'The workshop could not open. Check your connection and WebGL 2 support, or watch a recorded run.',
  )
  delete root.dataset.ready
  root.dataset.failed = ''
  focus(first())
  if (error) console.warn('Moonwinder', error.message || error)
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fail()
})
async function open() {
  let count = 0
  view = await View.load(canvas, () => {
    const portion = ++count / 15
    begin.style.setProperty('--progress', String(portion))
    write(
      byId('load'),
      count === 15 ? 'Lighting the desk' : 'Loading · ' + Math.round(portion * 96) + '%',
    )
  })
  if (failed) return false
  const gl = view.renderer.getContext()
  const hardware =
    gl.getParameter(gl.RENDERER) === 'WebKit WebGL' && gl.getExtension('WEBGL_debug_renderer_info')
  software =
    !!hardware &&
    /swiftshader|llvmpipe|software|microsoft basic/i.test(
      gl.getParameter(hardware.UNMASKED_RENDERER_WEBGL),
    )
  if (software || !view.lens.float) automatic = 0
  view.renderer.debug.onShaderError = () => {
    throw Error('Shader compilation failed')
  }
  if (!software) await prepare(view)
  if (failed) return false
  const drop = timing(query.get('drop'))
  if (drop) run('play', drop)
  render()
  if (failed) return false
  canvas.hidden = false
  if (drop) {
    api.returned()
    if (document.hidden || still()) dialogs.handle('pause')
  }
  byId('poster').hidden = true
  write(byId('load'), 'Play')
  front.querySelectorAll('button:disabled').forEach((btn) => (btn.disabled = false))
  root.dataset.ready = ''
  requestAnimationFrame(loop)
  return true
}
const loaded = open().catch((error) => {
  fail(error)
  return false
})
window.advanceTime = async (ms) => {
  if (!Number.isFinite(ms) || ms < 0 || ms > 60000) throw RangeError('Advance 0 to 60000 ms')
  manual = true
  if (!(await loaded)) throw Error('Workshop unavailable')
  input.poll(performance.now())
  advance(ms)
  render()
  if (!document.hidden)
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}
window.render_game_to_text = () =>
  JSON.stringify({
    ready: !!view && !failed,
    failed,
    stage: stage(),
    panel: panel.open ? dialogs.name() : null,
    device: root.dataset.input,
    axes: 'cm. +X right, +Z down the screen. Angles in radians. 120 ticks per second.',
    mode: game.mode,
    tour,
    tick: game.clock,
    late: schedule.line.late,
    elapsed: game.elapsed,
    x: game.root.x,
    z: game.root.z,
    yaw: game.root.yaw,
    target: sites[game.reach ? game.next : target()],
    tracked: sites[target()],
    moons: game.keys,
    lock: game.lock,
    wind: game.wind,
    grace: game.grace,
    canWind: game.reach,
    quiet: input.quiet(),
    bell: game.bell,
    cooldown: game.cooldown,
    spotted: game.caught,
    owls: game.eyes.map(({ name, x, z, level, angle, focus, reach }) => ({
      name,
      x,
      z,
      angle,
      reach,
      level,
      state: focus.mode,
    })),
    result: game.finish,
    photo: photoFrom ? photo.config : null,
    still: still(),
    seconds,
    quality,
    software,
  })
