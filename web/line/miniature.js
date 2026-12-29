/** Loaded on demand. A browser without WebGL2 can play all orders on the diagram. */
import { weather } from './cycles.mjs'
import { optics } from './optics.js'
import { valley } from './valley.js'
import { railway } from './railway.js'
import { plume } from './steam.js'

export async function miniature(canvas, small = false, progress = () => {}) {
  const lab = optics(canvas, { fine: !small, map: small ? 1368 : 2720, room: !small })
  let rail,
    land,
    steam,
    closed = false
  const { common } = lab.shop
  lab.renderer.setClearColor(0x112b23, 1)
  common.sun.value.set(-0.794, 1.061, -0.401).normalize()
  lab.print.exposure.value = 1.06
  const load = lab.shop.load
  let count = 0
  lab.shop.load = async (...args) => {
    const model = await load(...args)
    if (!closed) progress(++count)
    return model
  }
  function dispose() {
    closed = true
    steam?.dispose()
    lab.scene.traverse((m) => {
      if (m.isInstancedMesh) m.dispose()
    })
    lab.dispose()
  }
  try {
    const tasks = await Promise.allSettled([
      railway(lab, { small }),
      valley(lab, { small }),
      lab.studio?.load(),
    ])
    const missing = tasks.find((t) => t.status === 'rejected')
    if (missing) throw missing.reason
    rail = tasks[0].value
    land = tasks[1].value
    steam = plume(lab)
  } catch (e) {
    dispose()
    throw e
  }
  const gl = lab.renderer.getContext()
  let problem = false
  lab.renderer.debug.onShaderError = () => {
    problem = true
  }
  function draw(
    w,
    h,
    {
      shot,
      frame,
      time = 0,
      cycle = false,
      contact = 1,
      assembly = 1,
      shadow = 1,
      wear = 1,
      ao = 1,
      leaf = 3,
      wind = 1,
      steam: amount = 1,
      history = () => shot,
      environment = 1,
      mirror = small ? 0 : 1,
      lit = '',
      samples = 1,
      pass,
      aperture = 0,
      exposure = 1.06,
      density = small ? 0.434 : 0.59,
      blur = 0.95,
      roomGain = 0.287,
      sun = [-0.794, 1.061, -0.401],
      key,
    },
  ) {
    if (closed || gl.isContextLost()) throw Error('3D view unavailable')
    lab.resize(w, h)
    lab.frame(frame)
    common.sun.value.fromArray(sun).normalize()
    lab.print.exposure.value = exposure
    common.jointVisibility.value = assembly
    common.occlusion.value = ao
    common.shadow.value = shadow
    common.wear.value = wear
    common.contactStrength.value = contact
    common.riverMode.value = mirror
    common.riverScale.value = density
    common.leafMode.value = leaf
    common.wind.value = wind
    common.probeWeight.value = environment
    common.softness.value = blur
    common.backgroundGain.value = roomGain
    lab.studio?.show(!!environment)
    rail.pose(shot, lit)
    land.time(time)
    const repeat = cycle ? time : 0
    weather(common, repeat)
    steam.set(time, history, amount, repeat)
    const full = frame.width > 641
    const width = frame.lightWidth ?? (full ? 1150 : Math.max(220, frame.width * 1.34))
    lab.illuminate(key ?? (full ? [0, 0, 0] : frame.at), width)
    if (pass) lab.sample(pass.index, aperture, pass.last)
    else if (samples <= 1) lab.draw()
    else for (let i = 0; i < samples; i++) lab.sample(i, aperture, i === samples - 1)
    if (problem) throw Error('Unsupported shaders')
  }
  return { draw, dispose, small }
}
