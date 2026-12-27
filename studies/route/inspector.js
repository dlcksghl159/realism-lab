/** Render the same poses used by the numerical tests. Do not include this in the player. */
import { Shift, preferences } from '../../web/route/shift.js'
import { Chase } from '../../web/route/chase.js'
import { makeGuard } from '../../web/route/protect.js'
import { padding } from '../../web/route/envelope.js'
import { makeStage } from '../../web/route/stage.js'
import { Waypoint } from '../../web/route/marker.js'
import { q, hintKeys, runPanel } from '../../web/route/panel.js'
import { Run } from '../../web/route/run.js'
import { cover, posterPose } from '../../web/route/post.js'

const Guard = makeGuard(padding)
const stage = await makeStage(q('canvas'))
const render = stage.renderer.render.bind(stage.renderer)
const measure = (scene) => scene.updateMatrixWorld()
const prefs = preferences()
const w = innerWidth,
  h = innerHeight,
  aspect = w / h
stage.resize(w, h)
const ctx = stage.renderer.getContext()
const debug = ctx.getExtension('WEBGL_debug_renderer_info')
window.model = debug && ctx.getParameter(debug.UNMASKED_RENDERER_WEBGL)
q('loadtext').hidden = true
document.body.dataset.state = 'run'
document.body.dataset.ready = ''
hintKeys('keyboard')
await document.fonts.load('700 15px I')
await document.fonts.load('34px B')
await document.fonts.ready
const layout = new Waypoint()
function rect(el) {
  const b = el.getBoundingClientRect()
  return [b.left, b.top, b.right, b.bottom]
}
function mark() {
  return q('guide').hidden ? null : ['.plate', '.bearing'].map((k) => rect(q('guide').querySelector(k)))
}
let previous = -1,
  model,
  authored,
  covered,
  marks,
  until,
  pose
function setUI(on) {
  q('inGame').hidden = !on
  q('chrome').hidden = !on
}
window.replay = (test, id, rate, after, draw) => {
  const labels = test === 'mark'
  setUI(labels)
  if (previous < 0 || previous > id) {
    layout.reset()
    model = test === 'pan' ? new Shift() : new Run(prefs)
    model.reset('jump')
    authored = new Chase()
    covered = new Guard()
    previous = test === 'pan' ? -1 : 0
    until = -1
  }
  const s = model,
    g = s.game
  const intro = test === 'title'
  if (intro) {
    pose = cover(aspect, 0, true)
    stage.draw(g, posterPose(s.pose), pose, { comfort: true, base: !after })
    return { pose }
  }
  for (let j = previous + 1; j <= id; j++) {
    const t = j / rate
    s.advance(t * 1000)
    for (const [event] of s.events) {
      if (!['across', 'respawn'].includes(event)) continue
      until = g.tick + (event === 'across' ? 101 : 106)
      q('toast').textContent =
        event === 'across' ? (g.shortcut ? 'Belt cleared' : 'Bridge crossed') : 'Checkpoint restored'
    }
    if (test === 'pan') {
      const yaw = 0.81 + 2.13 * t + 0.61 * Math.sin(1.33 * t)
      const pitch = 0.5 + 0.56 * Math.cos(1.85 * t)
      if (s.events.some(([e]) => e === 'respawn')) {
        authored.reset()
        covered.reset()
      }
      pose = [authored, covered].map((view) =>
        view.update(s.pose, aspect, 1 / rate, { yaw, pitch, forecast: true }),
      )
    } else {
      pose = s.camera(aspect, 1 / rate)
      if (labels) {
        stage.renderer.render = measure
        stage.draw(g, s.pose, pose, { lite: true })
        const driver = s.drive
        s.drive = null
        runPanel(s, stage, prefs, 'keyboard', false, until, null)
        const old = mark()
        runPanel(s, stage, prefs, 'keyboard', false, until, layout)
        const revised = mark()
        // Snapshot only the two marker styles. Restoring does not advance placement history.
        const el = q('guide')
        const placed = { cls: el.className, style: el.getAttribute('style'), hidden: el.hidden }
        runPanel(s, stage, prefs, 'keyboard', false, until, null)
        const raw = { cls: el.className, style: el.getAttribute('style'), hidden: el.hidden }
        marks = { old, revised, raw, placed }
        el.className = placed.cls
        el.setAttribute('style', placed.style || '')
        el.hidden = placed.hidden
        s.drive = driver
      }
    }
  }
  previous = id
  stage.renderer.render = render
  const camera = test === 'pan' ? pose[+after] : pose
  if (draw) stage.draw(g, s.pose, camera, { base: test === 'light' && !after, lite: labels })
  if (labels) {
    const el = q('guide'),
      ui = after ? marks.placed : marks.raw
    el.className = ui.cls
    el.setAttribute('style', ui.style || '')
    el.hidden = ui.hidden
  }
  if (ctx.getError() !== 0 || ctx.isContextLost()) throw Error('Graphics failure')
  return {
    eye: camera.eye,
    distance: camera.distance,
    mark: labels ? mark() : null,
    tick: g.tick,
    location: [s.pose.x, s.pose.y, s.pose.z],
  }
}
