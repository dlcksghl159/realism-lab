import { Color, MeshBasicMaterial, WebGLRenderer } from 'three'
import { wetland } from '../../web/reed/wetland.mjs'
import { silhouette } from './raster.mjs'

const width = 1200,
  height = 750
const pixels = (gl) => {
  const storage = new Uint8Array(width * height * 4)
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, storage)
  return storage
}
function crop(v, gl) {
  const mats = new Map()
  const control = silhouette(0),
    white = silhouette(1)
  const black = new MeshBasicMaterial({ color: new Color(0, 0, 0) })
  v.hero.traverse((o) => {
    if (!o.isMesh || o === v.pool.cover) return
    mats.set(o, o.material)
    o.material = o === v.bird.pose.left ? white : o.material === v.material ? control : black
  })
  v.renderer.render(v.hero, v.camera)
  const mask = pixels(gl),
    indices = []
  for (let y = 2; y < height - 2; y++)
    for (let x = 2; x < width - 2; x++) {
      const k = (y * width + x) * 4
      if (mask[k] !== 255) continue
      let safe = true
      for (let j = -2; j <= 2 && safe; j++)
        for (let i = -2; i <= 2; i++)
          if (mask[k + (j * width + i) * 4] !== 255) {
            safe = false
            break
          }
      if (safe) indices.push(k)
    }
  for (const [m, mat] of mats) m.material = mat
  control.dispose()
  white.dispose()
  black.dispose()
  if (indices.length < 1200) throw Error('Mask too small')
  return indices
}
function compare(a, b, ids) {
  let sum = 0,
    high = 0,
    changes = 0
  for (const i of ids)
    for (let j = 0; j < 3; j++) {
      const d = Math.abs(a[i + j] - b[i + j])
      sum += d
      if (d > high) high = d
      if (d !== 0) changes++
    }
  return { mae: sum / (3 * ids.length), peak: high, changes }
}
function stats(image, ids) {
  let blue = 0,
    clip = 0
  const weights = new Float32Array(width * height),
    ordered = ids.slice()
  for (const i of ids) {
    const r = image[i],
      g = image[i + 1],
      b = image[i + 2]
    blue += b - g
    if (Math.max(r, g, b) >= 254) clip++
    weights[i >> 2] = 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  ordered.sort((a, b) => weights[b >> 2] - weights[a >> 2])
  const n = Math.ceil(ids.length * 0.1)
  let x = 0,
    y = 0
  for (let j = 0; j < n; j++) {
    const k = ordered[j] >> 2
    x += (k % width) + 0.5
    y += height - Math.floor(k / width) - 0.5
  }
  return { bg: blue / ids.length, clip, cx: x / n, cy: y / n }
}
window.measure = (rolloff = 1) => {
  const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
  const gl = renderer.getContext()
  const v = wetland(renderer, { layered: LIVE_LENS, portrait: LIVE_FACE, eyeGrid: LIVE_FACE ? 3 : 1 })
  v.size(width, height)
  v.material.uniforms.rolloff.value = rolloff
  const clock = 0.1
  const capture = (effect) => {
    v.material.uniforms.colorShift.value = effect
    v.draw(clock)
    return pixels(gl)
  }
  const output = []
  for (const fov of [5.84, 2.95]) {
    v.camera.fov = fov
    v.camera.lookAt(...(fov < 3 ? [14, 36, 0] : [-12, 36, 0]))
    v.camera.updateProjectionMatrix()
    capture(1)
    const ids = crop(v, gl)
    for (let j = 0; j < 15; j++) {
      const yaw = -80 + 15 * j
      const angle = (yaw * Math.PI) / 180
      v.common.sun.value.set(Math.sin(angle), 0.72, Math.cos(angle)).normalize()
      const a = capture(j % 2),
        b = capture(1 - (j % 2)),
        repeat = capture(j % 2)
      output.push({
        fov,
        yaw,
        pixels: ids.length,
        off: stats(j % 2 ? b : a, ids),
        on: stats(j % 2 ? a : b, ids),
        pair: compare(a, b, ids),
        repeat: compare(a, repeat, ids),
      })
    }
  }
  if (gl.getError() !== gl.NO_ERROR) throw Error('Failed to render')
  renderer.dispose()
  return output
}
