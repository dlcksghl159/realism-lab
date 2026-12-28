import * as T from 'three'
import { expose, scout, spread, defocus, glow, film } from './optics.js'

const vertexShader = `
varying vec2 tx;
void main(){
 tx=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`
const prop = (value) => ({ value })

function screen(fragmentShader, uniforms) {
  return new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    uniforms,
    vertexShader,
    fragmentShader,
  })
}

export class Lens {
  constructor(renderer) {
    this.renderer = renderer
    this.present = new T.Scene()
    this.cam = new T.Camera()
    this.float = renderer.extensions.has('EXT_color_buffer_float')
    const settings = {
      type: this.float ? T.HalfFloatType : T.UnsignedByteType,
      format: T.RGBAFormat,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      samples: 0,
    }
    this.target = new T.WebGLRenderTarget(1, 1, {
      ...settings,
      depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    })
    const buffer = () => new T.WebGLRenderTarget(1, 1, { ...settings, depthBuffer: false })
    this.plate = buffer()
    this.plate.texture.generateMipmaps = true
    this.plate.texture.minFilter = T.LinearMipmapLinearFilter
    this.soft = buffer()
    this.tiles = buffer()
    this.spread = buffer()
    this.haze = Array.from({ length: 5 }, buffer)
    this.aperture = 0
    this.depth = 0.0
    this.focus = 12
    this.high = true
    const base = {
      src: prop(this.target.texture),
      linearDepth: prop(this.target.depthTexture),
      optics: prop(new T.Vector4()),
      limit: prop(new T.Vector2()),
      pixels: prop(new T.Vector2(1, 1)),
      plate: prop(this.plate.texture),
      tiles: prop(this.tiles.texture),
      spreadMap: prop(this.spread.texture),
    }
    this.display = {
      ...base,
      toneMappingExposure: prop(1),
      curve: prop(1),
      contrast: prop(1.05),
      saturation: prop(1.08),
      exposure: prop(1.42),
      grain: prop(0.008),
      inspect: prop(0),
      falloff: prop(0.58),
      bloom: prop(0.103),
      soft: prop(this.soft.texture),
    }
    this.haze.forEach((b, i) => (this.display['haze' + i] = prop(b.texture)))
    this.negative = screen(expose, base)
    this.tile = screen(scout, base)
    this.fatten = screen(spread, base)
    this.full = screen(defocus(44), base)
    this.fast = screen(defocus(17), base)
    this.print = screen(film, this.display)
    this.flare = screen(glow, { previous: prop(null), d: prop(new T.Vector2()) })
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.print)
    this.quad.frustumCulled = false
    this.present.add(this.quad)
  }
  size(w, h, samples = 0) {
    this.renderer.setSize(w, h, false)
    this.display.pixels.value.set(w, h)
    if (this.target.samples !== samples) {
      this.target.dispose()
      this.target.samples = samples
    }
    this.target.setSize(w, h)
    const scale = (b, k) => b.setSize(Math.max(1, Math.ceil(w / k)), Math.max(1, Math.ceil(h / k)))
    this.haze.forEach((b, i) => scale(b, 2 ** (i + 1)))
    scale(this.plate, 2)
    scale(this.soft, 2)
    scale(this.tiles, 8)
    scale(this.spread, 8)
  }
  pass(material, target) {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.present, this.cam)
  }
  draw(scene, camera) {
    const r = this.renderer
    const { width: w, height: h } = this.target
    const px = h * 0.5 * camera.projectionMatrix.elements[5]
    const blur = this.float && this.focus > 0 ? (this.aperture * 0.5 * px) / this.focus : 0
    this.display.optics.value.set(camera.near, camera.far, this.focus, blur)
    this.display.limit.value.set(Math.min(17, h / 53), this.depth)
    r.setRenderTarget(this.target)
    r.render(scene, camera)
    if (blur > 0) {
      this.pass(this.negative, this.plate)
      this.pass(this.tile, this.tiles)
      this.pass(this.fatten, this.spread)
      this.pass(this.high ? this.full : this.fast, this.soft)
    }
    if (this.display.bloom.value > 0) {
      let prior = this.target
      for (const page of this.haze) {
        this.flare.uniforms.previous.value = prior.texture
        this.flare.uniforms.d.value.set(1.18 / prior.width, 1.18 / prior.height)
        this.pass(this.flare, page)
        prior = page
      }
    }
    this.pass(this.print, null)
  }
}
