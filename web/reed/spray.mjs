import * as T from 'three'
import { TAU, V, rng, clamp, smooth } from './form.mjs'
import { WATER, RELEASE, wrap } from './track.mjs'

import { ENTER, EMERGE } from './waves.mjs'

import { rim, mist } from './rim.mjs'
import { droplet } from './droplet.mjs'
import { attachments, bead } from './beads.mjs'
import { skinDepth } from './surface.mjs'

// Ballistic tracers in mm. Return the first descending crossing of the plane.
export const GRAVITY = 9810
export function flightTime(y, vy) {
  return (vy + Math.sqrt(vy * vy + 2 * GRAVITY * Math.max(0, y - WATER))) / GRAVITY
}
export function trace(s, t, p) {
  p.copy(s.position).addScaledVector(s.velocity, t)
  p.y -= GRAVITY * 0.5 * t * t
  return p
}
const entries = [
  { x: -312, z: 93, t: ENTER, speed: 1 },
  { x: -506, z: 36, t: EMERGE, speed: 1.26 },
]
export function tracers(seed = 69020) {
  const rand = rng(seed),
    rows = []
  for (const { x, z, t, speed } of entries) {
    for (let i = 0; i < 282; i++) {
      const a = rand(0, TAU)
      const v = rand(110, 669) * speed
      const f = rand()
      const entry = rand(0.008, 0.036) + t
      const radius = rand(7, 27)
      const y = WATER + rand(0.1, 14)
      const vy = (rand(223, 786) + 384 * f * f * f) * speed
      rows.push({
        time: entry,
        position: V(x + Math.cos(a) * radius, y, z + Math.sin(a) * radius),
        velocity: V(Math.cos(a) * v - 39 * speed, vy, Math.sin(a) * v),
        life: flightTime(y, vy),
        size: (0.28 + 2.48 * rand() ** 3) * (1 - 0.45 * f),
      })
    }
  }
  // Water shaken free during the climb. These origins follow the rising wake.
  for (let j = 0; j < 159; j++) {
    const a = rand(),
      e = rand(-25, 29),
      y = WATER + 6 + 163 * a
    const t = 0.367 + a * 0.085,
      vy = rand(-495, 596)
    rows.push({
      time: t,
      position: V(-501 - 69 * a + e, y, 43 - 125 * a + rand(-38, 38)),
      velocity: V(rand(-650, 210), vy, rand(-380, 308)),
      life: flightTime(y, vy),
      size: 0.3 + 1.48 * rand() ** 3,
    })
  }
  return rows
}
const vertexShader = `
 varying vec3 n,p;
 void main(){
   vec4 world=vec4(position,1.);
   mat3 transform=mat3(modelMatrix);
   #ifdef USE_INSTANCING
     world=instanceMatrix*world;
     transform=transform*mat3(instanceMatrix);
   #endif
   world=modelMatrix*world;
   n=normalize(transpose(inverse(transform))*normal);
   p=world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`
const fragmentShader = `
 varying vec3 n,p;
 uniform sampler2D behind;
 uniform vec3 sun;
 uniform vec2 pixels,behindFit;
 void main(){
   vec3 v=normalize(cameraPosition-p);
   vec3 normal=normalize(n);
   if(dot(v,normal)<0.)normal=-normal;
   float facing=clamp(dot(v,normal),0.,1.);
   float rim=pow(1.-facing,2.);
   vec3 r=reflect(-v,normal);
   vec2 uv=gl_FragCoord.xy/pixels;
   // Offset in the current camera basis. Map to the padded bank only once.
   vec2 delta=(mat3(viewMatrix)*normal).xy*.013*min(pixels.x,pixels.y)/pixels;
   vec2 bankUV=.5+(uv-.5+delta)*behindFit;
   vec3 c=textureLod(behind,bankUV,.8).rgb;
   vec3 sky=mix(vec3(.13,.225,.229),vec3(1.,1.,.96),smoothstep(-.13,.62,r.y));
   float sheen=pow(max(0.,dot(r,sun)),9.);
   c=mix(c*vec3(.79,.93,1.06),sky,.35+.61*rim);
   c+=vec3(1.,.97,.89)*(.21*rim+.96*sheen);
   float alpha=.53+.37*rim+.17*sheen;
   gl_FragColor=vec4(c,alpha);
 }`
