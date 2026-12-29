/** A loose density field over a few recently emitted parcels. Seek from the pose
 * history instead of advancing a particle system on the display clock. */
import { vapour } from './cycles.mjs'
import * as T from 'three'
import { driveAngle } from './drive.mjs'

const rate = 24,
  count = 26
function volume() {
  let seed = 945712
  const bytes = new Uint8Array(32 ** 3)
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) >>> 24
  const t = new T.Data3DTexture(bytes, 32, 32, 32)
  t.format = T.RedFormat
  t.wrapR = t.wrapS = t.wrapT = T.RepeatWrapping
  t.minFilter = t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}

export function chimney(m) {
  return [m.x - 25.52 * Math.cos(m.angle), 51.61, m.z - 25.52 * Math.sin(m.angle)]
}

export function cloud(t, source) {
  const step = Math.floor(t * rate)
  const result = []
  for (let i = 0; i < count; i++) {
    const birth = step - i,
      age = Math.max(0, t - birth / rate)
    const sample = source(age)
    if (!sample) continue
    const { motor: m, v = 0 } = sample
    const haste = Math.min(1, Math.abs(v) / 330)
    const u = age * (1.013 + haste * 1.517)
    if (u >= 1) continue
    const [x, y, z] = chimney(m)
    // Four releases in a revolution, with some continuous leakage at rest.
    const pressure = 0.5 + 0.5 * Math.cos(4 * driveAngle(m, 1))
    const surge = 0.5 + 0.5 * Math.cos((2 * Math.PI * (birth % 576) * 32) / 576)
    const steam = haste * 0.47 + pressure * (0.37 + 0.44 * haste) + 0.159 * surge + 0.22
    const impulse = v * 0.052 * (1 - Math.exp(-age * 14.2))
    const a = (2 * Math.PI * (birth % 576)) / 576
    const drift = u * (11.496 + 2.328 * Math.cos(13 * a + 2 * u))
    const lifting = 32.27 * u + u * (7.128 * steam + 2.72 * Math.sin(27 * a))
    const radius = 3.41 + u * (11.661 + 3.322 * Math.sin(23 * a + 1.661 * u))
    const p = [
      x + Math.cos(m.angle) * impulse + drift + u * 4.57 * Math.sin(21 * a + 3 * u),
      y + lifting,
      z + Math.sin(m.angle) * impulse + u * (2.195 + 4.274 * Math.cos(19 * a - 1.25 * u)),
    ]
    const weight = (1 - u) ** 1.647 * steam * Math.min(1, age * 37)
    result.push({ p, radius, weight, u })
  }
  return result
}
const vertexShader = `attribute vec4 parcel;
attribute vec2 intensity;
varying vec2 q;
varying vec2 weight;
varying vec4 centre;
void main(){
  q=2.*position.xy;
  centre=parcel;
  weight=intensity;
  vec4 c=viewMatrix*vec4(parcel.xyz,1.);
  c.xy+=q*parcel.w;
  gl_Position=projectionMatrix*c;
}`
const fragmentShader = `precision highp sampler3D;
uniform sampler3D cloud;
uniform float gain;
uniform float strength;
uniform vec3 drift;
uniform vec4 noiseShift;
uniform vec2 bulkShift;
uniform vec3 sun;
varying vec2 q;
varying vec2 weight;
varying vec4 centre;
void main(){
  float r=1.-dot(q,q);
  if(r<=0.)discard;
  float depth=sqrt(r);
  float density=0.;
  float glow=0.;
  vec3 up=vec3(.0,1.,.0);
  mat3 inv=transpose(mat3(viewMatrix));
  for(int i=0;i<6;i++){
    vec3 u=inv*vec3(q,depth*(.167+.333*float(i)-1.));
    vec3 w=centre.xyz+u*centre.w;
    vec3 uv=(w-drift)*vec3(.0057,.0063,.0051);
    float n=textureLod(cloud,uv+bulkShift.xyx,0.).r;
    float fine=textureLod(cloud,uv*2.34+vec3(.791,.471,.724)+n*.026+noiseShift.xyx,0.).r;
    float fuzz=textureLod(cloud,uv*4.499+n*.077+noiseShift.zwz,0.).r;
    float h=smoothstep(51.28,53.39,w.y);
    float d=h*max(0.,1.-dot(u,u))*
       smoothstep(.252,.884,.676*n+.294*fine+.176*fuzz-.145*weight.y);
    glow+=d*(.36*dot(sun,u)+.198*dot(up,u)+.391*fuzz+.684);
    density+=d;
  }
  float alpha=1.-exp(-density*depth*weight.x*strength*.196);
  vec3 light=mix(vec3(.511,.558,.552),vec3(1.641,1.319,1.014),
                 clamp(glow/max(.00001,density)-.237,0.,1.));
  gl_FragColor=vec4(gain*light,alpha);
}`
export function plume(lab) {
  const plane = new T.PlaneGeometry(1, 1)
  const g = new T.InstancedBufferGeometry()
  g.setIndex(plane.index)
  g.setAttribute('position', plane.attributes.position)
  const pose = new T.InstancedBufferAttribute(new Float32Array(4 * count), 4)
  const opacity = new T.InstancedBufferAttribute(new Float32Array(2 * count), 2)
  g.setAttribute('parcel', pose)
  g.setAttribute('intensity', opacity)
  const u = {
    cloud: { value: volume() },
    gain: lab.shop.common.inverseGain,
    sun: lab.shop.common.sun,
    drift: { value: new T.Vector3() },
    bulkShift: { value: new T.Vector2() },
    noiseShift: { value: new T.Vector4() },
    strength: { value: 1 },
  }
  const shader = new T.ShaderMaterial({
    uniforms: u,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  })
  const mesh = new T.Mesh(g, shader)
  mesh.frustumCulled = false
  mesh.name = 'steam'
  mesh.visible = false
  mesh.userData.noMirror = true
  lab.scene.add(mesh)
  function set(t, source, amount = 1, cycle = false) {
    mesh.visible = amount > 0 && !!source
    if (!mesh.visible) return
    const p = cloud(t, source)
    const m = lab.camera.matrixWorldInverse.elements
    const z = (v) => v.p[0] * m[2] + v.p[1] * m[6] + v.p[2] * m[10]
    p.sort((a, b) => z(a) - z(b))
    for (let i = 0; i < p.length; i++) {
      pose.setXYZW(i, ...p[i].p, p[i].radius)
      opacity.setXY(i, p[i].weight, p[i].u)
    }
    g.instanceCount = p.length
    u.strength.value = amount
    // The base drift repeats. The two detail samples have independent frequencies.
    vapour(u, t, cycle)
    pose.needsUpdate = opacity.needsUpdate = true
  }
  function dispose() {
    mesh.removeFromParent()
    g.dispose()
    shader.dispose()
    u.cloud.value.dispose()
  }
  return { set, mesh, dispose }
}
