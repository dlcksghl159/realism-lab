import * as T from 'three'
import { stack } from './still.js'

import presets from '../../studies/play/views.json'
export const views = presets
export const crystalHead = `
// A single backwards ray gives an apparent XY offset for the dial under
// its crystal. The underlying position still drives shadows and lighting.
uniform float crystal;
vec2 dialOffset(vec3 p){
  vec2 radial=p.xy-vec2(0.,.295);
  if(crystal==0.||p.z<.146||p.z>.1524||dot(radial,radial)>.032*.032)return vec2(0.);
  vec3 incoming=normalize(p-cameraPosition);
  if(incoming.z>-.28)return vec2(0.);
  vec2 straight=incoming.xy/incoming.z;
  vec2 q=radial+straight*(.1553-p.z);
  float front=.15552-.69*dot(q,q);
  vec3 n=normalize(vec3(1.38*q,1.));
  vec3 inside=refract(incoming,n,1./1.47);
  vec3 exitRay=refract(inside,vec3(0.,0.,1.),1.47);
  if(exitRay.z>=-.2)return vec2(0.);
  vec2 lateral=(straight-inside.xy/inside.z)*(.1535-front)+
               (straight-exitRay.xy/exitRay.z)*(p.z-.1535);
  float valid=(1.-smoothstep(.0310,.033,length(q)))*smoothstep(.28,.55,-incoming.z);
  return lateral*valid*crystal;
}
`
export function pose(camera, view, turn, tilt, zoom) {
  const aim = new T.Vector3(...view.aim),
    ray = new T.Vector3(...view.eye).sub(aim)
  const orbit = new T.Spherical().setFromVector3(ray)
  orbit.theta += turn
  orbit.phi = Math.max(0.155, Math.min(Math.PI / 2 - 0.016, orbit.phi - tilt))
  camera.position.setFromSpherical(orbit).add(aim)
  camera.lookAt(aim)
  const mobile = camera.aspect < 1
  const width = mobile ? 36 * Math.max(0.62, camera.aspect) : 36
  camera.fov = (2 * Math.atan(width / (2 * view.mm * camera.aspect * zoom)) * 180) / Math.PI
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  const axis = new T.Vector3()
  camera.getWorldDirection(axis)
  return new T.Vector3(...view.focus).sub(camera.position).dot(axis)
}

