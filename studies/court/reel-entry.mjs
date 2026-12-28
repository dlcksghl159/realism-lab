/** Render subframes from the game and its own camera and post passes. */
import './lens.mjs'
import { PerspectiveCamera, Vector3 } from 'three'
import { Bout } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'

const { stage, world, fx } = window.studio
const camera = new PerspectiveCamera(42, 1, 0.055, 440)
const result = document.createElement('canvas')
const ctx = result.getContext('2d', { alpha: false })
const grasp = new URLSearchParams(location.search).get('costume') !== 'original'
for (const u of stage.figures) u.rig.fitted = grasp
let g, setup
function sample(shot, dx, dy) {
  const { t, eye, focus, fov, aperture, bend, target, flashes, effects } = shot
  const key = [target, bend].join()
  if (!g || setup !== key || Math.ceil(t) < g.clock.wall) {
    setup = key
    g = new Bout({ target, bend, grasp, resist: 'firm' })
    fx.reset(g)
  }
  while (g.clock.wall < Math.ceil(t)) {
    g.step(demonstrate(g))
    fx.advance(g)
  }
  const current = g.image(1 + t - g.clock.wall)
  stage.set(current, t / 120)
  camera.position.set(...eye)
  camera.fov = fov
  camera.lookAt(...focus)
  const { width: w, height: h } = result
  camera.setViewOffset(w, h, dx, dy, w, h)
  camera.updateMatrixWorld()
  world.bath.dof.value.set(camera.position.distanceTo(new Vector3(...focus)), aperture, 1)
  fx.leaves.leaves.visible = fx.leaves.shade.visible = effects
  fx.leaves.sample()
  fx.forge.sample(t, flashes && effects && (!g.touch || g.touch.wall <= t))
  world.draw(camera)
  return stage.renderer.domElement
}
function draw(width, height, shots, format = 'image/jpeg') {
  if (result.width !== width || result.height !== height) {
    result.width = width
    result.height = height
    stage.renderer.setSize(width, height)
  }
  const taps =
    shots.length === 4
      ? [
          [-0.125, -0.375],
          [0.375, -0.125],
          [-0.375, 0.125],
          [0.125, 0.375],
        ]
      : [[0, 0]]
  for (const [i, shot] of shots.entries()) {
    const src = sample(shot, ...taps[i])
    ctx.globalAlpha = 1 / (i + 1)
    ctx.drawImage(src, 0, 0)
  }
  return result.toDataURL(format, 0.988).split(',')[1]
}
window.studio.draw = draw
