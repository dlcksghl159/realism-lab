/** Render only the screen rectangle around the stream. Hold storage fixed during pans. */
import { reflectors } from './strips.js'
import * as T from 'three'
import {
  mirrorPose,
  inView,
  oblique,
  visibleRect,
  crop,
} from '../../skills/realism-lab/scripts/mirror.mjs'
export const waterY = -17.78
const surface = [0, 1, 0, -waterY]
const rim = [
  [-251, -48],
  [-251, 48],
  [251, 48],
  [251, -48],
].map(([z, d]) => [-355 + 0.207 * z + d, waterY, z])

export function river(renderer, scene, eye, common, format) {
  const camera = new T.PerspectiveCamera()
  camera.matrixAutoUpdate = false
  const target = new T.WebGLRenderTarget(1, 1, { type: format, generateMipmaps: false })
  const out = common.riverMatrix.value
  const usable = common.riverRect.value
  const sky = new T.Color(0.353, 0.439, 0.456).multiplyScalar(1.18 * common.inverseGain.value)
  const background = new T.Color()
  const inverse = new T.Matrix4()
  const omit = /^(desk|case|water|grit|tuft|blooms)$/
  const remove = []
  const groups = reflectors(scene)
  common.riverMap.value = target.texture
  const info = { pixels: 0, submitted: 0, draws: 0, rect: null }
  function render(view) {
    common.mirror.value = 0
    const mode = common.riverMode.value
    info.pixels = info.submitted = info.draws = 0
    info.rect = null
    if (!mode || eye.matrixWorld.elements[13] < waterY + 0.692) return
    const pose = mirrorPose(eye.matrixWorld.elements, surface)
    camera.matrix.fromArray(pose)
    camera.updateMatrixWorld(true)
    const p = camera.projectionMatrix.copy(eye.projectionMatrix)
    // The camera right vector is reversed. Reflect off-axis lens shifts too.
    p.elements[8] *= -1
    out.multiplyMatrices(p, camera.matrixWorldInverse)
    const rect = mode === 2 ? [-1, -1, 1, 1] : visibleRect(out.elements, rim, 0.044)
    if (!rect) return
    // Align the crop with full capture texel centres. Resizing after each
    // fraction of a texel makes even a stationary reflection crawl.
    const scale = common.riverScale.value
    const w = Math.max(1, Math.ceil(view.width * scale)),
      h = Math.max(1, Math.ceil(view.height * scale))
    const [l, b, r, t] = rect
    const x = Math.floor(0.5 * w * (1 + l)),
      y = Math.floor(0.5 * h * (1 + b))
    const width = Math.ceil(0.5 * w * (1 + r)) - x,
      height = Math.ceil(0.5 * h * (1 + t)) - y
    if (width < 3 || height < 3) return
    common.riverWindow.value.set(x / w, y / h, width / w, height / h)
    p.fromArray(
      crop(p.elements, [
        (2 * x) / w - 1,
        (2 * y) / h - 1,
        (2 * (x + width)) / w - 1,
        (2 * (y + height)) / h - 1,
      ]),
    )
    inverse.copy(p).invert()
    const clip = oblique(p.elements, inverse.elements, inView(pose, surface))
    if (!clip) return
    p.fromArray(clip)
    camera.projectionMatrixInverse.copy(p).invert()
    out.multiplyMatrices(p, camera.matrixWorldInverse)
    target.setSize(w, h)
    target.viewport.set(0, 0, width, height)
    target.scissor.copy(target.viewport)
    target.scissorTest = true
    usable.set(width / w, height / h, 1 / width, 1 / height)
    info.rect = rect
    info.pixels = width * height
    for (const m of scene.children) {
      if (m.visible && (omit.test(m.name) || m.userData.noMirror)) {
        remove.push(m)
        m.visible = false
      }
    }
    renderer.getClearColor(background)
    const alpha = renderer.getClearAlpha()
    const samples = common.sampleMask.value
    const frame = renderer.info.render
    const old = renderer.info.autoReset
    const submitted = old ? 0 : frame.triangles,
      calls = old ? 0 : frame.calls
    try {
      if (mode === 1) groups.render(out, omit)
      renderer.setClearColor(sky, 1)
      common.sampleMask.value = 0
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      info.submitted = frame.triangles - submitted
      info.draws = frame.calls - calls
      common.mirror.value = 1
    } finally {
      groups.restore()
      renderer.setClearColor(background, alpha)
      common.sampleMask.value = samples
      for (const m of remove) m.visible = true
      remove.length = 0
    }
  }
  return {
    render,
    info,
    dispose() {
      groups.dispose()
      target.dispose()
      common.riverMap.value = null
    },
  }
}
