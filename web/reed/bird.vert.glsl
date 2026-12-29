attribute vec4 ink;
attribute float contact;
uniform float spread,supportMM,taper;
varying vec3 place, normalWS, base;
varying vec2 local;
varying vec4 coat;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  place = world.xyz;
  normalWS = transpose(inverse(mat3(modelMatrix))) * normal;
  local = uv;
  base = color;
  coat = ink;
  coat.w*=1.-contact*(1.-spread);
  gl_Position=projectionMatrix*viewMatrix*world;
  // The inner sheet fills gaps behind the flight feathers. Preserve its
  // footprint but reduce its depth priority as the wing spreads.
  if(ink.x==10. && ink.y==.5 && spread>0. && supportMM>0.){
    vec4 p=viewMatrix*world;
    float amount=taper>0.?smoothstep(0.,taper,(1.-uv.x)*90.):1.;
    p.z-=supportMM*smoothstep(.0,.82,spread)*amount;
    vec4 lower=projectionMatrix*p;
    if(lower.w>.001) gl_Position.z=lower.z*gl_Position.w/lower.w;
  }
}
