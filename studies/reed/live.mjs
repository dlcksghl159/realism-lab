import { lab, views, error } from './pictures.mjs'
import { wetland } from '../../web/reed/wetland.mjs'
import { exposure } from './exposure.mjs'
import { holdout } from './layers.mjs'
import { angle, gate } from '../../skills/realism-lab/scripts/optics.mjs'
import { sensor, inspect } from '../../web/reed/sensor.mjs'

function setup(w, h) {
  const base = lab(w, h)
  const { renderer, gl } = base
  const revised = wetland(renderer, { layered: true })
  const pass = exposure(revised)
  const variants = { original: base.view, live: revised }
  const pose = (camera, stop) => {
    const p = base.pose(camera, stop)
    revised.camera.copy(base.view.camera)
    return p
  }
  const size = (full = false) => {
    base.size(full)
    revised.size(w, h)
  }
  return { ...base, size, pose, variants, pass }
}
export function score(a, b) {
  let high = 0,
    sum = 0
  for (let j = 0; j < a.length; j += 4)
    for (let i = j; i < j + 3; i++) {
      const d = Math.abs(a[i] - b[i])
      sum += d
      high = Math.max(high, d)
    }
  return [(sum * 4) / (a.length * 3), high]
}
const all = [...views, ...holdout]
window.developLive = ({ pictures = false, n = 1024, w = 960, h = 600 } = {}) => {
  const { pose, shot, pass, size, renderer, read, gl } = setup(w, h)
  const rows = [],
    pairs = []
  for (const camera of all) {
    for (const stop of views.includes(camera) ? [3.5, 6.3, 16] : [6.3]) {
      size(true)
      const p = pose(camera, stop)
      shot.render(p, n)
      const reference = read()
      size(false)
      for (const [mode, method] of [
        ['original', shot],
        ['live', pass],
      ]) {
        method.render({ ...p, mode: 'post' })
        const color = read()
        if (stop === 6.3 && pictures)
          pairs.push([camera.name + '-' + mode, renderer.domElement.toDataURL()])
        rows.push({ name: camera.name, stop, mode, ...error(color, reference, w, h) })
      }
    }
  }
  if (gl.getError() || gl.isContextLost()) throw Error('Live rendering error')
  return { rows, pairs }
}
function targetBytes(view) {
  const { front, pool } = view
  let width = front.width,
    height = front.height
  const footprint = (w, h) => {
    let sum = 0
    for (;;) {
      sum += 4 * w * h
      if (w === 1 && h === 1) return sum
      w = Math.max(1, w >> 1)
      h = Math.max(1, h >> 1)
    }
  }
  const { width: a, height: b } = pool.mirror
  return {
    width,
    height,
    near: footprint(width, height) + 4 * width * height,
    water: footprint(a, b) - 4 * a * b,
  }
}
window.costLive = ({ w = 960, h = 600, count = 18 } = {}) => {
  const { pose, variants, size, gl } = setup(w, h)
  const out = [],
    pixel = new Uint8Array(4)
  const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
  size(false)
  for (let j = -4; j < count; j++) {
    for (let k = 0; k < all.length; k++) {
      const c = all[(j + all.length + k) % all.length]
      const p = pose(c, 6.3)
      const list = Object.keys(variants)
      if ((j + all.indexOf(c)) % 2) list.reverse()
      for (const [order, name] of list.entries()) {
        const v = variants[name]
        v.camera.fov = angle(gate(w, h).y, p.focal)
        v.camera.updateProjectionMatrix()
        sync()
        const start = performance.now()
        v.draw(p.time, p.focus)
        const sent = performance.now()
        sync()
        const end = performance.now()
        out.push({
          w,
          h,
          j,
          camera: c.name,
          order,
          mode: name,
          submit: +(sent - start).toFixed(4),
          wait: +(end - start).toFixed(4),
        })
      }
    }
  }
  if (gl.isContextLost() || gl.getError()) throw Error('Unexpected GPU error')
  return { rows: out, storage: targetBytes(variants.live) }
}
function temporal(image, prev, target, old) {
  if (!prev) return 0
  let total = 0
  for (let i = 0; i < image.length; i += 4)
    for (let j = i; j < i + 3; j++) {
      total += Math.abs(image[j] - prev[j] - (target[j] - old[j]))
    }
  return +((total * 4) / (image.length * 3)).toFixed(6)
}
window.panLive = ({ w = 768, h = 432, n = 256, steps = 48 } = {}) => {
  const { pose, shot, pass, size, variants, gl, read } = setup(w, h)
  const v = variants.live
  const ids = sensor(v)
  const weights = v.art.children[0].material.clone()
  weights.uniforms = v.fields
  weights.fragmentShader =
    weights.fragmentShader.split('void main()')[0] +
    'void main(){gl_FragColor=vec4(0.,screenReeds().a,0.,1.);}'
  const regular = v.art.children[0].material
  const previous = {},
    rows = []
  // Alternate full and helper sizes only between series.
  const references = [],
    cameras = []
  size(true)
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    const camera = { time: 7.876 + 0.13 * t, focal: 166, target: [-427 - 202 * t, -204 + 119 * t, 33] }
    cameras.push(camera)
    shot.render(pose(camera, 6.3), n)
    references.push(read())
  }
  size()
  for (const [i, camera] of cameras.entries()) {
    const p = pose(camera, 6.3)
    for (const [mode, method] of [
      ['original', shot],
      ['live', pass],
    ]) {
      method.render({ ...p, mode: 'post' })
      const image = read()
      const ref = references[i]
      const change = temporal(image, previous[mode], ref, references[i - 1])
      previous[mode] = image
      let tagged = 0,
        changed = 0,
        max = 0,
        overlap = 0,
        eye = ''
      if (mode === 'live') {
        const frame = ids.read()
        const probe = inspect(v, frame)
        eye = +probe[probe.eye].clear.toFixed(5)
        v.art.children[0].material = weights
        v.draw(p.time, p.focus, { reusePose: true })
        const alpha = read()
        v.art.children[0].material = regular
        for (let j = 0; j < frame.raw.length; j += 4)
          if (frame.raw[j]) {
            tagged++
            const g = frame.raw[j + 1],
              d = Math.abs(g - alpha[j + 1])
            if (g > 0) overlap++
            if (d > 0) changed++
            max = Math.max(d, max)
          }
      }
      rows.push({ i, mode, change, ...error(image, ref, w, h), tagged, overlap, changed, max, eye })
    }
  }
  if (gl.isContextLost() || gl.getError()) throw Error('Pan error')
  return { rows }
}
