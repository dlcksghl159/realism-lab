// A finite mountain valley. Directional haze uses the integral of a
// height dependent extinction approximation, with a small optical depth near
// the floor. Composite in scene radiance before exposure and glare.
uniform sampler2D heaven;
uniform float mist;
uniform float mirrorPass;
uniform vec3 audience;
vec2 skyUV(vec3 d){
 return vec2(.5+atan(d.x,-d.z)/(2.*PI),clamp(acos(clamp(d.y,-1.,1.))/(.5625*PI),.001,.998));
}
vec3 skyRay(vec3 d){
 vec3 s=(exp2(texture2D(heaven,skyUV(d)).rgb*8.)-1.)*.25;
 float l=sat(dot(d,sun));
 float disc=1.-smoothstep(.003,.007,length(d-sun));
 vec3 glow=vec3(1.,.638,.319)*(.56*pow(l,4.)+.74*pow(l,36.)+1.8*pow(l,288.)+28.*disc);
 return s*vec3(.96,1.09,1.15)+glow;
}
vec3 scatter(vec3 dir){
 float m=sat(dot(dir,sun));
 return mix(vec3(.283,.486,.653),vec3(.724,.738,.601),sat(.277-dir.y*2.4))+
   vec3(1.,.696,.384)*(.633*pow(m,7.)+.816*pow(m,44.));
}
float depthThrough(vec3 p,vec3 q){
 float len=length(q-p);
 float dy=(q.y-p.y)*.071;
 float atEye=exp(clamp(-.071*(p.y-1.7),-3.,2.));
 float v=abs(dy)<.001?1.-.5*dy:(1.-exp(clamp(-dy,-6.,5.)))/dy;
 float path=max(0.,len-4.);
 return (.0073+.0135*atEye*v)*path*mist;
}
vec3 air(vec3 c,vec3 p){
 vec3 d=p-cameraPosition;
 vec3 a=scatter(normalize(d));
 return mix(a,c,exp(-depthThrough(cameraPosition,p)*vec3(.85,1.,1.096)));
}
vec3 groundLight(vec3 n){
 return ambient*mix(vec3(.55,.48,.42),vec3(.91,1.14,1.31),n.y*.5+.5);
}
uniform vec3 centres[2];
uniform float cutAway;
// When a portrait camera backs through a parapet, remove only objects
// behind the players, on the audience side. Keep the same cut in reflections.
bool nearCut(vec3 p){
  if(cutAway<.5)return false;
  vec2 mid=(centres[0].xz+centres[1].xz)*.5;
  vec2 front=normalize(audience.xz-mid);
  float distanceAlong=dot(front,p.xz-mid);
  float shoulder=max(dot(front,centres[0].xz-mid),dot(front,centres[1].xz-mid));
  float allow=shoulder+2.4;
  float u=smoothstep(allow,allow+1.25,distanceAlong);
  return u>grain(gl_FragCoord.xy)+.5;
}
