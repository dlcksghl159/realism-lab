import * as T from 'three'
import { map, readAsset } from './mesh.js'
import { value } from './cloth.js'
import { shadow } from './shade.js'
import { Bath } from './silver.js'
import common from './sun.glsl'
import clouds from './cloud.glsl'
import slab from './stone.glsl'
import outside from './outside.vert.glsl'
import far from './distance.glsl'
import breeze from './breeze.glsl'
import garden from './garden.glsl'
import leaves from './leaves.glsl'
import crag from './crag.glsl'
import heritage from './heritage.glsl'
import { staticSun } from './static.js'

export async function loadMaps(base, list) {
  const assets = await Promise.all(list.map((k) => map(base, k)))
  return Object.fromEntries(list.map((k, i) => [k, value(assets[i])]))
}

function heavens(l) {
  const material = new T.ShaderMaterial({
    uniforms: l,
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 v;
   void main(){
     v=position;
     vec4 at=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
     gl_Position=at.xyww;
   }`,
    fragmentShader:
      common +
      clouds +
      `
   varying vec3 v;
   void main(){
     vec3 d=normalize(v);
     vec3 glow=mix(scatter(d),skyRay(d),smoothstep(-.169,.317,d.y));
     gl_FragColor=vec4(finishColor(glow),1.);
     #include <colorspace_fragment>
   }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(2, 36, 17), material)
  sky.frustumCulled = false
  sky.renderOrder = 91
  return sky
}

function floor(l) {
  const floor = new T.Mesh(
    new T.PlaneGeometry(18.8, 18.8),
    new T.ShaderMaterial({
      uniforms: l,
      vertexShader: `varying vec3 world;
   void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
      fragmentShader: common + clouds + shadow + slab,
    }),
  )
  floor.rotation.x = -Math.PI * 0.5
  return floor
}
export function outdoors(l, model, source, defines = {}, settings = {}) {
  const material = new T.ShaderMaterial({
    uniforms: { ...l, unitSize: value(model.scale) },
    defines,
    vertexShader: outside,
    fragmentShader: common + clouds + source,
    side: T.DoubleSide,
    ...settings,
  })
  const mesh = new T.Mesh(model.geometry, material)
  mesh.frustumCulled = false
  return mesh
}

export async function landscape(stage, base, options = {}) {
  const bath = new Bath(stage, options)
  const { lights: l, scene } = stage
  const [passes, firs, pavilion, blocks, rocks, wood, foliage, grass, maps] = await Promise.all([
    readAsset(base, 'granite-pass'),
    readAsset(base, 'conifers'),
    readAsset(base, 'pavilion'),
    readAsset(base, 'terrace'),
    readAsset(base, 'crag'),
    readAsset(base, 'timber'),
    readAsset(base, 'crown'),
    options.bed ? readAsset(base, 'meadow') : null,
    loadMaps(base, ['granite', 'chisel', 'patina', 'seal', 'heaven', 'cliff', 'fir', 'shoot', 'bark']),
  ])
  Object.assign(l, maps, {
    wind: value(1),
    translucence: value(1),
    fire: value(1),
    cutAway: value(1),
    rain: value(0.89),
    carving: value(1),
    ripples: value(1),
    mist: value(0.34),
  })
  const vault = heavens(l)
  const paving = floor(l)
  const land = outdoors(l, passes, far)
  const pine = outdoors(l, firs, far, { TREE: 1 })
  const fixed = staticSun(stage, options.atlas)
  const outcrops = fixed.include(outdoors(l, rocks, shadow + crag))
  const sway = {
    vertexShader: outside
      .replace('void main(){', breeze + '\nvoid main(){')
      .replace('norm=normalize', 'world=displaced(world,surface);\nnorm=normalize'),
  }
  const timber = fixed.include(outdoors(l, wood, shadow + leaves + garden, {}, sway))
  const plant = (geometry, defines = {}) =>
    fixed.include(
      outdoors(l, geometry, shadow + leaves + garden, { SPRAY: 1, ...defines }, sway),
      leaves + '\nvoid main(){vec4 ls=leaf(chart);gl_FragColor=vec4(ls.rgb,1.);}',
    )
  const crown = plant(foliage)
  const meadow = grass && plant(grass, { FERN: 1 })
  if (meadow) scene.add(meadow)
  const hall = fixed.include(outdoors(l, pavilion, shadow + heritage))
  const theta = blocks.spec.yaw
  const terrace = fixed.include(outdoors(l, blocks, shadow + heritage))
  terrace.rotation.y = theta
  hall.position.set(23.08 * Math.sin(theta), -1.02, 23.08 * Math.cos(theta))
  hall.rotation.y = theta + Math.PI
  hall.scale.setScalar(0.958)
  scene.add(vault, paving, land, pine, hall, terrace, outcrops, timber, crown)
  fixed.draw()
  bath.excluded.push(paving)
  return {
    bath,
    paving,
    vault,
    land,
    pine,
    hall,
    terrace,
    outcrops,
    timber,
    crown,
    meadow,
    fixed,
    draw(camera) {
      bath.draw(camera)
    },
  }
}
