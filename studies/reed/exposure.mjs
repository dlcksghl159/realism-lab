import * as T from 'three'
import { angle, gate, pupil, disk, offAxis } from '../../skills/realism-lab/scripts/optics.mjs'

function surface(type) {
  return new T.WebGLRenderTarget(1, 1, {
    type,
    depthBuffer: false,
    magFilter: T.NearestFilter,
    minFilter: T.NearestFilter,
  })
}
const vertexShader = `varying vec2 coord;
void main(){
 coord=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`
function plane(uniforms, main) {
  const t = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      depthWrite: false,
      depthTest: false,
      fragmentShader: 'varying vec2 coord;\n' + main,
    }),
  )
  t.frustumCulled = false
  return t
}
export function exposure(view) {
  const { renderer, camera, fields } = view
  if (!renderer.extensions.has('EXT_color_buffer_float'))
    throw Error('Offline rendering requires float render targets')
  const pass = surface(T.HalfFloatType)
  let history = surface(T.FloatType),
    next = surface(T.FloatType)
  const orthographic = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const sampler = {
    current: { value: pass.texture },
    last: { value: null },
    factor: { value: 1 },
  }
  const collect = plane(
    sampler,
    `
 uniform sampler2D current,last;
 uniform float factor;
 void main(){
   vec3 color=pow(max(texture2D(current,coord).rgb,vec3(0.)),vec3(2.2));
   if(factor<1.) color=mix(texture2D(last,coord).rgb,color,factor);
   gl_FragColor=vec4(color,1.);
 }`,
  )
  const paper = { source: { value: null }, grade: { value: 0 } }
  const output = plane(
    paper,
    `
 uniform sampler2D source;
 uniform float grade;
 void main(){
   vec3 c=pow(max(texture2D(source,coord).rgb,vec3(0.)),vec3(1./2.2));
   vec2 pos=coord*2.-1.;
   float luma=dot(c,vec3(.23,.66,.11));
   vec3 lift=vec3(.014,.039,.038)*(1.-smoothstep(.0,.42,luma));
   vec3 film=lift+c*(vec3(1.104,1.028,.954)+.068*c);
   film=mix(vec3(luma),film,1.042);
   film*=1.-.13*dot(pos,pos);
   film+=vec3(1.,.84,.53)*.039*smoothstep(.04,.92,luma);
   gl_FragColor=vec4(mix(c,film,grade),1.);
 }`,
  )
  const origin = new T.Vector3()
  let count = 0
  function sample({
    time,
    focus,
    focal,
    stop,
    x = 0,
    y = 0,
    jx = 0,
    jy = 0,
    framing = 'fixed',
    mode = 'pupil',
    reusePose = false,
    glow = 0,
    gem = 0,
    mirror = true,
  }) {
    const w = fields.frame.value.x,
      h = fields.frame.value.y
    if (!count) for (const t of [pass, history, next]) t.setSize(w, h)
    if (w !== pass.width || h !== pass.height) throw Error('View changed mid-exposure')
    const { projection, sampleRadius } = pupil(focal, stop, focus, framing)
    const strength = mode === 'pupil' ? sampleRadius : 0
    const dx = x * strength,
      dy = y * strength
    camera.fov = angle(gate(w, h).y, projection)
    camera.updateProjectionMatrix()
    origin.copy(camera.position)
    camera.translateX(dx)
    camera.translateY(dy)
    camera.projectionMatrix.fromArray(
      offAxis(camera.projectionMatrix.elements, focus, dx, dy, (2 * jx) / w, (-2 * jy) / h),
    )
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    fields.fStop.value = stop
    fields.enabled.value = mode === 'post' ? 1 : 0
    fields.grain.value = fields.grade.value = 0
    fields.gem.value = gem
    fields.dewBoost.value = glow
    view.draw(time, focus, { destination: pass, reusePose, mirror })
    camera.position.copy(origin)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sampler.last.value = history.texture
    sampler.factor.value = 1 / ++count
    renderer.setRenderTarget(next)
    renderer.render(collect, orthographic)
    const swap = next
    next = history
    history = swap
  }
  function print(grade = 0) {
    if (!count) throw Error('Missing samples')
    paper.source.value = history.texture
    paper.grade.value = grade
    renderer.setRenderTarget(null)
    renderer.render(output, orthographic)
  }
  function reset() {
    count = 0
  }
  function render(values, n = 1, turn = 0, grade = 0) {
    reset()
    for (let i = 0; i < n; i++) {
      const [x, y] = disk(i, n, turn)
      sample({ ...values, x, y, reusePose: i > 0 })
    }
    print(grade)
  }
  function dispose() {
    for (const plane of [collect, output]) {
      plane.material.dispose()
      plane.geometry.dispose()
    }
    for (const t of [pass, history, next]) t.dispose()
  }
  return { sample, reset, print, render, dispose, paper, output }
}
