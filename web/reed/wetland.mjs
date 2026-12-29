import * as T from 'three'
import { gate, focalLength, padded } from '../../skills/realism-lab/scripts/optics.mjs'
import { daylight, feathers, sunlight } from './light.mjs'
import { V, TAU } from './form.mjs'
import { LOOP } from './track.mjs'
import { kingfisher } from './actor.mjs'
import { reeds } from './marsh.mjs'
import { lightSpots } from './dew.mjs'
import { wake } from './spray.mjs'
import { pond } from './pond.mjs'
import { perch } from './wood.mjs'
import { divide } from './intervals.mjs'
import aperture from './aperture.glsl'
import develop from './develop.glsl'

function buffer(depth, samples = 0) {
  return new T.WebGLRenderTarget(1, 1, {
    samples,
    minFilter: T.LinearMipMapLinearFilter,
    generateMipmaps: true,
    depthTexture: depth ? new T.DepthTexture(1, 1, T.UnsignedIntType) : null,
  })
}
export const fieldCamera = Object.freeze({ layered: true, portrait: true, eyeGrid: 3, splash: 'fine' })
export function wetland(
  renderer,
  {
    detail = 1,
    samples = 4,
    backing = false,
    layered = false,
    portrait = false,
    eyeGrid = 1,
    splash = 'legacy',
  } = {},
) {
  const bank = new T.Scene(),
    hero = new T.Scene(),
    foreground = new T.Scene(),
    art = new T.Scene()
  const camera = new T.PerspectiveCamera(5.84, 16 / 9, 127, 17500)
  camera.position.set(0, 158, 1850)
  camera.lookAt(-11, 36, 0)
  const light = daylight(V(-0.68, 0.76, 0.48).normalize())
  const common = { ...light, wind: { value: 0 }, air: { value: 0.63 }, dew: { value: 1 } }
  const material = feathers(light, portrait),
    shadow = sunlight(light, detail < 0.8 ? 880 : 1536)
  material.uniforms.eyeGrid.value = eyeGrid
  const bird = kingfisher(material, detail, backing, portrait),
    tree = perch(light, detail)
  const land = reeds(common, detail),
    pool = pond(common, splash === 'fine' || splash === 'all')
  hero.add(pool.cover, bird.model, tree)
  bank.add(pool.sky, land.shore, pool.water)
  foreground.add(land.front)
  const background = buffer(true),
    subject = buffer(true, samples),
    front = buffer(false)
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const points = buffer(false)
  const fields = {
    glints: { value: points.texture },
    gem: { value: 1 },
    bankPhoto: { value: background.texture },
    bankDepth: { value: background.depthTexture },
    frontPhoto: { value: front.texture },
    birdPhoto: { value: subject.texture },
    birdDepth: { value: subject.depthTexture },
    aspect: { value: 1 },
    frame: { value: new T.Vector2() },
    planes: { value: new T.Vector2(camera.near, camera.far) },
    focus: { value: 1840 },
    fStop: { value: 6.3 },
    focal: { value: 120 },
    shortScale: { value: 1 },
    scales: { value: new T.Vector4(0.5, 0.4, 0.4, 0.5) },
    bankFit: { value: new T.Vector2(1, 1) },
    dotsFit: { value: new T.Vector2(1, 1) },
    frontFit: { value: new T.Vector2(1, 1) },
    enabled: { value: 1 },
    effect: { value: 1 },
    grain: { value: 0.016 },
    grade: { value: 1 },
    dewBoost: { value: 1.21 },
  }
  const frontPasses = [[front, foreground, fields.frontFit.value]]
  if (layered) {
    const outer = buffer(false),
      scene = new T.Scene()
    scene.add(divide(land.front, camera.position))
    fields.outerPhoto = { value: outer.texture }
    frontPasses.push([outer, scene, fields.frontFit.value])
    pool.filter(fields)
  }
  const lights = lightSpots(land.shore, fields, common.wind)
  const end = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: fields,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 uvPhoto; void main(){uvPhoto=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: layered
        ? '#define LAYERED\n' + develop.replace('/* aperture */', aperture)
        : develop,
    }),
  )
  art.add(end)
  const frame = fields.frame.value
  const spray = wake(light.sun, background.texture, frame, fields.bankFit, splash, bird)
  hero.add(...spray.parts)
  camera.layers.enable(2)
  let lake
  function size(w, h, ratios = [0.5, 0.4, 0.4, 0.5], alignment = 'border') {
    const s = fields.scales.value.fromArray(ratios)
    frame.set(w, h)
    renderer.setSize(w, h, false)
    const short = Math.min(w, h)
    const border = alignment === 'border' ? Math.ceil(0.096 * short) + 2 : 0
    const target = (k, lod = 0) =>
      alignment === 'free'
        ? { width: Math.ceil(w * k), height: Math.ceil(h * k), x: 1, y: 1 }
        : padded(w, h, k, border, lod)
    const lod = short > 960 ? 5 : 4
    const buffer = (pass, fit, box) => {
      fit.value.set(box.x, box.y)
      pass.setSize(box.width, box.height)
    }
    buffer(background, fields.bankFit, target(s.x, lod))
    const frontBox = target(s.y, lod)
    for (const [pass] of frontPasses) buffer(pass, fields.frontFit, frontBox)
    buffer(points, fields.dotsFit, target(s.z))
    lake = target(s.w)
    subject.setSize(w, h)
    camera.aspect = fields.aspect.value = w / h
    camera.updateProjectionMatrix()
  }
  let state
  function draw(
    time = 0,
    focus = null,
    {
      mirror = true,
      fit = 'short',
      normalizeWater = true,
      clip = true,
      destination = null,
      reusePose = false,
    } = {},
  ) {
    if (!reusePose) {
      state = bird.step(time)
      common.wind.value = (time / LOOP) * TAU
      pool.ripple(time)
      spray.update(time)
    }
    const mark = bird.markers()
    camera.updateMatrixWorld()
    const opening = gate(frame.x, frame.y, 24, fit)
    fields.shortScale.value = 24 / opening.y
    fields.focal.value = focalLength(opening.y, camera.fov)
    fields.focus.value = focus || -mark.a.clone().applyMatrix4(camera.matrixWorldInverse).z
    renderer.setClearColor(0x000000, 0)
    if (!reusePose) shadow.render(renderer, hero, mark.center, state.spread > 0.05 ? 308 : 185)
    pool.fields.mirrorOn.value = 0
    const { width, height, x, y } = lake
    const shift = pool.fields.shift.value
    if (normalizeWater)
      shift.set(2.21 * Math.min(1, frame.y / frame.x), -2.21 * Math.min(1, frame.x / frame.y))
    else shift.set(1.19, -2.21)
    shift.x *= x
    shift.y *= y
    if (mirror) pool.reflect(renderer, camera, bank, hero, width, height, clip, x, y)
    for (const [pass, scene, fit] of [
      [background, bank, fields.bankFit.value],
      [points, lights, fields.dotsFit.value],
      [subject, hero],
      ...frontPasses,
      [destination, art],
    ]) {
      renderer.setRenderTarget(pass)
      if (fit) {
        const m = camera.projectionMatrix
        const px = m.elements[0],
          py = m.elements[5],
          ox = m.elements[8],
          oy = m.elements[9]
        try {
          m.elements[0] *= fit.x
          m.elements[5] *= fit.y
          m.elements[8] *= fit.x
          m.elements[9] *= fit.y
          camera.projectionMatrixInverse.copy(m).invert()
          renderer.render(scene, camera)
        } finally {
          m.elements[0] = px
          m.elements[5] = py
          m.elements[8] = ox
          m.elements[9] = oy
          camera.projectionMatrixInverse.copy(m).invert()
        }
      } else renderer.render(scene, scene === art ? screen : camera)
    }
    if (destination) renderer.setRenderTarget(null)
    return { state, mark }
  }
  return {
    draw,
    size,
    bird,
    tree,
    pool,
    spray,
    camera,
    common,
    material,
    shadow,
    bank,
    hero,
    art,
    foreground,
    layered,
    frontPasses,
    subject,
    points,
    lights,
    background,
    front,
    fields,
    renderer,
    land,
  }
}
