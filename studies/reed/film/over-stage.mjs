import { WebGLRenderer, WebGLRenderTarget, ShaderMaterial, DoubleSide, NoBlending } from 'three'
import { skinDepth } from '../../../web/reed/surface.mjs'
import { wetland } from '../../../web/reed/wetland.mjs'
import { RELEASE } from '../../../web/reed/track.mjs'

// The diagnostic is deliberately narrower than full transparency. At
// overlaps, identify which KIND of surface the ray meets first.
window.overlap = ({ w = 768, h = 432, method = 'legacy' }) => {
  const renderer = new WebGLRenderer()
  const v = wetland(renderer, { portrait: true, samples: 0, splash: method })
  v.size(w, h)
  const { hero, subject, camera, spray } = v
  const { parts } = spray
  const gl = renderer.getContext()
  const target = new WebGLRenderTarget(w, h)
  const state = { depth: { value: subject.depthTexture } }
  const mat = parts.map(
    (p, i) =>
      new ShaderMaterial({
        vertexShader: p.material.vertexShader,
        fragmentShader: `uniform sampler2D depth;
  void main(){
    float opaque=texelFetch(depth,ivec2(gl_FragCoord.xy),0).x;
    if(gl_FragCoord.z>=opaque)discard;
    gl_FragColor=vec4(${i === 0 ? '1.,0.,0.' : '0.,1.,0.'},1.);
  }`,
        uniforms: state,
        side: DoubleSide,
        depthWrite: true,
        transparent: true,
        blending: NoBlending,
        forceSinglePass: true,
      }),
  )
  for (let i = 0; i < parts.length; i++) parts[i].material = mat[i]
  const skin = skinDepth(parts)
  hero.add(...skin.proxies)
  const rgba = new Uint8Array(w * h * 4)
  function pass(mode) {
    for (const [i, p] of parts.entries()) {
      const bounds = p.isInstancedMesh ? p : p.geometry
      bounds.boundingSphere = null
      p.material.depthWrite = mode === 'depth'
      p.renderOrder = mode === 'fresh' ? 0 : mode === 'behind' ? i + 1 : i === 0 ? 3 : i
    }
    skin.sync()
    if (mode !== 'nearest') for (const p of skin.proxies) p.visible = false
    camera.layers.set(2)
    renderer.setRenderTarget(target)
    renderer.render(hero, camera)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
    renderer.setRenderTarget(null)
    if (gl.getError() || gl.isContextLost()) throw Error('Visibility read failed')
    const ids = new Uint8Array(w * h)
    for (let i = 0; i < ids.length; i++) ids[i] = rgba[i * 4] ? 1 : rgba[i * 4 + 1] ? 2 : 0
    return ids
  }
  const rows = []
  for (const [view, eye] of Object.entries({
    front: [0, 158, 1850],
    rear: [-885, 63, -1763],
    side: [-2203, 78, 253],
    high: [635, 1352, 974],
  })) {
    for (const ms of [
      202, 218, 234, 250, 266, 282, 298, 314, 330, 346, 362, 378, 394, 410, 426, 442, 458, 474, 490, 506,
      522,
    ]) {
      const time = RELEASE + ms / 1000
      camera.position.set(...eye)
      camera.lookAt(...(ms <= 330 ? [-312, -169, 93] : [-506, -169, 36]))
      camera.layers.set(0)
      v.draw(time)
      const ref = pass('depth'),
        a = pass('behind'),
        b = pass('front'),
        c = pass('fresh'),
        d = pass('nearest')
      let double = 0,
        behind = 0,
        front = 0,
        fresh = 0,
        nearest = 0,
        holes = 0
      for (let j = 0; j < ref.length; j++) {
        if (a[j] !== b[j]) double++
        if (ref[j] !== a[j]) behind++
        if (ref[j] !== b[j]) front++
        if (ref[j] !== c[j]) fresh++
        if (ref[j] !== d[j]) nearest++
        if (!a[j] !== !b[j] || !c[j] !== !ref[j] || !d[j] !== !ref[j]) holes++
      }
      rows.push({ view, ms, double, behind, front, fresh, nearest, holes })
    }
  }
  return rows
}
