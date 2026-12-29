import * as T from 'three'
import { optics } from '../../web/line/optics.js'

const values = { raw: [0, 0], trim: [1, 0], alpha: [0, 1], both: [1, 1], ramp: [0, 2], adaptive: [0, 3] }

async function capture({ model = 'apple', quick = false } = {}) {
  const canvas = document.createElement('canvas')
  const lab = optics(canvas, { fine: true, map: 1024, samples: 4 })
  const { camera, renderer, shop } = lab
  const { common } = shop
  const gl = renderer.getContext()
  const vendor = gl.getExtension('WEBGL_debug_renderer_info')
  const gpu = vendor ? gl.getParameter(vendor.UNMASKED_RENDERER_WEBGL) : 'hidden'
  if (gl.getParameter(gl.MAX_SAMPLES) < 4) throw Error('This experiment needs 4x MSAA')
  const mesh = shop.figure(await shop.load(model))
  const { coat } = mesh.userData
  lab.scene.add(mesh)
  // Keep the shipping vertex, fragment, cutout and light path. Write white
  // instead of radiance when measuring a silhouette. Preserve output alpha.
  coat.uniforms.maskOnly = { value: 0 }
  coat.fragmentShader =
    'uniform float maskOnly;\n' +
    coat.fragmentShader.replace(
      'gl_FragColor=vec4(max(vec3(0.),color)*inverseGain,visible);',
      'gl_FragColor=vec4(mix(max(vec3(0.),color)*inverseGain,vec3(1.),maskOnly),visible);',
    )
  if (!coat.fragmentShader.includes('maskOnly);') && !coat.fragmentShader.includes('maskOnly),'))
    throw Error('Missing probe')
  renderer.setClearColor(0x000000, 0)
  common.inverseGain.value = 0.506
  common.wind.value = 0
  const w = 192,
    h = 160
  lab.resize(w, h)
  const make = (q) => new T.WebGLRenderTarget(w * q, h * q, { samples: 4 })
  const target = make(1),
    large = make(4)
  const bytes = new Uint8Array(w * h * 4 * 16)
  const center = [0, 33, 0]
  function render(mode, scale, t, mask, normals) {
    const dst = scale === 1 ? target : large
    common.trimMask.value = values[mode][0]
    common.sampleMask.value = values[mode][1]
    common.leafMode.value = normals
    coat.uniforms.maskOnly.value = +mask
    const m = camera.projectionMatrix.elements
    m[8] = ((t - 3.5) * 0.43) / w
    m[9] = (Math.sin(t * 0.94) * 0.37) / h
    renderer.setRenderTarget(dst)
    renderer.render(lab.scene, camera)
    renderer.setRenderTarget(null)
    renderer.readRenderTargetPixels(dst, 0, 0, dst.width, dst.height, bytes)
    const field = new Float32Array(w * h)
    for (let y = 0, k = 0; y < h; y++)
      for (let x = 0; x < w; x++, k++) {
        let sum = 0
        for (let a = 0; a < scale; a++)
          for (let b = 0; b < scale; b++) {
            const i = ((y * scale + a) * dst.width + x * scale + b) * 4
            sum += mask ? bytes[i] : 0.2126 * bytes[i] + 0.7152 * bytes[i + 1] + 0.0722 * bytes[i + 2]
          }
        field[k] = sum / (255 * scale * scale)
      }
    return field
  }

  function compare(mask, width, modes, quantity) {
    // Keep a common pose and shadow resolution through a subpixel pan.
    common.trimMask.value = 0
    lab.frame({ width, at: center, az: -0.314, el: 0.276, fov: 18 })
    lab.illuminate(center, 156)
    const sums = modes.map(() => ({ mass: 0, ref: 0, abs: 0, motion: 0, base: 0 }))
    let last = modes.map(() => null)
    for (let i = 0; i < (quick ? 3 : 8); i++) {
      const refs = {}
      for (const [j, [key, normal]] of modes.entries()) {
        const ref = (refs[normal] ??= render('raw', 4, i, mask, normal))
        const data = render(key, 1, i, mask, normal)
        const m = sums[j]
        for (let k = 0; k < data.length; k++) {
          const e = data[k] - ref[k]
          m.mass += data[k]
          m.ref += ref[k]
          m.abs += Math.abs(e)
          if (i) {
            m.motion += Math.abs(e - last[j][k])
            m.base += ref[k]
          }
          data[k] = e
        }
        last[j] = data
      }
    }
    const metrics = {}
    for (const [j, [key, n]] of modes.entries()) {
      const { ref, mass, abs, motion, base } = sums[j]
      if (!ref || !base || !mass || gl.getError() !== gl.NO_ERROR) throw Error('Empty or invalid frame')
      metrics[key + '-' + n] = [mass / ref - 1, abs / ref, motion / base].map((n) => +n.toFixed(6))
    }
    return { quantity, width, metrics }
  }
  const rows = []
  for (const width of quick ? [277] : [112, 275, 682]) {
    const masks = Object.keys(values).map((key) => [key, 2])
    rows.push(compare(true, width, masks, 'mask'))
    rows.push(
      compare(
        false,
        width,
        [
          ...masks,
          ['both', 0],
          ['both', 1],
          ['both', 3],
          ['ramp', 3],
          ['adaptive', 0],
          ['adaptive', 1],
          ['adaptive', 3],
        ],
        'linear',
      ),
    )
  }
  large.dispose()
  target.dispose()
  lab.dispose()
  return { model, gpu, rows }
}
window.capture = capture
