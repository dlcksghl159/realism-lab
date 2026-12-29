import * as T from 'three'
import functions from './room.glsl'

export function interior(scene, common) {
  const geom = new T.BoxGeometry(2, 2, 2)
  const finish = new T.ShaderMaterial({
    uniforms: common,
    depthWrite: false,
    side: T.BackSide,
    vertexShader: `varying vec3 ray;
       void main(){
         ray=position;
         vec4 pos=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
         gl_Position=pos.xyww;
       }`,
    fragmentShader:
      functions +
      `
       varying vec3 ray;
       uniform float inverseGain;
       void main(){gl_FragColor=vec4(roomBackdrop(normalize(ray))*inverseGain,1.);}`,
  })
  const box = new T.Mesh(geom, finish)
  box.frustumCulled = false
  box.name = 'studio'
  box.renderOrder = 50
  const show = (on) => {
    box.visible = on && !!common.studio.value
  }
  let disposed = false
  async function load(base = './gear/') {
    const response = await fetch(new URL('room.bin', new URL(base, location.href)))
    if (!response.ok) throw Error('Missing workroom')
    const buffer = await response.arrayBuffer()
    if (buffer.byteLength !== 520 * 488 * 4) throw Error('Workroom dimensions')
    if (disposed) return
    const bytes = new DataView(buffer)
    const tex = new T.DataTexture(
      Uint32Array.from({ length: 520 * 488 }, (_, i) => bytes.getUint32(i * 4, true)),
      520,
      488,
      T.RGBFormat,
      T.UnsignedInt5999Type,
    )
    tex.magFilter = tex.minFilter = T.LinearFilter
    tex.generateMipmaps = false
    tex.needsUpdate = true
    common.studio.value?.dispose()
    common.studio.value = tex
    scene.add(box)
    show(true)
  }
  function dispose() {
    disposed = true
    box.removeFromParent()
    geom.dispose()
    finish.dispose()
    common.studio.value?.dispose()
    common.studio.value = null
  }
  return { load, show, dispose }
}
