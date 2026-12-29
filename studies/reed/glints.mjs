import * as T from 'three'
import { wetland } from '../../web/reed/wetland.mjs'
import { angle } from '../../skills/realism-lab/scripts/optics.mjs'

function display(c) {
  return Math.pow(c / 255, 2.2)
}
function metrics(data, side, scale, ref = null) {
  const n = side * side
  const sums = new Float64Array(n),
    t = side * scale
  let crop = 0,
    high = 0
  for (let i = 0; i < n * scale * scale; i++) {
    const j = i * 4
    if (!data[j + 2]) continue
    const x = i % t,
      y = (i - x) / t
    const p = Math.floor(y / scale) * side + Math.floor(x / scale)
    sums[p] += (display(data[j]) - display(data[j + 1])) / (scale * scale)
    if (x === 0 || y === 0 || x === t - 1 || y === t - 1) crop++
  }
  let light = 0,
    diff = 0,
    err = 0
  for (let i = 0; i < n; i++) {
    const value = sums[i]
    light += value
    if (value > high) high = value
    const d = ref ? Math.abs(value - ref[i]) : 0
    diff += d
    err = Math.max(d, err)
  }
  const round = (n) => +n.toFixed(6)
  return {
    sums,
    result: { crop, light: round(light), peak: round(high), l1: round(diff), worst: round(err) },
  }
}
function instrument(material) {
  const key = 'gl_FragColor=vec4(cornea(reflected,nv,local.x,b,lit,direct),1.);'
  if (!material.fragmentShader.includes(key)) throw Error('Check eye output')
  material.fragmentShader = material.fragmentShader
    .replace('uniform int eyeGrid;', 'uniform int eyeGrid; vec3 matte;')
    .replace(
      'result+=vec3(1.,.984,.962)*direct*(pin*1.26+halo*halo*.149);',
      'matte=(result+vec3(1.,.984,.962)*direct*halo*halo*.149)*shadow; result+=vec3(1.,.984,.962)*direct*(pin*1.26+halo*halo*.149);',
    )
    .replace('float nv=sat', 'if(k<7.5){gl_FragColor=vec4(0.);return;} float nv=sat')
    .replace(
      key,
      `
   vec3 withSun=cornea(reflected,nv,local.x,b,lit,direct);
   vec3 w=vec3(.2126,.7152,.0722);
   gl_FragColor=vec4(dot(withSun,w),dot(matte,w),1.,1.);`,
    )
}
window.glints = ({ phases = 8, scale = 8 }) => {
  const renderer = new T.WebGLRenderer()
  const gl = renderer.getContext()
  const v = wetland(renderer, { portrait: true })
  const camera = v.camera
  const actor = v.bird.pose.head
  instrument(v.material)
  v.size(512, 288)
  const out = []
  const read = (samples) => new T.WebGLRenderTarget(1, 1, { samples })
  const small = read(0),
    aa = read(4),
    big = read(0)
  const profiles = [
    [360, 235, 36],
    [720, 235, 52],
    [1080, 235, 68],
    [432, 945, 100],
  ]
  for (const time of [0.1, 1.22]) {
    v.draw(time)
    for (const [h, f, side] of profiles) {
      const w = h * 2
      const origin = f === 945 ? [-160, 185, 1650] : [0, 158, 1850]
      camera.clearViewOffset()
      camera.position.set(...origin)
      camera.aspect = w / h
      camera.fov = angle(24, f)
      camera.lookAt(...(f === 945 ? [-29, 78, 12] : [-15, 36, 0]))
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const eye = v.bird.markers().a.project(camera)
      const left = Math.round(w * 0.5 * (eye.x + 1) - side * 0.5)
      const top = Math.round(h * 0.5 * (1 - eye.y) - side * 0.5)
      const pixels = new Uint8Array(side * side * 4),
        ref = new Uint8Array(pixels.length * scale * scale)
      for (let j = 0; j < phases; j++)
        for (let i = 0; i < phases; i++) {
          camera.setViewOffset(w, h, left + i / phases, top + j / phases, side, side)
          let truth
          for (const [mode, target, n] of [
            ['reference', big, 1],
            ['single', small, 1],
            ['msaa', aa, 1],
            ['four', aa, 2],
            ['nine', aa, 3],
            ['sixteen', aa, 4],
            ['off', aa, 0],
          ]) {
            const m = target === big ? scale : 1,
              k = side * m
            target.setSize(k, k)
            v.material.uniforms.eyeGrid.value = n
            renderer.setRenderTarget(target)
            renderer.render(actor, camera)
            renderer.setRenderTarget(null)
            const buffer = m === 1 ? pixels : ref
            renderer.readRenderTargetPixels(target, 0, 0, k, k, buffer)
            const { sums, result } = metrics(buffer, side, m, truth)
            if (target === big) truth = sums
            out.push({ time, h, f, side, i, j, mode, ...result })
          }
        }
    }
  }
  if (gl.getError() || gl.isContextLost()) throw Error('Rendering failed')
  return out
}
