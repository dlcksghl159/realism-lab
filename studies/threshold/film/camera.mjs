/** Optional offline lens. The game and ID experiment import plain Three.js. */
import {
  PerspectiveCamera as Perspective,
  WebGLRenderer as BaseRenderer,
  WebGLRenderTarget,
  ShaderMaterial,
  Mesh,
  Scene,
  PlaneGeometry,
  Vector3,
  HalfFloatType,
  AddEquation,
  OneFactor,
  CustomBlending,
  NoBlending,
} from 'three'
export * from 'three'

let shot
export function expose(settings) {
  shot = settings
}

// The eye moves in the lens plane. Hold the focal plane still by
// shifting the frustum in the opposite direction.
export class PerspectiveCamera extends Perspective {
  updateProjectionMatrix() {
    if (!shot) return super.updateProjectionMatrix()
    this.position.set(...shot.eye)
    this.lookAt(...shot.aim)
    const focal = shot.focus ?? this.position.distanceTo(new Vector3(...shot.aim))
    this.translateX(shot.dx)
    this.translateY(shot.dy)
    super.updateProjectionMatrix()
    const p = this.projectionMatrix.elements
    p[8] -= (shot.dx * p[0]) / focal
    p[9] -= (shot.dy * p[5]) / focal
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert()
  }
}

export class WebGLRenderer extends BaseRenderer {
  constructor(options) {
    super(options)
    if (!this.extensions.has('EXT_color_buffer_float'))
      throw Error('The offline film needs half-float render targets')
    const sum = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false })
    const view = new Scene()
    const mat = new ShaderMaterial({
      uniforms: { exposures: { value: sum.texture }, gain: { value: 1 } },
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
      vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 st;
        uniform sampler2D exposures;
        uniform float gain;
        void main(){
          gl_FragColor=vec4(texture2D(exposures,st).rgb*gain,1.);
          #include <colorspace_fragment>
          float d=fract(51.988*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          gl_FragColor.rgb+=vec3((d-.5)*.004);
        }`,
    })
    const screen = new Mesh(new PlaneGeometry(2, 2), mat)
    screen.frustumCulled = false
    view.add(screen)
    const draw = this.render.bind(this),
      free = this.dispose.bind(this)
    this.render = (scene, camera) => {
      const surface = scene.children[0]?.material
      if (!shot || !surface?.uniforms?.plate) return draw(scene, camera)
      // The game has already applied its stylized curve and depth contact
      // treatment. Accumulate in linear display color, before sRGB encoding.
      sum.setSize(this.domElement.width, this.domElement.height)
      // Apply the game's final dither once after encoding. Adding it to
      // a linear buffer instead would amplify noise in the dark tread.
      if (!surface.transparent) {
        const noise = 'gl_FragColor.rgb+=vec3((jitter-.5)*.008);'
        if (!surface.fragmentShader.includes(noise)) throw Error('Check the display shader')
        surface.fragmentShader = surface.fragmentShader.replace(noise, '')
      }
      surface.transparent = true
      surface.blending = CustomBlending
      surface.blendEquation = AddEquation
      surface.blendSrc = OneFactor
      surface.blendDst = OneFactor
      this.setRenderTarget(sum)
      const clear = this.autoClear
      this.autoClear = false
      if (!shot.i) {
        const gl = this.getContext()
        gl.clearBufferfv(gl.COLOR, 0, new Float32Array(4))
      }
      draw(scene, camera)
      this.autoClear = clear
      this.setRenderTarget(null)
      if (shot.i + 1 === shot.samples) {
        mat.uniforms.gain.value = 1 / shot.samples
        draw(view, camera)
      }
    }
    this.dispose = () => {
      screen.geometry.dispose()
      mat.dispose()
      sum.dispose()
      free()
    }
  }
}
