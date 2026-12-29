import { PerspectiveCamera, Scene, WebGLRenderer, Vector3 } from 'three'
import { bird } from '../../web/reed/bird.mjs'
import { daylight, feathers } from '../../web/reed/light.mjs'

const radians = Math.PI / 180
export function camera(yaw, pitch, ratio) {
  const cam = new PerspectiveCamera(13, ratio, 4, 4000)
  const distance = 149 / Math.tan(cam.fov * radians * 0.5)
  const az = yaw * radians,
    el = pitch * radians
  cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
  cam.position.multiplyScalar(distance).add(new Vector3(0, 32, 0))
  cam.lookAt(0, 32, 0)
  cam.updateMatrixWorld()
  return cam
}
export function silhouette(value) {
  const m = feathers(daylight())
  m.uniforms.supportMM.value = 0
  // Run the same vane cutouts before writing the binary ID.
  const cut = 'float nv=sat'
  if (!m.fragmentShader.includes(cut)) throw Error('Check discard path')
  m.fragmentShader = m.fragmentShader.replace(
    cut,
    'gl_FragColor=vec4(vec3(' + value + '.),1.); return; ' + cut,
  )
  return m
}
export function setup(m) {
  // Preserve the original wing depth for the archived cadence experiment.
  m.uniforms.supportMM.value = 0
  const stage = new Scene()
  const { model, pose, wings, fly } = bird(m)
  stage.add(model)
  model.rotation.z = 57 * radians
  model.position.set(0, 32, 0).sub(new Vector3(0, 32, 0).applyQuaternion(model.quaternion))
  pose.legs.visible = false
  pose.head.rotation.z = -57 * 0.93 * radians
  model.updateMatrixWorld()
  return { stage, pose, wings, fly }
}
export function atlas(width = 192, height = 144, n = 720) {
  const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setSize(width, height, false)
  const gl = renderer.getContext()
  const { stage, pose, wings, fly } = setup(silhouette(0))
  pose.left.material = silhouette(1)
  const views = []
  const pixels = new Uint8Array(width * height * 4)
  for (const yaw of [-128, 0, -52]) {
    const cam = camera(yaw, yaw ? 13 : 0, width / height)
    const masks = []
    for (let j = 0; j < n; j++) {
      fly(j / n, 1, 0.1)
      renderer.render(stage, cam)
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
      const tip = wings[0].tip().project(cam)
      const x = (1 + tip.x) * width * 0.5,
        y = (1 + tip.y) * height * 0.5
      let binary = '',
        area = 0,
        edge = 0
      for (let i = 0; i < width * height; i += 8) {
        let byte = 0
        for (let k = 0; k < 8; k++) {
          const bit = pixels[(i + k) * 4] > 127
          if (bit) {
            byte += 1 << k
            area++
            const u = (i + k) % width,
              v = Math.floor((i + k) / width)
            if (!u || u === width - 1 || !v || v === height - 1) edge++
          }
        }
        binary += String.fromCharCode(byte)
      }
      masks.push({ x, y, area, edge, packed: btoa(binary) })
    }
    views.push({ yaw, masks })
  }
  if (gl.getError() !== gl.NO_ERROR) throw Error('Failed to read mask')
  renderer.dispose()
  return { width, height, n, views }
}
window.atlas = atlas
