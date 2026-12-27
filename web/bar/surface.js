import * as T from 'three'

// A small periodic value field. Use mip levels to avoid swimming after minification.
// The first channel drives tint. The remaining channels provide a signed perturbation.
export function lattice(){
  const n=64
  const data=new Uint8Array(n*n*n*4)
  let state=41825
  for(let i=0;i<data.length;i++){
    state^=state<<13
    state^=state>>>17
    state^=state<<5
    data[i]=state>>>24
  }
  const t=new T.Data3DTexture(data,n,n,n)
  t.format=T.RGBAFormat
  t.type=T.UnsignedByteType
  t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true
  t.needsUpdate=true
  return t
}

const strengths={
  'Deep bottle enamel':.32,'Porcelain enamel':.38,'Dark oxide':.46,
  'White stoneware':.26,'Nickel silver':.15,'Worktop steel':.22,
  'Aged brass':.31,'Copper tubing':.24,'Foot rubber':.39,
  'Flax':1,'Dyed yarn':1,'Underglaze':.90,'Stock':.7
}
export function finish(material){
 const finish=material.userData
 if(!finish.lo)return {}
 return {tintLow:{value:new T.Vector3(...finish.lo)},tintHigh:{value:new T.Vector3(...finish.hi)},
         grain:{value:strengths[finish.finish]??.31}}
}

export const surfaceHead=`
  uniform float localMirrors,ambientOcclusion,detail;
  uniform sampler2D underMap;
  #ifdef SURFACE_DRIFT
    precision highp sampler3D;
    uniform sampler3D field;
    uniform vec3 tintLow,tintHigh;
    uniform float grain;
    varying vec3 vObject;
    float paint(vec3 q){
       float a=texture(field,q).r;
       a+=.635*texture(field,q.yzx*2.035+.51).r;
       a+=.401*texture(field,q.zxy*4.113+.87).r;
       a+=.255*texture(field,q*8.255+.097).r;
       return a/2.291;
    }
  #endif
`

export const surfaceColor=`
#ifdef SURFACE_DRIFT
  float tint=clamp((paint(vObject*(39./64.))-.24)/.47,0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(tintLow,tintHigh,tint),detail);
  float fine=paint(vObject.yzx*(610./64.));
  roughnessFactor=clamp(roughnessFactor+detail*(.197*clamp((fine-.25)/.45,0.,1.)-.085),.08,1.);
#endif
`

export const relief=`
#ifdef SURFACE_DRIFT
  vec3 bump=texture(field,vObject*(1920./64.)).gba-.5;
  vec3 perturb=mat3(viewMatrix)*bump;
  normal=normalize(normal+perturb*detail*.089*grain);
#endif
`
