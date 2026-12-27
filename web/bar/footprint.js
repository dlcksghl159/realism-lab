// Compare the engine's scalar widening, a bounded control, and two estimates
// based on covariance. Work with normal gradients and a box pixel (variance 1/12).
// Derivation and differences from published methods in studies/play/highlights.md.
import { ShaderChunk } from 'three'

export const header = `
 uniform float smoothing;
 vec3 bend=vec3(1.,0.,0.);
 vec2 widthGGX=vec2(1.);
`

const filter = `
if(smoothing<.5){
  material.roughness+=geometryRoughness;
}else if(smoothing<1.5){
  material.roughness+=min(filterWidth.y,geometryRoughness*filterWidth.x);
}else{
  vec3 rx=dFdx(nonPerturbedNormal);
  vec3 ry=dFdy(nonPerturbedNormal);
  rx-=normal*dot(rx,normal);
  ry-=normal*dot(ry,normal);
  float xx=dot(rx,rx);
  float xy=dot(rx,ry);
  float yy=dot(ry,ry);
  float trace=xx+yy;
  float gap=length(vec2(xx-yy,2.*xy));
  vec2 eig=.5*max(vec2(trace+gap,trace-gap),vec2(0.));
  if(eig.x>1.e-8){
    // Use the longer of two equivalent forms near axis-aligned eigenvectors.
    vec3 e=xx>=yy ? rx*(eig.x-yy)+ry*xy : ry*(eig.x-xx)+rx*xy;
    bend=e/max(length(e),1.e-18);
  }
  if(smoothing<2.5)eig=vec2(.5*trace);
  float base=pow2(pow2(clamp(material.roughness,0.,1.)));
  vec2 k=min(eig*(1./6.),vec2(.32))*(1.-base);
  widthGGX=sqrt((base+k)/(vec2(1.)+k));
  material.roughness=sqrt(sqrt(widthGGX.x*widthGGX.y));
}
`

const ggx = `
  if(smoothing>2.5&&widthGGX.x>widthGGX.y+.0001){
    vec3 across=cross(normal,bend);
    vec3 ht=vec3(dot(halfDir,bend)/widthGGX.x,dot(halfDir,across)/widthGGX.y,dotNH);
    float density=1./max(1.e-10,PI*widthGGX.x*widthGGX.y*pow2(dot(ht,ht)));
    float l=length(vec3(widthGGX*vec2(dot(lightDir,bend),dot(lightDir,across)),dotNL));
    float v=length(vec3(widthGGX*vec2(dot(viewDir,bend),dot(viewDir,across)),dotNV));
    return F*density*.5/max(1.e-6,l*dotNV+v*dotNL);
  }
`

const reflected = `
 float excess=max(0.,widthGGX.x*widthGGX.x-widthGGX.y*widthGGX.y);
 if(smoothing>2.5&&excess>.001){
   // Keep the capture's circular filter for the narrower axis, then integrate
   // three samples along the broader direction.
   vec3 stepNormal=bend*sqrt(excess);
   float span=sqrt(widthGGX.y);
   radiance+=.5*getIBLRadiance(geometryViewDir,geometryNormal,span);
   radiance+=.25*getIBLRadiance(geometryViewDir,normalize(geometryNormal+stepNormal),span);
   radiance+=.25*getIBLRadiance(geometryViewDir,normalize(geometryNormal-stepNormal),span);
 }else{
   radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
 }
`

function patch(chunk, marker, code) {
  if (!chunk.includes(marker)) throw Error('Incompatible physical shader')
  return chunk.replace(marker, code)
}
export const adjustMaterial = patch(
  ShaderChunk.lights_physical_fragment,
  'material.roughness += geometryRoughness;',
  filter,
)
const lighting = ShaderChunk.lights_physical_pars_fragment
const brdf = lighting.indexOf('vec3 BRDF_GGX(')
if (brdf < 0) throw Error('Missing specular model')
export const adjustLight =
  lighting.slice(0, brdf) +
  patch(lighting.slice(brdf), '#ifdef USE_ANISOTROPY', ggx + '#ifdef USE_ANISOTROPY')
export const adjustMaps = patch(
  ShaderChunk.lights_fragment_maps,
  'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',
  reflected,
)
