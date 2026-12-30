varying vec2 st;
uniform sampler2D plate;
uniform highp sampler2D depths;
uniform vec4 lens;
uniform float lite;
vec3 eyeAt(vec2 uv){
 float d=textureLod(depths,uv,0.).x;
 float z=lens.z*lens.w/(lens.w*(1.-d)+lens.z*d);
 return vec3((uv*2.-1.)*lens.xy,-1.)*z;
}
float contact(vec3 P,vec3 N,float jitter) {
 float sum=0.;
 vec2 compass=vec2(cos(jitter*6.28),sin(jitter*6.28));
 float radius=min(.16,-.058*P.z);
 vec2 reach=radius/(max(-P.z,.2)*2.*lens.xy);
 for(int i=0;i<14;i++) {
  float t=(float(i)+.65)/14.;
  vec2 pos=st+reach*compass*t;
  vec3 r=eyeAt(pos)-P;
  float l=max(length(r),1e-4);
  sum+=max(0.,dot(r,N)/l-.08-.0012/l)*(1.-smoothstep(.008,max(.02,radius*1.74),l));
  compass=mat2(-.73737,-.67549,.67549,-.73737)*compass;
 }
 return clamp(1.-1.65*sum/14.,.28,1.);
}
vec3 film(vec3 c){
 c=max(vec3(0.),c-.004);
 return clamp((c*(2.34*c+.115))/(c*(2.14*c+.74)+.139),0.,1.);
}
void main(){
 vec3 scene=texture2D(plate,st).rgb;
 vec3 P=eyeAt(st);
 vec3 N=normalize(cross(dFdx(P),dFdy(P)));
 float jitter=fract(51.988*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(lite<.5 && -P.z<22.)scene*=contact(P,N,jitter);
 vec2 v=st-.5;
 scene*=1.-.68*dot(v,v);
 vec3 outColor=film(scene*vec3(.98,.935,.916));
 if(-P.z>35.)outColor=mix(vec3(.98,.909,.679),vec3(.365,.75,.947),smoothstep(.365,1.072,st.y));
 outColor=mix(vec3(dot(outColor,vec3(.25,.59,.16))),outColor,1.09);
 outColor=mix(vec3(.004,.009,.009),outColor,.997);
 gl_FragColor=vec4(outColor,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=vec3((jitter-.5)*.008);
}
