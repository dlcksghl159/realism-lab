/** Temporary entry for component measurement. See cost-plan.md. */
import { Run } from '../../web/route/run.js'
import { preferences } from '../../web/route/shift.js'
import { makeStage } from '../../web/route/stage.js'
import { q, runPanel } from '../../web/route/panel.js'
import { mapping } from '../../web/route/mapping.js'

const stage = await makeStage(q('canvas'))
const r = stage.renderer,
  real = r.render.bind(r)
const gl = r.getContext()
const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
const prefs = preferences()
const labels = mapping(null, () => {})
q('loadtext').hidden = true
document.body.dataset.state = 'run'
await document.fonts.load('700 15px I')
await document.fonts.load('34px B')
await document.fonts.ready
const tick = () => performance.now()
const treatments = [
  { lite: true, base: true },
  { lite: true, base: false },
  { lite: false, base: true },
  { lite: false, base: false },
]
function check() {
  if (!timer || gl.isContextLost() || gl.getError() !== gl.NO_ERROR)
    throw Error('Context or timer unavailable')
  if (gl.getParameter(timer.GPU_DISJOINT_EXT)) throw Error('GPU disjoint')
}
const pause = () => new Promise((resolve) => setTimeout(resolve, 1))

async function group(s, view, j) {
  const pending = []
  for (const shift of [0, 1, 3, 2]) {
    const id = (shift + j) % 4
    const q = gl.createQuery()
    gl.beginQuery(timer.TIME_ELAPSED_EXT, q)
    const start = tick()
    stage.draw(s.game, s.pose, view, treatments[id])
    const cpu = tick() - start
    gl.endQuery(timer.TIME_ELAPSED_EXT)
    const { calls, triangles } = r.info.render
    if (!calls || !triangles) throw Error('No geometry')
    pending.push({ q, id, cpu, calls, triangles })
  }
  gl.flush()
  const at = tick()
  while (!gl.getQueryParameter(pending.at(-1).q, gl.QUERY_RESULT_AVAILABLE)) {
    if (tick() - at > 15000) throw Error('GPU query timeout')
    await pause()
  }
  check()
  return pending.map(({ q, id, cpu, calls, triangles }) => {
    const ns = gl.getQueryParameter(q, gl.QUERY_RESULT)
    gl.deleteQuery(q)
    if (!(ns > 0 && Number.isFinite(ns))) throw Error('Missing elapsed time')
    return [id, Math.round(cpu * 1000), calls, triangles, ns]
  })
}
function run() {
  const s = new Run(prefs)
  s.reset('jump')
  return s
}
function traversal(device) {
  const s = run()
  let camera = 0,
    panel = 0,
    frames = 0,
    visible = 0,
    until = -1
  const driver = s.drive,
    g = s.game
  labels.guide.reset()
  for (let j = 1; g.phase !== 'done'; j++) {
    if (j > 500) throw Error('Driver stalled')
    s.advance((j / 30) * 1000)
    for (const [e] of s.events) {
      if (e === 'across') {
        q('toast').textContent = 'Belt cleared'
        until = g.tick + 101
      }
    }
    const a = tick()
    const view = s.camera(innerWidth / innerHeight, 1 / 30)
    const b = tick()
    stage.draw(g, s.pose, view, { lite: device === 'touch' })
    s.drive = null
    const x = tick()
    runPanel(s, stage, prefs, device, false, until, labels.guide)
    q('job').getBoundingClientRect()
    const y = tick()
    s.drive = driver
    frames++
    visible += Number(!q('guide').hidden)
    camera += b - a
    panel += y - x
  }
  if (g.cross !== 'jump' || !visible) throw Error('Incomplete run')
  return { frames, visible, camera: Math.round(camera * 1000), panel: Math.round(panel * 1000) }
}
window.profile = async ({ targets, brief }) => {
  check()
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('Full settings unavailable')
  const stats = gl.getExtension('WEBGL_debug_renderer_info')
  const gpu = stats && gl.getParameter(stats.UNMASKED_RENDERER_WEBGL)
  if (!gpu || /software|swiftshader|llvmpipe/i.test(gpu)) throw Error('Hardware GPU required')
  const device = innerWidth < 1000 ? 'touch' : 'keyboard'
  document.body.dataset.input = device
  labels.legend(device)
  await document.fonts.ready
  stage.resize(innerWidth, innerHeight)
  if (gl.drawingBufferWidth !== innerWidth || gl.drawingBufferHeight !== innerHeight)
    throw Error('Resize failed')
  r.render = real
  const s = run()
  const draws = []
  for (let frame = 1; frame <= targets.at(-1); frame++) {
    s.advance((frame / 30) * 1000)
    const view = s.camera(innerWidth / innerHeight, 1 / 30)
    if (!targets.includes(frame)) continue
    for (let j = brief ? -1 : -8; j < (brief ? 1 : 24); j++) {
      const result = await group(s, view, j + 8)
      if (j >= 0) for (const item of result) draws.push([frame, j, ...item])
    }
  }
  check()
  const cpu = []
  r.render = (scene) => scene.updateMatrixWorld()
  for (let j = brief ? 0 : -2; j < (brief ? 1 : 6); j++) {
    const sample = traversal(device)
    if (j >= 0) cpu.push(sample)
    await pause()
  }
  r.render = real
  check()
  return { gpu, device, draws, cpu }
}