export async function output(renderer, base, quality) {
  const data = await fetch(base + 'display.rgb').then((r) => r.arrayBuffer())
  if (data.byteLength !== 48 ** 3 * 3) throw Error('Missing display reference')
  const rgb = new Uint8Array(data),
    lut = new Uint8Array(48 ** 3 * 4)
  for (let i = 0; i < lut.length / 4; i++) {
    lut[i * 4] = rgb[i * 3]
    lut[i * 4 + 1] = rgb[i * 3 + 1]
    lut[i * 4 + 2] = rgb[i * 3 + 2]
    lut[i * 4 + 3] = 255
  }
  const table = new T.Data3DTexture(lut, 48, 48, 48)
  table.format = T.RGBAFormat
  table.type = T.UnsignedByteType
  table.minFilter = table.magFilter = T.LinearFilter
  table.unpackAlignment = 1
  table.needsUpdate = true
  if (!renderer.extensions.has('EXT_color_buffer_float')) throw Error('Float render targets unavailable')
  const hdr = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: true,
    samples: quality ? 4 : 0,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  hdr.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const uniforms = {
    color: { value: hdr.texture },
    depth: { value: hdr.depthTexture },
    displayTable: { value: table },
    exposure: { value: 2 ** -0.83 },
    pixel: { value: new T.Vector2() },
    clip: { value: new T.Vector2() },
    integrated: { value: 0 },
    focus: { value: 1 },
    aperture: { value: 0 },
    lens: { value: 1 },
    maxBlur: { value: 12 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    defines: quality ? {} : { LIGHT_DOF: 1 },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 screen; void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
  precision highp sampler3D;
  varying vec2 screen;
  uniform highp sampler2D color,depth;
  uniform sampler3D displayTable;
  uniform vec2 pixel,clip;
  uniform float exposure,focus,aperture,lens,maxBlur,integrated;
  float coc(vec2 uv) {
     float z=textureLod(depth,uv,0.).r;
     float invZ=mix(1./clip.x,1./clip.y,z);
     return clamp(aperture*(1./focus-invZ),-maxBlur,maxBlur);
  }
  vec3 defocus(){
     vec3 original=textureLod(color,screen,0.).rgb;
     if(lens<0.5||integrated>.5)return original;
     float c=coc(screen);
     float radius=abs(c);
     float theta=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     vec2 stepDir=vec2(cos(theta),sin(theta));
     const mat2 golden=mat2(-.737368879,.675490294,-.675490294,-.737368879);
     // Extend the near layer across silhouettes, taking care not to blur the
     // in-focus background where the foreground does not reach.
     float nearR=max(0.,-c);
     for(int i=0;i<12;i++){
        float probe=maxBlur*(.16+.66*float(i)/11.);
        float d=-coc(screen+stepDir*probe*pixel);
        nearR=max(nearR,d*smoothstep(probe-2.,probe+.1,d));
        stepDir=golden*stepDir;
     }
     float reach=max(radius,nearR);
     if(reach<.43)return original;
     #ifdef LIGHT_DOF
       const int taps=17;
     #else
       const int taps=41;
     #endif
     vec4 base=vec4(0.);
     vec4 over=vec4(0.);
     float opacity=0.;
     float spacing=reach*inversesqrt(float(taps));
     float lod=max(0.,log2(max(.1,.92*spacing)));
     for(int i=0;i<taps;i++){
        float r=spacing*sqrt(float(i)+.18);
        vec2 uv=screen+pixel*r*stepDir;
        float f=coc(uv);
        float spread=1.+.47*spacing;
        float nearMask=1.-smoothstep(-1.2,-.15,f);
        float coverage=smoothstep(r-spread,r+spread,-f);
        float w=coverage*nearMask;
        float v=smoothstep(r-spread,r+spread,min(radius,abs(f)+.72));
        vec4 sampleRGB=vec4(textureLod(color,uv,lod).rgb,1.);
        base+=sampleRGB*(1.-nearMask)*v;
        over+=sampleRGB*w;
        opacity+=w;
        stepDir=golden*stepDir;
     }
     vec3 result=mix(original,base.rgb/max(.01,base.a),smoothstep(.42,1.12,radius)*smoothstep(.1,2.,base.a));
     float alpha=clamp((opacity/float(taps))*pow(reach/max(.98,nearR),2.),0.,1.);
     if(c<-.65)alpha=max(alpha,smoothstep(.64,1.63,-c)*(1.-smoothstep(.08,.36,base.a/float(taps))));
     return mix(result,over.rgb/max(.01,over.a),alpha*smoothstep(.08,1.,over.a));
  }
  vec3 present(vec3 v){
     vec3 code=clamp(log2(1.+max(v*exposure,vec3(0.))*128.)*(1./16.),0.,1.);
     return texture(displayTable,(code*47.+.5)/48.).rgb;
  }
  void main(){
     vec3 rgb=defocus();
     gl_FragColor=vec4(present(rgb),1.);
  }`,
  })
  const accumulation = stack(renderer, material)
  const layer = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  layer.add(quad)
  return {
    uniforms,
    resize(w, h) {
      hdr.setSize(w, h)
      uniforms.pixel.value.set(1 / w, 1 / h)
      uniforms.maxBlur.value = Math.min(32, Math.max(8, w * 0.016))
    },
    draw(scene, cam, frame = 0) {
      uniforms.clip.value.set(cam.near, cam.far)
      renderer.setRenderTarget(hdr)
      renderer.render(scene, cam)
      uniforms.integrated.value = 0
      uniforms.color.value = frame > 0 ? accumulation.push(hdr.texture, frame) : hdr.texture
      uniforms.integrated.value = frame > 0 ? 1 : 0
      renderer.setRenderTarget(null)
      renderer.render(layer, camera)
    },
    dispose() {
      accumulation.dispose()
      hdr.dispose()
      table.dispose()
      material.dispose()
      quad.geometry.dispose()
    },
  }
}
