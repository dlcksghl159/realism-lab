/** Mulberry's real-time set. Draw only when requested. No clock, input handlers or network. */
import {
  WebGLRenderer, WebGLRenderTarget, LinearMipmapLinearFilter, Scene, OrthographicCamera,
  PerspectiveCamera, CanvasTexture, Mesh, ShaderMaterial, DoubleSide, Vector2, Vector3, Vector4,
} from 'three'
import { paintedPaper } from '../petals.mjs'
import { photograph } from '../score.mjs'
import { areas, audience, bands, cylinders, taper, meridian, rad, top } from '../profile.mjs'
import { paper, housing } from './lantern.mjs'
import { studio } from './study.mjs'
import { grain, furnitureVertex, furnitureFragment, shadeVertex, shadeFragment } from './light.mjs'
import { curtain, motes, selvage, photographPlate } from './lens.mjs'

/** The same span along viewer-right as in projected(), in mm. */
export function diagramSpan(width, height, zoom = 1) {
  return Math.max(800, 520 * width / height) / zoom
}

function pointCamera(camera, eye, target, span, aspect, up) {
  camera.position.copy(eye)
  camera.up.copy(up)
  camera.lookAt(target)
  if (camera.isPerspectiveCamera) {
    camera.aspect = aspect
    camera.fov = 2 * Math.atan(span / (2 * aspect * eye.distanceTo(target))) * 180 / Math.PI
  } else {
    camera.left = -span / 2
    camera.right = span / 2
    camera.top = span / (2 * aspect)
    camera.bottom = -camera.top
  }
  camera.updateProjectionMatrix()
}

function positionLens(options, uniforms, center) {
  const { camera, width, height, frame, yaw, pitch, zoom } = options
  const aspect = width / height, wing = uniforms.wings.value
  const optics = uniforms.optics.value
  if (camera === 'shot') {
    const photo = photograph(frame)
    const eye = new Vector3(...photo.eye), target = new Vector3(...photo.look)
    const focus = eye.distanceTo(new Vector3(...photo.focus))
    const lens = photo.lens
    // 36 mm-wide sensor. Circle of confusion is a radius measured in frame widths.
    optics.set(focus, lens * lens / (72 * photo.fstop * (focus - lens)), 0.021)
    wing.set(1, 1, 1, 1)
    return [eye, target, eye.distanceTo(target) * 36 / lens, new Vector3(0, 0, 1)]
  }
  const sight = audience(yaw, pitch)
  const flat = camera === 'diagram'
  const target = new Vector3(0, 0, flat ? 0 : center)
  const eye = new Vector3(sight.x, -sight.z, sight.y).multiplyScalar(1150).add(target)
  const span = flat ? diagramSpan(width, height, zoom) : Math.max(365, 454 * aspect) / zoom
  optics.set(1050, flat ? 0 : 0.0071 * Math.sqrt(zoom), 0.021)
  wing.set(eye.z + 251, 0.38 + sight.z, 0.81 + sight.x, 0.81 - sight.x)
  return [eye, target, span, new Vector3(sight.up[0], -sight.up[2], sight.up[1])]
}

export function createRoom(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false })
  const scene = new Scene(), finish = new Scene()
  const camera = new PerspectiveCamera(28, 1, 8, 4900)
  const diagram = new OrthographicCamera(-400, 400, 260, -260, 8, 4900)
  const plate = new WebGLRenderTarget(1, 1, {
    generateMipmaps: true, minFilter: LinearMipmapLinearFilter,
    samples: Math.min(4, renderer.capabilities.maxSamples),
  })
  const painted = new CanvasTexture(paintedPaper())
  painted.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  const tooth = grain()
  const rails = new Float32Array((bands * 2 + 1) * 2)
  const uniforms = {
    profile: { value: rails },
    optics: { value: new Vector3() },
    size: { value: new Vector2() },
    plate: { value: plate.texture },
    lift: { value: new Vector2() },
    lamp: { value: 0 },
    painted: { value: painted },
    tooth: { value: tooth },
    wings: { value: new Vector4() },
    panel: { value: new Vector3(areas.width, areas.height, areas.distance) },
    scrim: { value: new Vector4() },
  }
  const surface = new ShaderMaterial({
    uniforms, vertexShader: furnitureVertex, fragmentShader: furnitureFragment,
  })
  const translucent = new ShaderMaterial({
    uniforms, vertexShader: shadeVertex, fragmentShader: shadeFragment, side: DoubleSide,
  })
  const room = new Mesh(studio(), surface)
  const light = new Mesh(paper(), translucent)
  const hardware = new Map([['cylinder', housing(cylinders)]])
  const rims = new Mesh(hardware.get('cylinder'), surface)
  const scrim = curtain(uniforms), seam = selvage(uniforms), image = photographPlate(uniforms)
  const dust = motes(uniforms)
  for (const part of [light, rims, room, dust, scrim, seam]) {
    part.renderOrder = scene.children.length
    part.frustumCulled = false
    scene.add(part)
  }
  finish.add(image)
  const plateViewer = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  let disposed = false

  function draw({
    width, height, frame = 0, fold = 29, turn = 0, lamp = 0.8, method = 'chord',
    shape = 'cylinder', camera: mode = 'orbit', yaw = 0, pitch = 0, zoom = 1, screen,
  }) {
    if (disposed || width < 1 || height < 1) return
    const outline = shape === 'taper' ? taper : cylinders
    const cross = meridian(fold, method, outline)
    const bottom = cross.at(-1).y, middle = (top + bottom) / 2
    cross.forEach(({ r, y }, i) => {
      rails[2 * i] = r
      rails[2 * i + 1] = y
    })
    if (!hardware.has(shape)) hardware.set(shape, housing(outline))
    rims.geometry = hardware.get(shape)
    rims.rotation.z = light.rotation.z = rad(turn)
    uniforms.lift.value.set(middle, top - bottom)
    uniforms.lamp.value = lamp
    const size = uniforms.size.value
    if (size.x !== width || size.y !== height || canvas.width !== width || canvas.height !== height) {
      renderer.setSize(width, height, false)
      size.set(width, height)
      plate.setSize(width, height)
    }
    const { bow = 0, tilt = 0, standOff = 0, opacity = 0.72 } = screen || {}
    scrim.visible = seam.visible = Boolean(screen) && opacity > 0
    uniforms.scrim.value.set(bow, standOff, Math.tan(rad(tilt)), scrim.visible ? opacity : 0)
    const view = mode === 'diagram' ? diagram : camera
    const params = { camera: mode, width, height, frame, yaw, pitch, zoom }
    const [eye, target, span, up] = positionLens(params, uniforms, middle)
    pointCamera(view, eye, target, span, width / height, up)
    room.visible = dust.visible = mode !== 'diagram'
    renderer.setClearColor(room.visible ? 0x38424a : 0x415765, 1)
    renderer.setRenderTarget(plate)
    renderer.render(scene, view)
    renderer.setRenderTarget(null)
    renderer.render(finish, plateViewer)
  }

  function dispose() {
    if (disposed) return
    disposed = true
    for (const geometry of hardware.values()) geometry.dispose()
    for (const mesh of [room, light, image, scrim, seam, dust]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    for (const t of [painted, tooth, plate]) t.dispose()
    renderer.dispose()
  }

  return { draw, dispose }
}
