import { DoubleSide, MeshBasicMaterial, NearestFilter, ShaderMaterial, WebGLRenderTarget } from 'three'
import { patch } from '../../skills/realism-lab/scripts/shutter.mjs'

// The probe repeats the geometry draw with the same depth and cutouts.
// Color channels hold part IDs and the coverage of the blurred near reeds.
export const parts = { a: 1, b: 2, bill: 3, left: 4, right: 5, legs: 6, tail: 7, body: 8, head: 9 }
export function sensor(view) {
  const { renderer, camera, material, hero, bird, fields } = view
  const body = bird.pose
  const target = new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter })
  const solid = new MeshBasicMaterial({ color: 0, side: DoubleSide })
  const palette = new Map()
  const develop = view.art.children[0].material.fragmentShader
  const prelude = develop.slice(0, develop.indexOf('void main()'))
  const cut = 'float nv=sat'
  if (!material.fragmentShader.includes(cut)) throw Error('Check the ID cutout location')
  const code = `
   float id=part;
   if(part==9.) {
     if(k>7.5)id=rnd>.3?1.:2.;
     else if(k>5.5&&k<6.5 && (rnd<.001||abs(rnd-.2)<.001||abs(rnd-.77)<.001))id=3.;
   }
   vec2 coord=gl_FragCoord.xy/frame;
   #ifdef LAYERED
    float reeds=screenReeds().a;
   #else
    float reeds=blurred(frontPhoto,coord,blur(1120.),scales.y,false,frontFit).a;
   #endif
   gl_FragColor=vec4(id/255.,reeds,0.,1.);
   return;
 `
  for (const name of Object.keys(body)) {
    const m = new ShaderMaterial({
      vertexShader: material.vertexShader,
      fragmentShader:
        prelude + '\nuniform float part;\n' + material.fragmentShader.replace(cut, code + cut),
      vertexColors: true,
      side: DoubleSide,
      uniforms: { ...material.uniforms, ...fields, part: { value: parts[name] } },
    })
    m.defaultAttributeValues.contact = [0]
    palette.set(body[name], m)
  }
  // A closed membrane counts as an occluder, never the eye behind it.
  const objects = []
  hero.traverse((o) => {
    if (o.isMesh && o !== view.pool.cover && !view.spray.parts.includes(o)) {
      objects.push({ o, color: o.material, id: palette.get(o) || solid })
    }
  })
  const read = (frame = 0, deferred = false) => {
    const w = fields.frame.value.x,
      h = fields.frame.value.y
    const raw = new Uint8Array(w * h * 4)
    target.setSize(w, h)
    const old = renderer.getRenderTarget(),
      layers = camera.layers.mask
    try {
      camera.layers.set(0)
      for (const item of objects) item.o.material = item.id
      renderer.setRenderTarget(target)
      renderer.render(hero, camera)
      if (deferred) {
        const fixed = pin(view)
        return renderer.readRenderTargetPixelsAsync(target, 0, 0, w, h, raw).then((bytes) => {
          if (bytes !== raw || renderer.getContext().isContextLost())
            throw new Error('Frame unavailable')
          return inspect(fixed, { w, h, raw, frame }, frame)
        })
      }
      renderer.readRenderTargetPixels(target, 0, 0, w, h, raw)
    } finally {
      camera.layers.mask = layers
      for (const item of objects) item.o.material = item.color
      renderer.setRenderTarget(old)
    }
    return { w, h, raw, frame }
  }
  function dispose() {
    for (const m of palette.values()) m.dispose()
    solid.dispose()
    target.dispose()
  }
  return { read, dispose }
}
function pin({ camera, bird }) {
  const origin = bird.markers()
  const toe = bird.model.parent.localToWorld(origin.center.clone().set(-6.25, 0.22, 5.3))
  return { camera: camera.clone(), origin, toe }
}
export function inspect(view, image, request = image.frame) {
  if (request !== image.frame) throw new Error('The ID pass belongs to a different draw')
  const { camera, origin, toe } = view.origin ? view : pin(view)
  const { w, h, raw } = image
  const map = { bytes: raw, width: w, height: h, bottomUp: true, frame: image.frame }
  const project = (point, mm) => {
    const p = point.clone().applyMatrix4(camera.matrixWorldInverse)
    const depth = -p.z
    p.applyMatrix4(camera.projectionMatrix)
    const r = (mm * h * 0.5 * camera.projectionMatrix.elements[5]) / Math.max(0.00001, depth)
    const x = w * (1 + p.x) * 0.5,
      y = h * (1 - p.y) * 0.5
    const inside = depth > camera.near && depth < camera.far && x >= 0 && x < w && y >= 0 && y < h
    const framed = inside && x > w * 0.025 && x < w * 0.975 && y > h * 0.035 && y < h * 0.965
    return { x, y, r, depth, inside, framed }
  }
  const examine = (point, name, mm) => {
    const aim = project(point, mm)
    const { x, y } = aim
    const result = aim.inside
      ? patch(map, request, x, y, Math.max(1.5, aim.r), parts[name])
      : { pixels: 0, cells: 0, fraction: 0, clear: 0 }
    if (!result) throw new Error('The ID pass belongs to a different draw')
    return { ...aim, ...result }
  }
  const a = examine(origin.a, 'a', 2.67),
    b = examine(origin.b, 'b', 2.67)
  const inside = origin.bill.clone().lerp(origin.a.clone().lerp(origin.b, 0.5), 0.104)

  return {
    width: w,
    height: h,
    a,
    b,
    eye: a.fraction >= b.fraction ? 'a' : 'b',
    left: examine(origin.left, 'left', 4.5),
    right: examine(origin.right, 'right', 4.5),
    bill: project(origin.bill, 0),
    tip: examine(inside, 'bill', 1.36),
    legs: examine(toe, 'legs', 6.7),
    tail: project(origin.tail, 0),
    center: project(origin.center, 0),
  }
}
