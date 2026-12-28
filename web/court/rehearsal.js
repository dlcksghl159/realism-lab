/** Isolated input and contact rehearsal on a plain floor. */
import { response } from './response.js'
import { inspect } from './orbit.js'
import { landscape } from './world.js'
import { assemble, greybox } from './stage.js'
import { Bout, HZ, cue } from './bout.js'

import { demonstrate } from './demo.js'
const query = new URLSearchParams(location.search)
const canvas = document.querySelector('canvas')
const q = (k) => document.querySelector('#' + k)
const stage = await assemble(canvas, new URL('./gear/', location.href))
const data = new URL('./gear/', location.href)
const world = query.has('yard')
  ? await landscape(stage, data, {
      bed: !query.has('bare'),
      samples: Number(query.get('msaa') ?? 4),
      ldr: query.has('ldr'),
    })
  : null
const effects = world && !query.has('plain') ? response(stage, world) : null
const floor = world ? world.paving : greybox(stage)
const { director, renderer, scene } = stage
const view = query.get('view')
if (['rehearsal', 'fit', 'steady', 'lead', 'room'].includes(view)) director.mode = view
if (query.has('reverse')) {
  director.shoulder = 1
  q('you').style.order = '-1'
  q('foe').style.order = '1'
}
const fixed = query.has('still')
const auto = query.has('replay')
const pushed = new Set()
let bout,
  playing = false,
  tick = 0
let previous = performance.now()
const move = { KeyJ: 'slash', KeyK: 'ward', Space: 'slip' }
let list = []
let speed = Number(query.get('speed')) || 0.65
function measure() {
  renderer.setSize(innerWidth, innerHeight)
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio))
}
function reset() {
  bout = new Bout({ practice: query.has('practice'), target: query.get('target') || 'end' })
  effects?.reset(bout)
  tick = 0
  director.range = 0
  previous = performance.now()
  list = []
  pushed.clear()
}
function toggle() {
  if (bout.status !== 'fight') {
    reset()
    playing = false
  }
  list = []
  pushed.clear()
  bout.interrupt()
  playing = !playing
}
function press(k) {
  if (k === 'Enter' || k === 'Escape') toggle()
  if (k === 'KeyR') {
    reset()
    playing = true
  }
  if (bout.status === 'fight' && !playing && (move[k] || /^Key[ASWD]$/.test(k))) playing = true
  if (move[k]) list.push(move[k])
  pushed.add(k)
}
window.addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (e.code === 'Space') e.preventDefault()
  press(e.code)
})
window.addEventListener('keyup', (e) => pushed.delete(e.code))
for (const b of document.querySelectorAll('button')) {
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    press(b.dataset.key)
  })
  b.addEventListener('lostpointercapture', () => pushed.delete(b.dataset.key))
}
window.addEventListener('blur', () => {
  if (playing) toggle()
})
window.addEventListener('resize', measure)
const titles = {
  cross: 'Side cut',
  crossNow: 'Parry · K',
  high: 'Overhead',
  highNow: 'Step · Space',
  opening: 'Cut · J',
  read: 'Watch the blade',
  hurt: 'Try the next one',
}
const evidence = { parry: 'Caught', hit: 'Hit', score: 'Touch', blocked: 'Armour', miss: 'Wide' }
function hud() {
  q('you').textContent = 'Heron  ' + bout.player.hp
  q('foe').textContent = bout.enemy.hp + '  Ember'
  q('title').textContent =
    bout.status === 'won'
      ? 'Victory · R'
      : bout.status === 'lost'
        ? 'Try again · R'
        : playing
          ? titles[cue(bout)]
          : bout.clock.wall
            ? 'Resume · Enter'
            : 'Start · Enter'
  q('title').style.color = cue(bout).endsWith('Now') || cue(bout) === 'opening' ? '#ffdc8d' : 'white'
  const e = bout.touch
  q('notice').textContent = e && bout.clock.wall - e.wall < 62 ? evidence[e.key] : ''
}
function advance(g) {
  if (auto) g.step(demonstrate(g))
  else
    g.step({
      side: Number(pushed.has('KeyD')) - Number(pushed.has('KeyA')),
      forward: Number(pushed.has('KeyW')) - Number(pushed.has('KeyS')),
      edges: list.splice(0),
    })
  effects?.advance(g)
}
const exhibit = query.get('study')
let spin = 0.742,
  zoom = 1,
  rise = 0.158,
  pan = null
