uniform sampler2D sunDepth;
uniform mat4 sunClip;
uniform vec4 castInfo;
uniform float enabled;
float figureShadow(vec3 p,vec3 n){
  if(enabled<.5)return 1.;
  float nl=dot(n,sun);
  vec3 a=p+n*(.74+.72*(1.-sat(nl)))*castInfo.y;
  vec3 st=(sunClip*vec4(a,1.)).xyz*.5+.5;
  if(any(lessThan(st,vec3(.001)))||any(greaterThan(st,vec3(.999))))return 1.;
  float z=st.z-(.42+.22*(1.-sat(nl)))*castInfo.y/castInfo.z;
  float phase=grain(floor(gl_FragCoord.xy))*6.28;
  mat2 rot=mat2(-.737368878,.675490294,-.675490294,-.737368878);
  vec2 d=vec2(cos(phase),sin(phase));
  float occ=0.,avg=0.;
  for(int i=0;i<5;i++){
    float v=textureLod(sunDepth,st.xy+d*castInfo.x*(1.44+float(i)*.91),0.).r;
    float dark=step(v,z);
    occ+=dark;
    avg+=(z-v)*dark;
    d=rot*d;
  }
  float pen=avg*castInfo.z/max(1.,occ);
  float radius=clamp(1.35+castInfo.w*pen/castInfo.y,1.,16.);
  float result=0.;
  for(int i=0;i<12;i++){
    float v=textureLod(sunDepth,st.xy+d*(castInfo.x*radius*sqrt((float(i)+.44)/12.)),0.).r;
    result+=step(z,v);
    d=rot*d;
  }
  return result*(1./12.);
}
uniform highp sampler2DShadow courtDepth;
uniform mat4 courtClip;
uniform vec4 courtInfo;
float fixedShadow(vec3 p,vec3 n){
  if(courtInfo.w<=0.)return 1.;
  float k=1.-sat(dot(n,sun));
  vec3 a=p+n*mix(.63,1.61,k)*courtInfo.z;
  vec3 q=(courtClip*vec4(a,1.)).xyz*.5+.5;
  if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return 1.;
  q.z-=courtInfo.w*(.52+.34*k);
  vec2 u=courtInfo.xy;
  vec2 d=vec2(.69,.28);
  float sum=texture(courtDepth,q)*.2;
  sum+=texture(courtDepth,q+vec3(d*u,0.))*.2;
  sum+=texture(courtDepth,q-vec3(d*u,0.))*.2;
  d=vec2(-d.y,d.x);
  sum+=texture(courtDepth,q+vec3(d*u,0.))*.2;
  sum+=texture(courtDepth,q-vec3(d*u,0.))*.2;
  return sum;
}
float shadow(vec3 p,vec3 n){
  return fixedShadow(p,n)*figureShadow(p,n);
}
