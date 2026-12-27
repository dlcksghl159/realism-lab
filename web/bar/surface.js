import * as T from 'three'

// Blender gives a 12-direction gradient alphabet. Two indices share a byte.
// Extend by one texel at the high edges, so the last voxel can interpolate
// against the first gradient with an intercept in the same coordinate frame.
export function lattice(bytes) {
  const count = 64 ** 3 / 2,
    offset = 36 + count
  if (bytes.byteLength <= offset || (bytes.byteLength - offset) % 48) throw Error('Invalid paint volume')
  const directions = new Int8Array(bytes, 0, 36)
  const codes = new Uint8Array(bytes, 36, count)
  const data = new Uint16Array(4 * 65 ** 3)
  const toHalf = T.DataUtils.toHalfFloat
  const lut = Array.from({ length: 129 }, (_, n) => toHalf(n - 64))
  let i = 0
  for (let z = -32; z <= 32; z++)
    for (let y = -32; y <= 32; y++)
      for (let x = -32; x <= 32; x++) {
        const index = (x & 63) + 64 * (y & 63) + 4096 * (z & 63)
        const which = 3 * ((codes[index >> 1] >> ((index & 1) * 4)) & 15)
        const a = directions[which],
          b = directions[which + 1],
          c = directions[which + 2]
        const plane = -(a * x + b * y + c * z)
        data[i++] = lut[64 + a]
        data[i++] = lut[64 + b]
        data[i++] = lut[64 + c]
        data[i++] = lut[64 + plane]
      }
  const field = new T.Data3DTexture(data, 65, 65, 65)
  field.format = T.RGBAFormat
  field.type = T.HalfFloatType
  field.magFilter = field.minFilter = T.LinearFilter
  field.needsUpdate = true
  const frames = new Float32Array(bytes, offset)
  const basis = new T.DataTexture(frames, 3, frames.length / 12, T.RGBAFormat, T.FloatType)
  basis.needsUpdate = true
  return { field: { value: field }, basisTable: { value: basis } }
}

export const basisHead = `
  attribute float _basis;
  uniform float coordinates;
  uniform sampler2D basisTable;
  varying vec3 vObject;
  vec3 originalFrame(vec3 p){
    int row=int(_basis+.5);
    vec4 position=vec4(p,1.);
    return vec3(dot(texelFetch(basisTable,ivec2(0,row),0),position),
                dot(texelFetch(basisTable,ivec2(1,row),0),position),
                dot(texelFetch(basisTable,ivec2(2,row),0),position));
  }
`

const strengths = {
  'Deep bottle enamel': 0.32,
  'Porcelain enamel': 0.38,
  'Dark oxide': 0.46,
  'White stoneware': 0.26,
  'Nickel silver': 0.15,
  'Worktop steel': 0.22,
  'Aged brass': 0.31,
  'Copper tubing': 0.24,
  'Foot rubber': 0.39,
  'Circular satin': 0.26,
  'Champagne turned': 0.28,
  'Red enamel': 0.25,
  Flax: 1,
  'Dyed yarn': 1,
  Underglaze: 0.9,
  Stock: 0.7,
}
export function finish(material) {
  const finish = material.userData
  if (!finish.lo) return {}
  return {
    tintLow: { value: new T.Vector3(...finish.lo) },
    tintHigh: { value: new T.Vector3(...finish.hi) },
    grain: { value: strengths[finish.finish] ?? 0.31 },
  }
}

export const surfaceHead = `
  uniform float localMirrors,ambientOcclusion,detail;
  uniform sampler2D underMap;
  #ifdef SURFACE_DRIFT
    precision highp sampler3D;
    uniform sampler3D field;
    uniform vec3 tintLow,tintHigh;
    uniform float grain;
    varying vec3 vObject;
    // The dot product is linear in all four coefficients. Filter the planes,
    // then evaluate once. Fade high bands as the pixel grows in object space.
    float noiseBand(vec3 p,float stepSize){
      vec3 t=fract(p);
      vec3 low=mod(floor(p)+32.,64.);
      vec3 curve=t*t*t*(10.+t*(6.*t-15.));
      vec4 coeff=texture(field,(low+curve+.5)/65.);
      float wave=dot(coeff,vec4(low-32.+t,1.));
      return .491*wave*(1.-smoothstep(.25,1.,stepSize));
    }
    float paint(vec3 q,float stepSize,float persistence){
      float a=noiseBand(q,stepSize);
      float b=noiseBand(2.*q,stepSize*2.);
      float c=noiseBand(4.*q,stepSize*4.);
      #ifndef SMALL_FILTER
        float d=noiseBand(8.*q,stepSize*8.);
        float e=noiseBand(16.*q,stepSize*16.);
        c+=persistence*(d+persistence*e);
      #endif
      return a+persistence*(b+persistence*c);
    }
  #endif
`

export const surfaceColor = `
#ifdef SURFACE_DRIFT
  float pixel=max(length(dFdx(vObject)),length(dFdy(vObject)));
  float colorField=.5+paint(vObject*39.,pixel*39.,.63)/2.59624377;
  float tint=clamp((colorField-.24)/.47,0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(tintLow,tintHigh,tint),detail);
  float fine=.5+paint(vObject*610.,pixel*610.,.52)/2.00412416;
  float lowGloss=max(.08,roughnessFactor-.085);
  float highGloss=roughnessFactor+.112;
  float r=mix(lowGloss,highGloss,clamp((fine-.25)/.45,0.,1.));
  roughnessFactor=mix(roughnessFactor,r,detail);
#endif
`

export const relief = `
#ifdef SURFACE_DRIFT
  // Surface gradient of a small height field in metres, in view space.
  vec3 du=-dFdx(vViewPosition),dv=-dFdy(vViewPosition);
  vec3 nu=cross(dv,normal),nv=cross(normal,du);
  float jacobian=dot(du,nu);
  float height=noiseBand(vObject*1920.,pixel*1920.)*.00009*.22*grain;
  vec3 slope=dFdx(height)*nu+dFdy(height)*nv;
  normal=normalize(normal-detail*slope*sign(jacobian)/max(abs(jacobian),1.e-14));
#endif
`