if (world && exhibit) {
  stage.lights.cutAway.value = 0
  document.querySelectorAll('header,footer,#notice').forEach((e) => (e.style.display = 'none'))
  canvas.style.cursor = 'grab'
  canvas.style.touchAction = 'none'
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    pan = [e.clientX, e.clientY]
    playing = false
  })
  canvas.addEventListener('lostpointercapture', () => (pan = null))
  canvas.addEventListener('pointermove', (e) => {
    if (!pan) return
    spin -= (e.clientX - pan[0]) * 0.008
    rise = Math.max(0.007, Math.min(1.47, rise + (e.clientY - pan[1]) * 0.006))
    pan = [e.clientX, e.clientY]
  })
  canvas.addEventListener(
    'wheel',
    (e) => {
      zoom = Math.max(0.25, Math.min(1.55, zoom * Math.exp(0.001 * e.deltaY)))
      e.preventDefault()
    },
    { passive: false },
  )
}
function draw(t = 1, dt = 0.016, snap = false) {
  const frames = bout.image(t)
  const camera = director.frame(frames, dt, innerWidth / innerHeight, snap)
  stage.set(frames, bout.clock.wall / HZ)
  if (world && !exhibit) {
    const { costume, rig } = stage.figures[1]
    const test = query.get('edge')
    const active = ['cross', 'high'].includes(bout.enemy.action)
    costume.uniforms.finish.value = Number(test === 'steel')
    costume.uniforms.markBlade.value = world.bath.keyline.value = Number(active && test === 'border')
    if (test === 'focus') {
      const grip = rig.targets[rig.i.sword].clone().applyMatrix4(costume.mesh.matrixWorld)
      world.bath.dof.value.set(camera.position.distanceTo(grip), 2.2, 1)
    }
  }
  if (world && exhibit) {
    if (playing) spin += dt * 0.118
    const near = exhibit === 'bell'
    const gate = exhibit === 'gate'
    const span = exhibit === 'bridge'
    const wide = Math.max(37, Math.min(94, (37 * 1.36) / camera.aspect))
    if (gate || span)
      inspect(camera, world.terrace, {
        yaw: gate ? spin - 0.46 : Math.PI - 0.466 - spin,
        rise: gate ? rise - 0.117 : rise + 0.266,
        focus: gate ? 2.94 : 0.18,
        z: gate ? -18.45 : 16.68,
        distance: (gate ? 11.4 : 18.12) * zoom,
        fov: wide,
      })
    else
      inspect(camera, world.hall, {
        yaw: near ? spin - 0.698 : spin,
        distance: Math.max(near ? 2.14 : 7, (near ? 4.3 : 13.84) * zoom),
        rise: near ? rise - 0.126 : rise,
        focus: near ? 1.52 : 3.16,
        fov: wide,
      })
    stage.lights.time.value = performance.now() * 0.001
  }
  effects?.sample({ flashes: !query.has('softer') })
  if (world) world.draw(camera)
  else renderer.render(scene, camera)
  if (!exhibit) hud()
}
function loop(time) {
  const elapsed = Math.min(0.083, Math.max(0, (time - previous) / 1000))
  previous = time
  if (playing) tick += elapsed * HZ * speed
  while (tick >= 1) {
    advance(bout)
    tick--
    if (bout.resultAge > 140) {
      if (auto) reset()
      else playing = false
      break
    }
  }
  draw(tick, elapsed)
  requestAnimationFrame(loop)
}
function jump(at, data = {}) {
  reset()
  Object.assign(director, data)
  while (bout.clock.wall < at) advance(bout)
  draw(1, 1, true)
}
measure()
reset()
playing = auto
draw(1, 1, true)
window.demo = {
  effects,
  world,
  stage,
  floor,
  draw,
  toggle,
  jump,
  get bout() {
    return bout
  },
}
if (!fixed) requestAnimationFrame(loop)
else if (query.has('at')) jump(Math.min(3000, Number(query.get('at')) || 0))
