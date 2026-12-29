import * as T from 'three'
import { daylight, feathers, sunlight } from './light.mjs'
import { V, TAU } from './form.mjs'
import { LOOP } from './track.mjs'
import { kingfisher } from './actor.mjs'
import { reeds } from './marsh.mjs'
import { lightSpots } from './dew.mjs'
import { wake } from './spray.mjs'
import { pond } from './pond.mjs'
import { perch } from './wood.mjs'
import develop from './develop.glsl'

function buffer(depth, samples = 0) {
  return new T.WebGLRenderTarget(1, 1, {
    samples,
    minFilter: T.LinearMipMapLinearFilter,
    generateMipmaps: true,
    depthTexture: depth ? new T.DepthTexture(1, 1, T.UnsignedIntType) : null,
  })
}
export function wetland(renderer, { detail = 1, samples = 4 } = {}) {
  const bank = new T.Scene(),
    hero = new T.Scene(),
    foreground = new T.Scene(),
    art = new T.Scene()
  const camera = new T.PerspectiveCamera(5.84, 16 / 9, 127, 17500)
  camera.position.set(0, 158, 1850)
  camera.lookAt(-11, 36, 0)
  const light = daylight(V(-0.68, 0.76, 0.48).normalize())
  const common = { ...light, wind: { value: 0 }, air: { value: 0.63 }, dew: { value: 1 } }
  const material = feathers(light),
    shadow = sunlight(light, detail < 0.8 ? 880 : 1536)
  const bird = kingfisher(material, detail),
    tree = perch(light, detail)
  const land = reeds(common, detail),
    pool = pond(common)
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
    enabled: { value: 1 },
    effect: { value: 1 },
    grain: { value: 0.016 },
    grade: { value: 1 },
    dewBoost: { value: 1.21 },
  }
  const lights = lightSpots(land.shore, fields, common.wind)
  const end = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: fields,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 uvPhoto; void main(){uvPhoto=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: develop,
    }),
  )
  art.add(end)
  const frame = fields.frame.value
  const spray = wake(light.sun, background.texture, frame)
  hero.add(...spray.parts)
  camera.layers.enable(2)
  function size(w, h) {
    frame.set(w, h)
    renderer.setSize(w, h, false)
    background.setSize(Math.ceil(w * 0.52), Math.ceil(h * 0.52))
    subject.setSize(w, h)
    points.setSize(Math.ceil(w * 0.41), Math.ceil(h * 0.41))
    front.setSize(Math.ceil(w * 0.42), Math.ceil(h * 0.42))
    camera.aspect = fields.aspect.value = w / h
    camera.updateProjectionMatrix()
  }
  let state
  function draw(time = 0, focus = null, { mirror = true } = {}) {
    state = bird.step(time)
    common.wind.value = (time / LOOP) * TAU
    pool.ripple(time)
    spray.update(time)
    const mark = bird.markers()
    camera.updateMatrixWorld()
    fields.focal.value = 12 / Math.tan((camera.fov * Math.PI) / 360)
    fields.focus.value = focus || -mark.a.clone().applyMatrix4(camera.matrixWorldInverse).z
    renderer.setClearColor(0x000000, 0)
    shadow.render(renderer, hero, mark.center, state.spread > 0.05 ? 308 : 185)
    pool.fields.mirrorOn.value = 0
    if (mirror)
      pool.reflect(renderer, camera, bank, hero, Math.ceil(frame.x * 0.46), Math.ceil(frame.y * 0.46))
    for (const [pass, scene] of [
      [background, bank],
      [points, lights],
      [subject, hero],
      [front, foreground],
      [null, art],
    ]) {
      renderer.setRenderTarget(pass)
      renderer.render(scene, pass ? camera : screen)
    }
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
    subject,
    background,
    front,
    fields,
    renderer,
    land,
  }
}
