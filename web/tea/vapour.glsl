// Integrate only the visible segment of the plume in front of this depth sample.
uniform highp sampler3D vapour;
uniform sampler2D studio;
uniform float surfaceHeight,clock,mist,gain;
uniform vec3 origin;
uniform mat4 worldRay;
varying vec3 raycast;

float field(vec3 p){
  float h=p.y-surfaceHeight;
  vec3 q=(p-vec3(3.,31.,-2.)*clock)*.00143;
  vec2 vel=(textureLod(vapour,q,0.).rg-.5)*2.;
  vec2 curl=(textureLod(vapour,q*.48+vec3(.11,0.,.027),0.).ba-.5)*2.;
  vec2 a=p.xz+vel*(5.5+h*.064)+curl*(9.3+.104*h);
  a.x+=sin(h*.072-.86*clock)*(.035*h+2.1)-h*.096;
  a.y+=cos(h*.103-clock)*2.14;
  vec2 p1=a-vec2(-18.,4.),p2=a-vec2(12.,-7.),p3=a-vec2(17.,6.);
  float d=min(dot(p1,p1),min(dot(p2,p2),dot(p3,p3)*1.6));
  float r=5.1+.064*h;
  float fade=smoothstep(.0,8.,h)*(1.-smoothstep(28.,128.,h));
  float density=textureLod(vapour,q*.32,0.).r*.62+.38;
  return exp(-d/(r*r))*density*fade;
}

vec3 scatter(vec3 color,float depth,float jitter){
  vec3 dir=normalize(raycast);
  if(depth>.999992){
    vec2 uv=vec2(.5+(atan(dir.z,dir.x)-2.18)/6.2831853,.5+asin(dir.y)/3.141593);
    vec3 sky=exp2(textureLod(studio,uv,4.2).rgb*17.-11.);
    color=sky*.159*gain;
  }
  if(mist<=0.)return color;
  vec3 inv=sign(dir)/max(abs(dir),vec3(.000001));
  vec3 u=(vec3(-48.,surfaceHeight,-49.)-origin)*inv;
  vec3 v=(vec3(55.,surfaceHeight+128.,48.)-origin)*inv;
  vec3 lo=min(u,v), hi=max(u,v);
  float start=max(0.,max(max(lo.x,lo.y),lo.z));
  float far=nearPlane*farPlane/(farPlane+depth*(nearPlane-farPlane));
  float end=min(far*length(raycast),min(min(hi.x,hi.y),hi.z));
  if(end<=start)return color;
  float stepSize=(end-start)/float(MARCH);
  float cloud=0.;
  for(int i=0;i<MARCH;i++){
    vec3 p=origin+dir*(start+(float(i)+jitter)*stepSize);
    cloud+=field(p);
  }
  float scatter=1.-exp(-mist*cloud*stepSize*.0029);
  return mix(color,vec3(.94,.821,.684)*gain,scatter);
}
