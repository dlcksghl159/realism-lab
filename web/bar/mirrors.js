// Directions here are in the right-handed machine frame, metres, Y up.
// Capture a room once, then intersect a ray with its proxy volume.
export const mirrorTools = `
uniform float proxy,parallax,tableMap;
uniform sampler2D plateMap;
vec3 shell(vec3 origin,vec3 dir,vec3 lower,vec3 upper){
  vec3 limit=mix(lower,upper,step(vec3(0.),dir));
  vec3 flight=(limit-clamp(origin,lower,upper))/mix(min(dir,vec3(-.00001)),max(dir,vec3(.00001)),step(vec3(0.),dir));
  return origin+dir*max(.00001,min(flight.x,min(flight.y,flight.z)));
}
vec3 roomRay(vec3 surface,vec3 ray,vec3 capture,float blur){
  const mat3 spin=mat3(.96126169,0.,.27563736,0.,1.,0.,-.27563736,0.,.96126169);
  const vec3 lower=vec3(-.930,0.,-.713);
  const vec3 upper=vec3(1.43,1.97,2.76);
  vec3 p=spin*surface;
  vec3 c=spin*capture;
  vec3 contact=shell(p,spin*ray,lower,upper);
  vec3 offset=contact-c;
  vec3 direction=transpose(spin)*normalize(offset);
  vec3 margins=min(upper-p,p-lower);
  float inBounds=smoothstep(-.015,.07,min(margins.x,margins.z));
  float weight=inBounds*localMirrors*parallax*(1.-smoothstep(.38,.93,blur));
  float reliable=smoothstep(.01,.099,distance(p,contact)) * smoothstep(-.2,.51,dot(direction,ray));
  return normalize(mix(ray,direction,weight*reliable));
}
// Approximate the ceramic body for rays reflected by the grate and back plate.
// The inside is open on the real model. Keep the actual ceramic out of its own proxy.
vec4 cupMirror(vec3 origin,vec3 ray,float roughness){
  vec3 point=origin-vec3(0.,.076,.099);
  vec3 inv=vec3(1./.032,1./.026,1./.032);
  vec3 p=point*inv;
  vec3 d=ray*inv;
  float at=-dot(p,d)/dot(d,d);
  float gap=length(p+d*max(0.,at));
  float blur=clamp(at*roughness*roughness*42.,.045,1.);
  float weight=(1.-smoothstep(1.-blur,1.+blur,gap))*smoothstep(.0003,.006,at);
  float entry=at-sqrt(max(0.,(1.-gap*gap)/dot(d,d)));
  vec3 n=normalize((p+d*entry)*inv);
  vec3 incoming=vec3(-.78111268,.52293797,.34117278);
  vec3 sky=vec3(.31,.22,.157)*(.60+.50*n.y);
  float facing=max(0.,dot(incoming,n));
  vec3 wall=sky+vec3(5.4,3.27,1.76)*facing;
  return vec4(wall,weight);
}
`
export const table = `
  vec3 fromBoard=vStage-vec3(-.336,.14,.316);
  float nearBoard=tableMap*localMirrors*(1.-smoothstep(.166,.462,length(fromBoard*vec3(1.,2.,1.))));
  if(nearBoard>.005){
    vec3 boardRay=roomRay(vStage,reflectVec,vec3(-.336,.14,.316),roughness);
    vec4 desk=textureCubeUV(plateMap,envMapRotation*boardRay,roughness);
    envMapColor=mix(envMapColor,desk,nearBoard);
  }
`
export const alcove = `
  vec3 lo=vec3(-.151,.048,.015);
  vec3 hi=vec3(.151,.232,.208);
  vec3 margins=min(vStage-lo,hi-vStage);
  float visibility=smoothstep(-.013,.019,min(margins.x,min(margins.y,margins.z)));
  float amount=localMirrors*visibility;
  if(amount>.0001){
    vec3 hit=shell(vStage,reflectVec,lo,hi);
    vec3 aligned=normalize(hit-vec3(0.,.118,.099));
    float front=smoothstep(.16,.208,hit.z);
    float side=smoothstep(.11,.15,abs(hit.x));
    float opening=max(front,side);
    float support=smoothstep(.011,.066,distance(hit,vStage));
    float reliability=smoothstep(-.31,.4,dot(aligned,reflectVec));
    float strength=(1.-opening)*support*reliability*(1.-smoothstep(.27,.84,roughness));
    vec3 ray=normalize(mix(reflectVec,aligned,strength));
    vec4 local=textureCubeUV(underMap,envMapRotation*ray,roughness);
    local.rgb=mix(local.rgb,envMapColor.rgb,opening);
    #ifndef NO_CUP_PROXY
      vec4 ceramic=cupMirror(vStage,reflectVec,roughness);
      local.rgb=mix(local.rgb,ceramic.rgb,proxy*ceramic.a);
    #endif
    envMapColor=mix(envMapColor,local,amount);
  }
`