function curtain(entry, material, rand) {
  const count = 96,
    rows = 5
  const geometry = new T.PlaneGeometry(1, 1, count, rows)
  const attr = geometry.attributes.position
  attr.setUsage(T.DynamicDrawUsage)
  const wall = new T.Mesh(geometry, material)
  wall.frustumCulled = false
  wall.layers.set(2)
  wall.name = 'Rim'
  const columns = []
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count
    const r = 17 + 3.6 * Math.sin(3 * a) + rand(-2.4, 2.4)
    const v = 247 + 53 * Math.sin(5 * a) + rand(-61, 61)
    const up = entry.speed * (486 + 127 * Math.sin(a * 7) + 141 * Math.sin(a * 3.0) + rand(-123, 85))
    columns.push({ a, r, v, up })
  }
  columns.push(columns[0])
  const update = (time) => {
    const age = time - entry.t - 0.014
    wall.visible = age > 0.001 && age < 0.213
    if (!wall.visible) return
    for (let i = 0; i <= count; i++) {
      const { a, r, v, up } = columns[i]
      const h = age * (up - GRAVITY * 0.5 * age)
      const R = r + v * age
      for (let j = 0; j <= rows; j++) {
        const u = j / rows
        const z = R + Math.sin(u * 3.14) * 6 + u * u * age * 57
        attr.setXYZ(
          i + j * (count + 1),
          entry.x + z * Math.cos(a),
          WATER - 1.8 + u * (h + 1.8),
          entry.z + z * Math.sin(a),
        )
      }
    }
    geometry.computeVertexNormals()
    attr.needsUpdate = true
  }
  return { wall, update }
}

export function wake(sun, texture, pixels, behindFit, treatment = 'legacy', bird) {
  const smoothWater = treatment === 'fine' || treatment === 'all'
  const exterior = treatment === 'fine' || treatment === 'single'
  const mat = new T.ShaderMaterial({
    uniforms: { behind: { value: texture }, pixels: { value: pixels }, sun, behindFit },
    vertexShader,
    fragmentShader: smoothWater ? droplet : fragmentShader,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
  })
  const rows = tracers(),
    rand = rng(721364)
  if (smoothWater) rows.push(...mist(flightTime))
  const pins = smoothWater && bird ? attachments(bird) : []
  const drops = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, smoothWater ? 1 : 0),
    mat,
    rows.length + pins.length,
  )
  drops.name = 'Spray'
  drops.layers.set(2)
  drops.frustumCulled = false
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const sheets = entries.map((s) => (smoothWater ? rim(s, mat, GRAVITY) : curtain(s, mat, rand)))
  const visible = [drops, ...sheets.map((s) => s.wall)]
  const skin = exterior ? skinDepth(visible) : null
  const transform = new T.Object3D()
  const along = V(),
    up = V(0, 1, 0)
  function update(seconds) {
    const time = wrap(seconds - RELEASE)
    drops.count = 0
    for (const sheet of sheets) sheet.update(time)
    for (const s of rows) {
      const t = time - s.time
      if (t < 0 || t >= s.life) continue
      const weight = smoothWater ? (s.mist ? 1 : 0.689) * smooth(0, 0.003, s.life - t) : 1
      const r = s.size * weight * (0.16 + 0.84 * smooth(0, 0.008, t))
      trace(s, t, transform.position)
      along.copy(s.velocity)
      along.y -= GRAVITY * t
      transform.scale.set(r, r * (1 + clamp(along.length() * (smoothWater ? 0.00048 : 0.00074))), r)
      transform.quaternion.setFromUnitVectors(up, along.normalize())
      transform.updateMatrix()
      drops.setMatrixAt(drops.count++, transform.matrix)
    }
    if (time > 0.301 && time < 0.75)
      for (const pin of pins) {
        const r = bead(pin, time, transform.position, along)
        if (r < 0.012 || transform.position.y + r < WATER) continue
        transform.scale.set(r, r * (0.89 + 0.4 * clamp(along.length() * 0.00059)), r)
        if (along.lengthSq() > 0.0001) transform.quaternion.setFromUnitVectors(up, along.normalize())
        else transform.quaternion.identity()
        transform.updateMatrix()
        drops.setMatrixAt(drops.count++, transform.matrix)
      }
    drops.visible = drops.count > 0
    if (drops.visible) drops.instanceMatrix.needsUpdate = true
    skin?.sync()
  }
  return { parts: [...visible, ...(skin?.proxies || [])], visible, pins, update, drops }
}
