/** Offline instrument. Reuse the game meshes, materials and final pass. */
import * as T from 'three'
import { sequence } from '../../skills/realism-lab/scripts/sequence.mjs'
import { assemble } from '../../web/court/stage.js'
import { landscape } from '../../web/court/world.js'
import { surface } from '../../web/court/silver.js'
import { Round } from '../../web/court/round.js'
import { portraitView } from '../../web/court/bounds.js'
import { value } from '../../web/court/cloth.js'

const canvas = document.querySelector('canvas')
const base = new URL('gear/', location.href)
const stage = await assemble(canvas, base, 'guards', 'wrap')
const world = await landscape(stage, base, { bed: true, atlas: 2048 })
const { renderer: r, scene, figures, lights, director: d } = stage
const gl = r.getContext()
const { bath: b } = world
const { camera } = d
const { post } = b
lights.polish.value = lights.wind.value = 0
b.glare.value = 0.053
b.ratio = 0
const bias = value(0),
  width = value(0),
  soft = value(0),
  trim = value(0),
  coarse = value(0)
const inject = (s, a, b) => {
  if (!s.includes(a)) throw Error('Missing instrumentation hook ' + a)
  return s.replace(a, b)
}
for (const mesh of scene.children) {
  const m = mesh.material
  m.uniforms.edgeBias = bias
  m.uniforms.coarse = coarse
  let s = 'uniform float edgeBias;\n' + m.fragmentShader
  s = inject(
    s,
    'if(sceneScale>0.)return',
    `
    c=c/(1.+edgeBias*max(0.,max(max(c.x,c.y),c.z)));
    if(sceneScale>0.)return`,
  )
  m.fragmentShader = s
  m.needsUpdate = true
}
Object.assign(post.uniforms, { edgeBias: bias, shiftLod: width, soften: soft, capTrim: trim })
post.fragmentShader = inject(
  'uniform float edgeBias;uniform float shiftLod;uniform float soften;uniform float capTrim;\n' +
    post.fragmentShader,
  'return textureLod(frame,uv,lod).rgb/storage;',
  `
  vec3 v=textureLod(frame,uv,lod+shiftLod).rgb/storage;
  return v/max(.0001,1.-edgeBias*max(max(v.x,v.y),v.z));`,
)
post.fragmentShader = inject(
  post.fragmentShader,
  'if(glare>0.){',
  `
  if(soften>0.){
    vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
    vec3 a=blurred(st+dx,0.),b=blurred(st-dx,0.),u=blurred(st+dy,0.),v=blurred(st-dy,0.);
    vec3 avg=(a+b+u+v)*.25;
    vec3 l=vec3(.2126,.7152,.0722);
    float y=dot(l,c), q=dot(l,avg);
    float k=abs(y-q)/(.038+y+q);
    float f=soften*smoothstep(.08,.6,k);
    float t=abs(capTrim);
    if(capTrim>10.) {
      float hi=capTrim-10.;
      f*=(1.+2.*y)/(1.+2.*mix(q,y,f));
      f*=mix(1.,.27,smoothstep(.16,.6,min(y,q)*hi));
    }
    else if(capTrim>=0.)f/=1.+t*max(y,q);
    else f*=(1.+t*y)/(1.+t*mix(q,y,f));
    c=mix(c,avg,f);
  }
  if(glare>0.){`,
)
post.needsUpdate = true

const masks = figures.map(({ costume }) => {
  const { material } = costume.mesh
  return new T.ShaderMaterial({
    vertexShader: material.vertexShader,
    uniforms: material.uniforms,
    side: T.DoubleSide,
    fragmentShader: `varying vec4 shade;varying vec3 steel;
    void main(){gl_FragColor=vec4(1.,step(.7,shade.z),steel.x>.5 && steel.z>=.153 ? 1.:0.,1.);}`,
  })
})
const samples = {}
let view,
  round,
  targets = new Map()
