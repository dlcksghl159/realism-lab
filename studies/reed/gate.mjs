import { Mesh, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, WebGLRenderer } from 'three'
import { wetland } from '../../web/reed/wetland.mjs'
import { controls } from '../../web/reed/camera.mjs'
import { radius } from '../../skills/realism-lab/scripts/optics.mjs'
import develop from '../../web/reed/develop.glsl'

const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
const scene = wetland(renderer, { layered: LIVE_LENS, portrait: LIVE_FACE, eyeGrid: LIVE_FACE ? 3 : 1 })
const gl = renderer.getContext()
let edge = 720,
  long = 1280
const plane = new Scene()
const quad = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
const depth = { value: 0 }
plane.add(
  new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        develop.slice(0, develop.indexOf('float rand(')) +
        `uniform float testDepth;
 void main(){
    float tag=floor(blur(testDepth)*frame.y*1000.+.5);
    gl_FragColor=vec4(mod(tag,256.),mod(floor(tag/256.),256.),floor(tag/65536.),255.)/255.;
 }`,
      uniforms: { ...scene.fields, testDepth: depth },
    }),
  ),
)
function onGPU(z) {
  depth.value = z
  renderer.setScissor(0, 0, 1, 1)
  renderer.setScissorTest(true)
  renderer.render(plane, quad)
  renderer.setScissorTest(false)
  const tag = new Uint8Array(4)
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, tag)
  if (tag[3] !== 255) throw Error('Probe missing')
  return (tag[0] + 256 * tag[1] + 65536 * tag[2]) / 1000
}
function capture(focal, stop, mode, blur, trial = {}) {
  const w = mode === 'landscape' ? long : edge,
    h = mode === 'landscape' ? edge : long
  const scale = mode === 'fixed-height' ? h / 24 : edge / 24
  const control = controls()
  control.set(0, focal, w / h)
  const { camera, fields } = scene
  const original = [0.52, 0.42, 0.41, 0.46]
  scene.size(w, h, trial.ratios ?? (trial.current ? undefined : original), trial.alignment ?? 'free')
  for (const k of ['background', 'front', 'points'])
    if (trial[k]) scene[k].setSize(Math.ceil(w * trial[k]), Math.ceil(h * trial[k]))
  fields.gem.value = trial.gem ?? 1
  for (const [, group] of scene.frontPasses) group.visible = trial.show ?? true
  control.apply(camera, 0)
  fields.enabled.value = +blur
  fields.fStop.value = stop
  fields.grade.value = trial.finished ? 1 : 0
  fields.grain.value = trial.finished ? 0.016 : 0
  const state = scene.draw(1.22, null, {
    fit: mode === 'fixed-height' ? 'vertical' : 'short',
    mirror: trial.mirror ?? true,
    normalizeWater: !!trial.current,
  })
  const bytes = new Uint8Array(edge * edge * 4)
  gl.readPixels((w - edge) * 0.5, (h - edge) * 0.5, edge, edge, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
  if (trial.finished) {
    const c = document.createElement('canvas')
    c.width = c.height = edge
    c.getContext('2d').drawImage(renderer.domElement, (edge - w) * 0.5, (edge - h) * 0.5)
    return c.toDataURL('image/webp', 0.95)
  }
  const center = (p) => {
    const ndc = p.clone().project(camera)
    return [edge * 0.5 + w * 0.5 * ndc.x, edge * 0.5 + h * 0.5 * ndc.y]
  }
  const anchors = [
    state.mark.a,
    state.mark.bill,
    scene.bird.model.parent.localToWorld(state.mark.center.clone().set(-6.25, 0.22, 5.3)),
  ]
  const points = anchors.flatMap(center)
  const focus = fields.focus.value,
    mm = fields.focal.value
  const radii = blur
    ? [1120, focus, 4500].flatMap((z) => {
        const raw = Math.abs(radius(mm, stop, focus, z, scale))
        // Independent image-distance construction via the thin lens equation.
        const image = (distance) => 1 / (1 / mm - 1 / distance)
        const check = scale * 0.5 * (mm / stop) * Math.abs(1 - image(focus) / image(z))
        if (Math.abs(raw - check) > 1e-6) throw Error('Unexpected lens result')
        const capped = Math.min(raw, 0.096 * 24 * scale),
          gpu = onGPU(z)
        if (Math.abs(gpu - capped) > 0.002) throw Error('Shader ' + gpu + ' expected ' + capped)
        return [raw, capped, gpu]
      })
    : []
  return { bytes, points, mm, focus, radii }
}

function inspect(a, b) {
  const u = a.bytes,
    v = b.bytes
  const summary = { whole: [0, 0, 0, 0], sides: [0, 0, 0, 0], eye: [0, 0, 0, 0] }
  function add(arr, k) {
    arr[0]++
    for (let c = k; c < k + 3; c++) {
      arr[1] += Math.abs(u[c] - v[c])
      arr[2] += Math.abs(u[c] - u[c + 4]) + Math.abs(u[c] - u[c + 4 * edge])
      arr[3] += Math.abs(v[c] - v[c + 4]) + Math.abs(v[c] - v[c + 4 * edge])
    }
  }
  const cx = Math.round(a.points[0]),
    cy = Math.round(a.points[1])
  for (let j = 0; j < edge - 1; j++)
    for (let i = 0; i < edge - 1; i++) {
      const k = (edge * j + i) * 4
      add(summary.whole, k)
      const x = (i * 720) / edge,
        y = (j * 720) / edge
      if (((x >= 20 && x < 84) || (x >= 636 && x < 700)) && y >= 320 && y < 600) add(summary.sides, k)
      if (Math.abs(i - cx) <= 17 && Math.abs(j - cy) <= 17) add(summary.eye, k)
    }
  if (summary.eye[0] !== 35 ** 2) throw Error('Eye out of view')
  return Object.values(summary).flatMap(([n, d, dx, dy]) => [d / (3 * n), dx / (6 * n), dy / (6 * n)])
}

window.orientationSweep = (current = false, alignment = 'free') => {
  const rows = []
  for (const mm of [105, 175, 235, 319])
    for (const stop of [3.5, 6.3, 11, 22]) {
      const base = capture(mm, stop, 'landscape', true, { current, alignment })
      for (const variant of ['fixed-height', 'short', 'no-blur']) {
        const compare =
          variant === 'no-blur'
            ? capture(mm, stop, 'landscape', false, { current, alignment })
            : capture(mm, stop, variant, true, { current, alignment })
        const delta = Math.max(...base.points.map((q, i) => Math.abs(compare.points[i] - q)))
        if (delta > 0.00001 || Math.abs(compare.focus - base.focus) > 0.00001)
          throw Error('Cameras did not match')
        rows.push([
          mm,
          stop,
          variant,
          base.focus,
          compare.mm,
          delta,
          ...inspect(base, compare),
          ...base.radii,
          ...(compare.radii.length ? compare.radii : Array(9).fill(0)),
        ])
      }
    }
  return rows
}
window.gridSweep = () => {
  const variants = {
    original: {},
    half: { background: 0.5 },
    full: { background: 1 },
    front: { front: 0.5 },
    noDew: { gem: 0 },
    noForeground: { show: false },
    noMirror: { mirror: false },
    halfAndFront: { background: 0.5, front: 0.5 },
    all: { background: 0.5, front: 0.5, points: 0.4 },
    halfWithoutDew: { background: 0.5, gem: 0 },
    current: { current: true },
    currentNoMirror: { current: true, mirror: false },
    alignedOnly: { ratios: [0.5, 0.4, 0.4, 0.5] },
    mirroredOnly: { current: true, ratios: [0.52, 0.42, 0.41, 0.46] },
    aligned40: { current: true, ratios: [0.4, 0.4, 0.4, 0.4] },
    fullBank: { current: true, ratios: [1, 0.4, 0.4, 0.5] },
    clean: { background: 0.5, front: 0.5, gem: 0, mirror: false },
  }
  const list = []
  for (const [mm, n] of [
    [105, 22],
    [105, 6.3],
    [235, 6.3],
    [235, 22],
  ]) {
    for (const [key, trial] of Object.entries(variants)) {
      const a = capture(mm, n, 'landscape', true, trial),
        b = capture(mm, n, 'short', true, trial)
      const [d, , , bank, , , eye] = inspect(a, b)
      list.push({ mm, n, key, square: +d.toFixed(5), sides: +bank.toFixed(5), eye: +eye.toFixed(5) })
    }
  }
  return list
}
window.sizeSweep = (extra = false) => {
  const data = []
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [844, 390],
    [926, 428],
    [1024, 768],
    ...(extra
      ? [
          [1534, 864],
          [1170, 540],
          [1278, 718],
        ]
      : []),
  ]) {
    long = width
    edge = height
    for (const mm of [105, 235])
      for (const n of [6.3, 22])
        for (const mode of extra ? ['initial', 'free', 'center', 'border'] : ['initial', 'free']) {
          const current = mode !== 'initial',
            alignment = current ? mode : 'free'
          const a = capture(mm, n, 'landscape', true, { current, alignment }),
            b = capture(mm, n, 'short', true, { current, alignment })
          const [d, , , s, , , e] = inspect(a, b)
          data.push({
            width,
            height,
            mm,
            n,
            ...(extra
              ? {
                  mode,
                  bank: scene.background.width * scene.background.height,
                  near: scene.front.width * scene.front.height,
                  dots: scene.points.width * scene.points.height,
                  lake: scene.pool.mirror.width * scene.pool.mirror.height,
                }
              : { current: Number(current) }),
            square: +d.toFixed(6),
            sides: +s.toFixed(6),
            eye: +e.toFixed(6),
          })
        }
  }
  return data
}
window.timeGrid = () => {
  const rows = [],
    now = () => performance.now(),
    pixel = new Uint8Array(4)
  const arms = ['free', 'center', 'border']
  for (const [w, h] of [
    [1366, 768],
    [1920, 1080],
  ]) {
    const c = controls()
    const moves = [
      [0, 1, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
      [1, 0, 2],
      [0, 2, 1],
    ]
    for (const [block, order] of moves.entries())
      for (const [slot, k] of order.entries()) {
        scene.size(w, h, undefined, arms[k])
        c.set(0, 235, w / h)
        c.apply(scene.camera, 0)
        for (let i = -6; i < 20; i++) {
          const t = i < 0 ? 0.1 : 1 + (block * 20 + i) * 0.014
          const start = now()
          scene.draw(t)
          const draw = now()
          gl.readPixels(w >> 1, h >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          const end = now()
          if (pixel[3] !== 255) throw Error('Missing image')
          rows.push({
            width: w,
            height: h,
            block,
            slot,
            arm: arms[k],
            index: i,
            ms: +(end - start).toFixed(2),
            submit: +(draw - start).toFixed(2),
          })
        }
      }
  }
  if (gl.getError()) throw Error('WebGL error')
  return rows
}
window.finishedViews = () => {
  const trial = { current: true, alignment: 'border', finished: true }
  return ['landscape', 'fixed-height', 'short'].map((k) => capture(235, 6.3, k, true, trial))
}
