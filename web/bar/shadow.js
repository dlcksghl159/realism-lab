import * as T from 'three'

// Two nested orthographic shadow maps. All physical distances below are metres.
function lightCamera(origin, axis, span, size) {
  const camera = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.1, 5.1)
  camera.position.copy(origin).addScaledVector(axis, 2.6)
  camera.lookAt(origin)
  camera.updateMatrixWorld()
  const matrix = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const map = new T.WebGLRenderTarget(size, size, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  map.depthTexture = new T.DepthTexture(size, size, T.UnsignedIntType)
  map.depthTexture.minFilter = map.depthTexture.magFilter = T.NearestFilter
  return { camera, map, matrix }
}

export function shadows(renderer, axis, quality, software) {
  const wide = lightCamera(new T.Vector3(-0.11, 0.166, 0.045), axis, 2.35, quality ? 3072 : 1536)
  const near = lightCamera(
    new T.Vector3(0, 0.201, 0.098),
    axis,
    0.467,
    quality ? 3072 : software ? 1024 : 1536,
  )
  const mat = new T.MeshDepthMaterial({ side: T.DoubleSide, colorWrite: false })
  const cutouts = new Map()
  const uniforms = {
    farMap: { value: wide.map.depthTexture },
    nearMap: { value: near.map.depthTexture },
    farLight: { value: wide.matrix },
    nearLight: { value: near.matrix },
    softShadows: { value: 1 },
    dither: { value: 0 },
  }
  let dirty = true,
    revision = null
  const capture = (scene, lens, id) => {
    if (id === revision && !dirty) return
    revision = id
    const background = scene.background,
      prior = lens.visible
    lens.visible = false
    scene.background = null
    const list = []
    scene.traverseVisible((o) => {
      if (!o.isMesh) return
      const previous = o.material
      list.push([o, previous])
      let shadow = mat
      if (previous.alphaTest > 0 && previous.map) {
        if (!cutouts.has(previous))
          cutouts.set(
            previous,
            new T.MeshDepthMaterial({
              side: T.DoubleSide,
              colorWrite: false,
              alphaTest: previous.alphaTest,
              map: previous.map,
            }),
          )
        shadow = cutouts.get(previous)
      }
      o.material = shadow
    })
    try {
      if (dirty) {
        renderer.setRenderTarget(wide.map)
        renderer.render(scene, wide.camera)
        dirty = false
      }
      renderer.setRenderTarget(near.map)
      renderer.render(scene, near.camera)
    } finally {
      renderer.setRenderTarget(null)
      for (const [o, m] of list) o.material = m
      scene.background = background
      lens.visible = prior
    }
  }
  return {
    uniforms,
    capture,
    dispose() {
      mat.dispose()
      wide.map.dispose()
      near.map.dispose()
      for (const m of cutouts.values()) m.dispose()
    },
  }
}

export const diskShadow = `
uniform highp sampler2D nearMap;
uniform highp sampler2D farMap;
uniform mat4 nearLight,farLight;
uniform float softShadows,dither;
float separation(highp sampler2D tex,vec2 center,vec2 offset,float metreStep,vec2 slope,float at){
  vec2 q=center+offset/metreStep;
  vec2 cell=clamp(floor(q),vec2(0.),vec2(textureSize(tex,0))-1.);
  return at+dot(slope,offset)-5.*texelFetch(tex,ivec2(cell),0).r;
}
float visibilityAt(highp sampler2D tex,vec3 ndc,vec3 gx,vec3 gy,float span){
   vec2 uv=ndc.xy*.5+.5;
   if(max(abs(ndc.x),abs(ndc.y))>1.)return 1.;
   float scale=1./float(textureSize(tex,0).x);
   float stepM=scale*span;
   vec3 plane=cross(gx,gy);
   vec2 slope=clamp(-plane.xy*sign(plane.z)/max(abs(plane.z),1.e-15)*(5./span),-3.,3.);
   float steep=abs(slope.x)+abs(slope.y);
   vec2 center=uv/scale;
   float bias=stepM*(.29+.63*steep);
   float z=(ndc.z*.5+.5)*5.-bias;
   float middle=separation(tex,center,vec2(0.),stepM,slope,z);
   if(softShadows<.5)return step(middle,0.);
   float dsum=0.,n=0.;
   const mat2 spin=mat2(-.737368879, .675490294,-.675490294,-.737368879);
   float angle=6.283185*fract(dither+52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec2 dir=vec2(cos(angle),sin(angle));
   // Search in a small disk first, then enlarge near broad window edges.
   for(int i=0;i<9;i++){
      float f=(float(i)+.32)/9.;
      vec2 offset=dir*(.001+.013*f*f)*f;
      float dz=separation(tex,center,offset,stepM,slope,z);
      if(dz>0.){dsum+=min(dz,1.48);n+=1.;}
      dir=spin*dir;
   }
   float blocker=n>.5?dsum/n:max(0.,middle);
   float rad=min(.018,max(stepM*1.09,blocker*.012916));
   float total=0.;
   #ifdef SMALL_FILTER
   const int count=12;
   #else
   const int count=28;
   #endif
   for(int i=0;i<count;i++){
      vec2 offset=dir*sqrt((float(i)+.5)/float(count))*rad;
      float dz=separation(tex,center,offset,stepM,slope,z);
      total+=step(dz,0.);
      dir=spin*dir;
   }
   return total/float(count);
}
float lightAccess(vec3 p){
   vec3 closePos=(nearLight*vec4(p,1.)).xyz;
   vec3 widePos=(farLight*vec4(p,1.)).xyz;
   vec3 cx=dFdx(closePos),cy=dFdy(closePos),wx=dFdx(widePos),wy=dFdy(widePos);
   float visibility=1.;
   if(max(abs(closePos.x),abs(closePos.y))<.946){
     visibility=visibilityAt(nearMap,closePos,cx,cy,.467);
   }else{
     visibility=visibilityAt(farMap,widePos,wx,wy,2.35);
   }
   return visibility;
}
`