function setup({ w, h, t, margins }) {
  for (const s of targets.values()) s.dispose()
  targets.clear()
  r.setSize(w, h, false)
  view = { w, h }
  round = new Round('watch', { record: false })
  d.range = 0
  d.margins = margins
  portraitView(d, h, w / h)
  b.size.set(w, h)
  pose(t)
}
function pose(t) {
  const delta = t - round.bout.clock.wall
  if (delta < 0) throw Error('Reverse seek')
  if (delta) round.advance((delta * 1000) / 120)
  const g = round.bout
  if (g.clock.wall !== t) throw Error('Pose ' + g.clock.wall + ' instead of ' + t)
  const frames = g.frames()
  d.frame(frames, delta / 120, view.w / view.h, d.range === 0)
  stage.set(frames, t / 120)
  post.uniforms.nearFar.value.set(camera.near, camera.far)
}
function shift(x, y) {
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8] += (2 * x) / view.w
  camera.projectionMatrix.elements[9] += (2 * y) / view.h
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
function target(n, aa) {
  const key = [n, aa].join()
  if (!targets.has(key)) targets.set(key, surface(view.w * n, view.h * n, b.eye.texture.type, aa, true))
  return targets.get(key)
}
const runs = {
  light: {},
  rough: { rough: 1 },
  soft: { smooth: 0.48 },
  ms2: { aa: 2 },
  ms4: { aa: 4 },
  damp: { aa: 4, weight: 0.47 },
  rough4: { aa: 4, rough: 1 },
  soft4: { aa: 4, smooth: 0.36 },
  soft2: { aa: 2, smooth: 0.39 },
  blend: { aa: 4, weight: 0.16, rough: 0.65, smooth: 0.29 },
  mix4: { aa: 4, rough: 1, smooth: 0.29 },
  low: { rough: 1, smooth: 0.42 },
  grid: { n: 2 },
  grid2: { n: 2, aa: 2 },
  grid4: { n: 2, aa: 4 },
  fold: { n: 2, smooth: 0.18, rough: 0.57 },
  cap4: { aa: 4, smooth: 0.34, rough: 1, trim: 0.55 },
  cap: { smooth: 0.49, rough: 1, trim: 0.55 },
  capHigh4: { aa: 4, smooth: 0.36, rough: 1, trim: 1.23 },
  capHigh: { smooth: 0.53, rough: 1, trim: 1.23 },
  wt4: { aa: 4, smooth: 0.32, rough: 1, trim: -0.71 },
  wt: { smooth: 0.46, rough: 1, trim: -0.71 },
  wtHigh4: { aa: 4, smooth: 0.34, rough: 1, trim: -2 },
  wtHigh: { smooth: 0.48, rough: 1, trim: -2 },
  protect4: { aa: 4, smooth: 0.33, rough: 1, trim: 11 },
  protect: { smooth: 0.47, rough: 1, trim: 11 },
  preserve2: { aa: 2, smooth: 0.405, rough: 1, trim: 12 },
  preserve4: { aa: 4, smooth: 0.33, rough: 1, trim: 12 },
  preserve: { smooth: 0.47, rough: 1, trim: 12 },
  shape4: { aa: 4, smooth: 0.33, rough: 1, trim: 14 },
  shape: { smooth: 0.47, rough: 1, trim: 14 },
  ref: { n: 4 },
  ref8: { n: 8 },
}
function show(kind, x = 0, y = 0) {
  shift(x, y)
  const { n = 1, aa = 0, weight = 0, smooth = 0, rough = 0 } = runs[kind]
  const image = target(n, aa)
  bias.value = weight
  width.value = Math.log2(n)
  trim.value = runs[kind].trim ?? 0
  b.settle.value = runs[kind].trim === 12 ? smooth : 0
  soft.value = runs[kind].trim === 12 ? 0 : smooth
  coarse.value = rough
  r.setRenderTarget(image)
  if (!(kind in samples)) samples[kind] = gl.getParameter(gl.SAMPLES)
  r.render(scene, camera)
  r.setRenderTarget(null)
  post.uniforms.frame.value = image.texture
  post.uniforms.range.value = image.depthTexture
  r.render(b.quad, b.plane)
  return canvas
}
function stats() {
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return {
    samples,
    hdr: lights.sceneScale.value === 1,
    device: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'Unknown',
    error: gl.getError(),
  }
}
window.studio = { setup, show, stats, pose, measure }
function regions(config, offsets) {
  const { w, h, t, motion = 0 } = config
  const faces = new T.WebGLRenderTarget(w * 4, h * 4)
  const high = new Uint8Array(w * h * 16 * 4)
  const region = {
    person: new Uint8Array(w * h),
    metal: new Uint8Array(w * h),
    steel: new Uint8Array(w * h),
  }
  const fixed = [...figures.map(({ costume }) => costume.mesh.material)]
  function mark(p, i, radius) {
    const x = i % w,
      y = Math.floor(i / w)
    for (let yy = Math.max(0, y - radius); yy <= Math.min(h - 1, y + radius); yy++) {
      p.fill(1, yy * w + Math.max(0, x - radius), yy * w + Math.min(w, x + radius + 1))
    }
  }
  for (const j of motion ? offsets.map((_, i) => i) : [0, offsets.length - 1]) {
    if (motion) pose(t + motion * j)
    shift(...offsets[j])
    camera.layers.set(1)
    for (const [i, { costume }] of figures.entries()) costume.mesh.material = masks[i]
    r.setRenderTarget(faces)
    r.render(scene, camera)
    r.readRenderTargetPixels(faces, 0, 0, 4 * w, 4 * h, high)
    r.setRenderTarget(null)
    for (const [i, { costume }] of figures.entries()) costume.mesh.material = fixed[i]
    camera.layers.set(0)
    for (let k = 0; k < high.length; k += 4) {
      if (!high[k]) continue
      const i = Math.floor((k / 16) % w) + Math.floor(k / (64 * w)) * w
      mark(region.person, i, 1)
      if (high[k + 1]) region.metal[i] = 1
      if (high[k + 2]) mark(region.steel, i, 1)
    }
  }
  faces.dispose()
  return region
}

