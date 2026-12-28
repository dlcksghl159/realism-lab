/** In-engine camera edit. 120 ticks per second, no teleporting or retiming the run. */
import { View } from '../../web/moon/view.js'
import { frame, portrait, tableau } from '../../web/moon/camera.js'
import { Night } from '../../web/moon/night.js'
import { indicators } from '../../web/moon/hud.js'
import { configure } from '../../web/moon/prefs.js'
import { byId, glyphs } from '../../web/moon/ui.js'
import { pilot, paths } from './crossings.mjs'

const clamp = (v) => Math.min(1, Math.max(0, v))

// Distances in centimetres. Truck with the beetle unless this shot has a fixed mark.
function shot(t, bell) {
  if (t < 164) {
    const k = t / 164
    return {
      eye: [-6.61 + 2 * k, 3.8 + 7.05 * k, 11.42 - 4.5 * k],
      aim: [-1.1, 1.37, 0],
      depth: 1.18,
      aperture: 0.224,
      fov: 30,
    }
  }
  if (t < 292) {
    const k = (t - 164) / 128
    return {
      at: [bell.x, bell.z],
      eye: [-2.85 + 0.96 * k, 2.89 - 1.12 * k, 5.45 - 0.65 * k],
      aim: [0, 0.524, 0],
      depth: 0.474,
      aperture: 0.183,
      fov: 26,
      exposure: 1.28,
    }
  }
  if (t < 428) {
    const k = (t - 292) / 136
    return {
      at: [-18, 2],
      eye: [-11.78 + 1.22 * k, 6.28 - 1.8 * k, 13.05 - 2.1 * k],
      aim: [-0.43, 3.546, 0.71],
      depth: 2.1,
      aperture: 0.29,
      fov: 32,
      exposure: 1.46,
      glow: 0.31,
    }
  }
  if (t < 668) {
    const k = (t - 428) / 240
    return {
      eye: [-8.47 + 2.57 * k, 4.76 + 3.24 * k, 7.28 + 1.61 * k],
      aim: [-0.35, 1.53, 0],
      aperture: 0.229,
      depth: 1.3,
      fov: 33,
      exposure: 1.195,
    }
  }
  if (t < 1124) return null
  if (t < 1412) {
    const k = (t - 1124) / 288
    return {
      eye: [6.62 - 3.44 * k, 7.45 - 4.52 * k, 9.17 + 2.91 * k],
      aim: [1.57, 1.39, 0],
      depth: 1.46,
      fov: 33,
      aperture: 0.234,
    }
  }
  if (t < 1696) {
    const k = (t - 1412) / 284
    return {
      eye: [-8.62 + 3.34 * k, 7.26 + 4.07 * k, 8.52 - 1.81 * k],
      aim: [0, 1.37, 0],
      depth: 1.95,
      fov: 31,
      aperture: 0.242,
      exposure: 1.24,
    }
  }
  if (t < 2100) return null
  if (t < 2496) {
    const k = (t - 2100) / 396
    return {
      eye: [10.84 - 6.52 * k, 6.54 - 3 * k, 8.83 + 3.42 * k],
      aim: [0.4, 1.46, 0],
      depth: 1.74,
      aperture: 0.241,
      fov: 32,
      exposure: 1.247,
    }
  }
  if (t < 2704) return null
  if (t < 3000) {
    const k = (t - 2704) / 296
    return {
      eye: [-8.88 + 1.83 * k, 3.47 - 1.2 * k, 9.46 + 1.43 * k],
      aim: [-0.76, 1.38, 0],
      depth: 1.64,
      aperture: 0.241,
      fov: 32,
    }
  }
  const k = clamp((t - 3000) / 290)
  return {
    eye: [-6.98 + 2.45 * k, 8.82 + 6.55 * k, 10.64 - 5 * k],
    aim: [0, 1.31, 0],
    fov: 29 + 8 * k,
    depth: 1.65,
    aperture: 0.253,
    exposure: 1.21,
  }
}
export async function build() {
  glyphs()
  const canvas = byId('surface')
  const view = await View.load(canvas)
  view.renderer.debug.onShaderError = () => {
    throw Error('Shader compilation failed')
  }
  view.size(innerWidth, innerHeight, 4)
  const stand = portrait()
  let game, steer
  const hud = indicators(configure())
  const front = byId('front'),
    play = byId('play')
  for (const el of front.querySelectorAll('.begin,.edge')) el.hidden = true
  byId('poster').hidden = true
  canvas.hidden = false
  function reset() {
    game = new Night()
    steer = pilot(game, paths.west)
    hud.reset('late')
  }
  reset()
  function render({ tick, uncut = false }) {
    front.hidden = tick >= 0
    play.hidden = true
    if (tick < 0) {
      tableau(view, stand, { page: 'title', t: 5.75 + tick / 120 })
      return 'title'
    }
    if (game.clock > tick) reset()
    while (game.clock < tick && !game.finish) {
      const events = game.step({ ...steer(), bell: game.clock === 90 })
      for (const event of events) hud.handle(game, event)
    }
    if (game.finish) {
      if (game.finish !== 'won' || game.clock !== 3290) throw Error('Route changed')
      tableau(view, game, { page: 'win', t: (tick - game.clock) / 120 })
      return 'clock'
    }
    const setup = uncut ? null : shot(tick, game.bell)
    if (!setup) {
      play.hidden = false
      tableau(view, game, { page: 'play' })
      hud.render(game, game.next, false, 'late')
      return 'play'
    }
    const { eye, aim, at = [game.root.x, game.root.z], glow = 1, exposure = 1.298 } = setup
    const shift = ([x, y, z]) => [x + at[0], y, z + at[1]]
    view.state(game)
    view.pose(game.pose())
    frame(view, { ...setup, eye: shift(eye), aim: shift(aim), exposure })
    const u = view.uniforms
    u.watch.value = glow
    u.guidance.value = 1
    u.playerLight.value = 0.58
    u.raysOn.value = glow
    u.polish.value = 0.92
    view.gloss.resolution = 0.56
    view.lens.high = true
    view.lens.display.bloom.value = 0.103
    view.draw()
    return 'detail'
  }
  render({ tick: -384 })
  await document.fonts.ready
  window.drawCut = render
}
build().catch((e) => {
  document.body.textContent = String(e.stack)
  throw e
})
