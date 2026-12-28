import * as T from 'three'
import { fitGlove, padSleeve } from './grip.js'
import { Tailor } from './rig.js'
import { handInFrame } from './bout.js'
import { readAsset } from './mesh.js'
import { daylight, textiles, dress, value } from './cloth.js'
import { SunMap, shadow } from './shade.js'
import { Director } from './lock.js'
import common from './sun.glsl'

export function applyFighter(fighter, frame) {
  const { costume, rig } = fighter
  costume.mesh.position.set(frame.x, 0, frame.z)
  costume.mesh.rotation.y = frame.yaw
  costume.mesh.updateMatrixWorld()
  return rig.fit(frame.pose, frame.feet, frame.flex, handInFrame(frame))
}

export async function assemble(canvas, base, key = 'guards', fit = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene()
  const [model, maps] = await Promise.all([readAsset(base, key), textiles(base)])
  if (fit) fitGlove(model)
  if (fit === 'wrap') padSleeve(model)
  const lights = { ...daylight(), ...maps }
  const cast = new SunMap(lights)
  const director = new Director()
  const figures = [0, 1].map((index) => {
    const costume = dress(model, index, lights, shadow)
    scene.add(costume.mesh)
    cast.include(costume.mesh)
    return { costume, rig: new Tailor(costume) }
  })
  const anchors = [0, 1, 2, 3].map(() => new T.Vector3())
  lights.feet = value(anchors)
  lights.toes = value(anchors.map(() => new T.Vector3()))
  lights.centres = value([new T.Vector3(), new T.Vector3()])
  const center = new T.Vector3()
  const set = (frames, seconds) => {
    lights.time.value = seconds
    for (let i = 0; i < 2; i++) {
      const actor = figures[i]
      applyFighter(actor, frames[i])
      const { rig, costume } = actor
      const world = costume.mesh.matrixWorld
      for (const [j, side] of ['R', 'L'].entries()) {
        const idx = rig.i['foot' + side]
        lights.toes.value[2 * i + j]
          .set(0, -0.067, 0.15)
          .applyQuaternion(rig.rotations[idx])
          .add(rig.targets[idx])
          .applyMatrix4(world)
        anchors[2 * i + j].copy(rig.targets[idx]).applyMatrix4(world)
      }
      lights.centres.value[i].copy(rig.targets[rig.i.hips]).applyMatrix4(world)
    }
    center.lerpVectors(...lights.centres.value, 0.5)
    cast.draw(
      renderer,
      scene,
      center,
      Math.max(5.6, lights.centres.value[0].distanceTo(lights.centres.value[1]) + 3.46),
    )
  }
  return { renderer, scene, cast, director, figures, lights, set }
}

export function greybox(stage) {
  const { scene, lights } = stage
  const material = new T.ShaderMaterial({
    uniforms: lights,
    vertexShader: `
    varying vec3 world;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      world=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:
      common +
      shadow +
      `
    varying vec3 world;
    uniform vec3 feet[4];
    uniform vec3 centres[2];
    void main(){
      vec2 uv=world.xz;float d=length(uv);
      float a=abs(fract(atan(uv.y,uv.x)*6./PI)-.5);
      vec2 grid=abs(fract(uv*vec2(.9,1.13))-.5);
      float seam=smoothstep(.489,.498,max(grid.x,grid.y));
      float q=abs(d-4.83)-.014;
      float inlay=1.-smoothstep(0.,.007,min(q,abs(d-4.93)-.006));
      inlay=max(inlay,(1.-smoothstep(.004,.014,a))*(1.-smoothstep(.05,.073,abs(d-4.78))));
      float side=shadow(world,vec3(0,1,0));
      float ao=1.;
      for(int i=0;i<4;i++) {
        vec2 u=feet[i].xz-uv;
        ao*=1.-.69*exp(-65.*dot(u,u)-max(0.,feet[i].y-.105)*8.);
      }
      for(int i=0;i<2;i++) {
        vec2 u=centres[i].xz-uv;
        ao*=1.-.443*exp(-2.*dot(u,u));
      }
      vec3 c=mix(vec3(.107,.124,.125)*(1.-.45*seam),vec3(.42,.216,.061),inlay);
      c*=ambient+sunlight*.21*side;
      c*=ao;
      c=mix(c,vec3(.432,.552,.622),smoothstep(6.,17.,d));
      gl_FragColor=vec4(finishColor(c),1.);
      #include <colorspace_fragment>
    }`,
  })
  const floor = new T.Mesh(new T.PlaneGeometry(90, 90), material)
  floor.rotation.x = -Math.PI * 0.5
  scene.background = new T.Color(0xc3d0d6)
  scene.add(floor)
  return floor
}