function measure(config, options = {}) {
  const { w, h, t, motion = 0, step = [0.25, 0.125], count = 8 } = config
  const offsets = Array.from({ length: count }, (_, i) => step.map((v) => (i - (count - 1) / 2) * v))
  const ref = options.ref || 'ref'
  const kinds = options.kinds || Object.keys(runs).slice(0, 16)
  setup(config)
  const a = new Uint8Array(w * h * 4),
    c = new Uint8Array(w * h * 4)
  const region = regions(config, offsets)
  if (options.world) region.world = Uint8Array.from(region.person, (v) => (v ? 0 : 1))
  if (motion) setup(config)
  function get(k, x, y, bytes) {
    show(k, x, y)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
    if (gl.getError()) throw Error('GL ' + k)
  }
  const entries = Object.keys(region)
  const scores = kinds.map((k) => entries.map((key) => sequence(w, h, region[key])))
  for (const [i, [x, y]] of offsets.entries()) {
    if (motion) pose(t + i * motion)
    get(ref, x, y, a)
    for (const [j, k] of kinds.entries()) {
      get(k, x, y, c)
      for (const metric of scores[j]) metric.push(a, c)
    }
  }
  const result = {}
  const round = (n) => (Number.isFinite(n) ? Math.round(n * 10000) / 10000 : null)
  for (const [i, k] of kinds.entries()) {
    result[k] = {}
    for (const [j, key] of entries.entries()) {
      const q = Object.entries(scores[i][j].result())
      result[k][key] = Object.fromEntries(q.map(([name, n]) => [name, round(n)]))
    }
  }
  return result
}
