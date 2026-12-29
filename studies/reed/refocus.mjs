import * as T from 'three'

export function reflection({ pool, fields, art }) {
  const mat = pool.water.material
  const rt = pool.mirror
  rt.texture.generateMipmaps = true
  rt.texture.minFilter = T.LinearMipmapLinearFilter
  rt.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const inverse = new T.Matrix4(),
    row = new T.Vector4()
  const reflect = pool.reflect
  pool.reflect = (...args) => {
    reflect(...args)
    const m = inverse.copy(pool.fields.mirrorVP.value).invert().elements
    row.set(m[3], m[7], m[11], m[15])
  }
  const policy = { value: 0 }
  const width = { value: 1.55 }
  const outer = { value: 1 },
    shade = art.children[0].material
  fields.outer = outer
  shade.fragmentShader =
    'uniform float outer;\n' +
    shade.fragmentShader.replace(
      ' vec4 bank=blurred',
      ' rad*=mix(outer,1.,textureLod(bankPhoto,.5+(q-.5)*bankFit,0.).a); vec4 bank=blurred',
    )
  Object.assign(mat.uniforms, {
    riverDepth: { value: rt.depthTexture },
    row: { value: row },
    policy,
    width,
  })
  for (const k of ['focal', 'focus', 'fStop', 'frame', 'scales', 'shortScale', 'enabled'])
    mat.uniforms[k] = fields[k]
  mat.fragmentShader = mat.fragmentShader
    .replace(
      'void main(){',
      `
 uniform sampler2D riverDepth;
 uniform vec4 row,scales;
 uniform vec2 frame;
 uniform float policy,width,focal,focus,fStop,shortScale,enabled;
 vec3 filtered(vec2 uv){
  if(policy==0.||enabled<.5)return textureLod(riverMap,uv,0.).rgb;
  if(policy==1.)return texture2D(riverMap,uv).rgb;
  float mag=.5*.9*focal*focal*shortScale*frame.y*scales.w*focus/(24.*fStop*max(1.,focus-focal));
  float iw=gl_FragCoord.w;
  float d=texture2D(riverDepth,uv).r;
  float iv=max(0.,dot(row,vec4(vec3(uv,d)*2.-1.,1.)));
  if(policy==2.)iv=1./4300.;
  float r=mag*(policy==4.?max(0.,abs(iv-1./focus)-abs(iw-1./focus)):abs(iw-iv));
  return textureLod(riverMap,uv,max(0.,log2(max(1.,width*r)))).rgb;
 }
 void main(){`,
    )
    .replace('vec4(sqrt(energy),1.)', 'vec4(sqrt(energy),0.)')
    .replace('mix(haze,texture2D(riverMap,uv).rgb', 'mix(haze,filtered(uv)')
  mat.needsUpdate = true
  return ({ reflect = 0, k = 1.55, base = 1 } = {}) => {
    outer.value = base
    policy.value = reflect
    width.value = k
  }
}
