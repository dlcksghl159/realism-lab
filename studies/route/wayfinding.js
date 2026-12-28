/** Browser measurement used by signs.mjs. No scene color or depth readbacks. */
import { Matrix4 } from 'three'
import { makeStage } from '../../web/route/stage.js'
import { Run } from '../../web/route/run.js'
import { preferences } from '../../web/route/shift.js'
import { Waypoint } from '../../web/route/marker.js'
import { q, hintKeys, runPanel } from '../../web/route/panel.js'

const stage = await makeStage(q('canvas'))
// We need the exact transforms, projection and DOM rather than shaded imagery.
stage.renderer.render = (scene) => scene.updateMatrixWorld()
q('loadtext').hidden = true
document.body.dataset.state = 'run'
document.body.dataset.ready = ''
await document.fonts.load('700 15px I')
await document.fonts.load('34px B')
await document.fonts.ready

function projected(w, h, carried) {
  const { cart, cargo } = stage.parts
  const cam = stage.camera
  const projection = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
  let l = w,
    r = 0,
    t = h,
    b = 0
  function vertices(o) {
    if (!o.isMesh) return
    const m = new Matrix4().multiplyMatrices(projection, o.matrixWorld).elements
    const points = o.geometry.getAttribute('position')
    const p = points.array
    if (points.itemSize !== 3 || points.normalized) throw Error('Unexpected geometry')
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i],
        y = p[i + 1],
        z = p[i + 2]
      const depth = m[3] * x + m[7] * y + m[11] * z + m[15]
      if (depth < cam.near) continue
      const sx = ((1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) / depth) * w) / 2
      const sy = ((1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / depth) * h) / 2
      if (sx < l) l = sx
      if (sx > r) r = sx
      if (sy < t) t = sy
      if (sy > b) b = sy
    }
  }
  cart.traverseVisible(vertices)
  if (carried) cargo.traverseVisible(vertices)
  return r <= l || b <= t ? null : [Math.max(0, l), Math.max(0, t), Math.min(w, r), Math.min(h, b)]
}
function rect(el) {
  const box = el.getBoundingClientRect()
  return box.width > 0 && box.height > 0 ? [box.left, box.top, box.right, box.bottom] : null
}
function notice() {
  const labels = [
    'job',
    'timer',
    'audio',
    'expandBtn',
    'pauseBtn',
    'center',
    'use',
    'jump',
    'hint',
    'toast',
    'prompt',
    'stick',
    'shortcuts',
    'compare',
  ]
  return labels.map((k) => rect(q(k))).filter(Boolean)
}
function mark() {
  if (q('guide').hidden) return null
  const nodes = ['.plate', '.bearing']
  return nodes.map((name) => rect(q('guide').querySelector(name)))
}
window.measure = async ({ device, path, look }, inspect) => {
  const w = innerWidth,
    h = innerHeight
  const prefs = preferences()
  const shift = new Run(prefs)
  shift.reset(path)
  if (path === 'bridge') shift.yaw = 0.479
  const g = shift.game
  const marker = new Waypoint()
  document.body.dataset.input = device
  hintKeys(device)
  q('backToGame').hidden = true
  q('pauseBtn').hidden = q('shortcuts').hidden = false
  await document.fonts.ready
  const rows = []
  let until = -1
  const guide = shift.drive
  for (let frame = 1; frame <= 999 && g.phase !== 'done'; frame++) {
    const t = frame / 30
    shift.advance(t * 1000)
    for (const [event] of shift.events) {
      if (!['across', 'respawn'].includes(event)) continue
      until = g.tick + (event === 'across' ? 101 : 106)
      q('toast').textContent =
        event === 'across' ? (g.shortcut ? 'Belt cleared' : 'Bridge crossed') : 'Checkpoint restored'
    }
    if (look === 'sweep') {
      shift.yaw = 0.37 + 1.96 * t + 0.22 * Math.sin(2.74 * t)
      shift.pitch = 0.34 + 0.364 * Math.sin(1.71 * t + 0.15)
    } else if (look === 'back') {
      shift.yaw = 2.89 * Math.sin(1.34 * t + 0.28) + 0.19 * Math.cos(4.54 * t)
      shift.pitch = 0.56 + 0.45 * Math.cos(2.69 * t)
    } else if (look === 'pilot') {
      shift.yaw = 1.4 * Math.sin(t * 1.43)
      shift.pitch = 0.49 + 0.46 * Math.cos(t * 1.02)
    }
    const camera = shift.camera(w / h, 1 / 30)
    stage.draw(g, shift.pose, camera, { lite: true })
    shift.drive = null
    runPanel(shift, stage, prefs, device, false, until, null)
    const old = mark()
    if (inspect && old && g.carrying) inspect(stage, frame, 'before', old)
    runPanel(shift, stage, prefs, device, false, until, marker)
    const applied = mark()
    if (inspect && old && g.carrying) inspect(stage, frame, 'after', applied)
    shift.drive = guide
    if (!old) {
      if (applied) throw Error('Unrequested guide')
      continue
    }
    rows.push([
      frame,
      g.goal.key + '-' + g.goal.kind,
      projected(w, h, g.carrying),
      notice(),
      old,
      applied,
    ])
  }
  if (g.phase !== 'done' || g.cross !== (path === 'bridge' ? 'bridge' : 'jump'))
    throw Error('Incomplete drive')
  return { w, h, device, path, look, steps: g.tick, rows }
}
