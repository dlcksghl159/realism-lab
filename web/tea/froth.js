import * as T from 'three'
import { infusion } from './ritual.mjs'

export function froth(stage, uniforms, shared, small) {
  const u = small ? 23 : 52,
    count = u + 8
  const pearl = new T.SphereGeometry(1, small ? 6 : 9, small ? 4 : 6)
  const material = new T.ShaderMaterial({
    uniforms,
    toneMapped: false,
    vertexShader: `varying vec3 at,along;
      void main(){
        along=normal;
        vec4 p=instanceMatrix*vec4(position,1.);
        at=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:
      shared +
      `
      varying vec3 at,along;
      void main(){
        vec3 n=normalize(along),v=normalize(cameraPosition-at);
        float f=1.-limit(dot(n,v));
        vec3 r=reflect(-v,n);
        vec3 body=vec3(.109,.041,.007)+pow(f,2.76)*PAPER*.68+.074*room(r,2.);
        vec3 white=vec3(1.,.876,.691);
        body+=white*3.5*pow(max(0.,dot(n,normalize(v+normalize(KEY-at)))),39.);
        body+=white*.97*pow(max(0.,dot(n,normalize(v+normalize(FILL-at)))),22.);
        gl_FragColor=vec4(exposure*body,1.);
      }`,
  })
  const foam = new T.InstancedMesh(pearl, material, count)
  foam.instanceMatrix.setUsage(T.DynamicDrawUsage)
  foam.frustumCulled = false
  stage.add(foam)
  let seed = 71
  function roll() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const seeds = Array.from({ length: count }, (_, i) => ({
    phase: roll(),
    period: 0.24 + 0.38 * roll(),
    size: 0.139 + roll() ** 2 * 0.699,
    angle: 2.4 * i,
    speed: 181 + roll() * 104,
  }))
  const matrix = new T.Matrix4()
  function tick(f) {
    const time = f.arrived
    foam.visible = time > 0 && f.after < 0.617
    if (!foam.visible) return
    let n = 0
    function emit(theta, dist, z, r, h) {
      if (r < 0.065) return
      const x = f.at[0] + Math.cos(theta) * dist,
        y = f.at[1] + Math.sin(theta) * dist
      if (Math.hypot(x, y) + r >= f.radius - 0.19) return
      matrix.makeScale(r, h, r)
      matrix.setPosition(x, f.height + z, y)
      foam.setMatrixAt(n++, matrix)
    }
    const fade = Math.min(1, time / 0.127) * Math.exp(-Math.max(0, f.after + 0.02) * 7)
    for (let i = 0; i < u; i++) {
      const { period, angle, phase, size } = seeds[i]
      const t = (time / period + phase) % 1
      const r = size * Math.sin(t * Math.PI) ** 0.44 * fade
      const d = 2.14 + f.force * 1.77 + t * 1.96
      emit(angle + 0.14 * time, d, 0.041 + r * 0.08, r, r * 0.67)
    }
    // Airborne droplets start and end at the impact level. Sweep from exact emission times.
    for (let i = u; i < count; i++) {
      const { speed, phase, angle, size } = seeds[i]
      const age = (time + phase * 0.427) % 0.427
      if (age > time || f.seconds - age >= infusion.last) continue
      const z = age * (speed - 0.5 * 9810 * age)
      if (z > 0) {
        const r = 0.214 + size * 0.29
        emit(angle, 2.96 + age * 72, z, r, r * 1.186)
      }
    }
    foam.count = n
    foam.instanceMatrix.needsUpdate = true
  }
  return {
    tick,
    dispose() {
      foam.dispose()
      pearl.dispose()
      material.dispose()
    },
  }
}
