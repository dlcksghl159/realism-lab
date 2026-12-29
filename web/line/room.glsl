// Equirectangular radiance, y up. Each of the 11 levels is prefiltered
// separately and has a one-texel border for linear interpolation.
uniform sampler2D studio;
uniform float finiteRoom;
uniform float probeWeight;
uniform float softness;
uniform float backgroundGain;

vec2 panoramaUV(vec3 d){
  vec3 n=normalize(d);
  float a=dot(n.xz,n.xz)<1.e-12?0.:atan(n.x,-n.z);
  return .5+vec2(a*.1591549430919,asin(clamp(n.y,-1.,1.))*.31830988618379);
}
vec3 skyLevel(float i,vec2 uv){
  vec2 cell=vec2(0.);
  float w=512.;
  if(i>6.5){
    cell=vec2((i-7.)*66.,454.);
    w=64.;
  }else if(i>2.5){
    cell=vec2((i-3.)*130.,388.);
    w=128.;
  }else if(i>.5){
    cell=vec2((i-1.)*258.,258.);
    w=256.;
  }
  return textureLod(studio,(cell+1.+uv*vec2(w,w*.5))/vec2(520.,488.),0.).rgb;
}
vec3 probeDirection(vec3 p,vec3 ray){
  vec3 halfBox=vec3(2455.,1651.5,2199.);
  vec3 q=p-vec3(0.,821.5,0.);
  vec3 t=(halfBox-sign(ray)*q)/max(abs(ray),vec3(.00001));
  float exitAt=min(min(t.x,t.y),t.z);
  vec3 delta=halfBox-abs(q);
  float inside=smoothstep(.0,366.,min(min(delta.x,delta.y),delta.z));
  vec3 hit=p+ray*max(0.,exitAt)-vec3(0.,50.,0.);
  return mix(ray,normalize(hit),inside*finiteRoom);
}
vec3 filteredRoom(vec3 d,float level){
  float l=clamp(level,0.,10.);
  vec2 uv=panoramaUV(d);
  float i=min(floor(l),9.);
  return mix(skyLevel(i,uv),skyLevel(i+1.,uv),l-i);
}
vec3 roomBackdrop(vec3 d){
  vec3 a=filteredRoom(probeDirection(cameraPosition,d),softness);
  return a*backgroundGain;
}
