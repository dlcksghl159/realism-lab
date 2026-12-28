uniform sampler2D light;
uniform sampler2D patina;
uniform sampler2D hide;
uniform sampler2D chart;
uniform sampler2D shadeMap;
uniform mat4 shadowClip;
uniform vec3 keyLight;
uniform vec3 towards;
uniform vec3 target;
uniform float radius;
uniform float bloom;
uniform float texel;
uniform float detail;
varying vec3 base;
varying vec4 finish;
varying vec3 N;
varying vec3 P;
varying vec3 raw;
#include <studio_metal>

float noise(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1031,.11369,.13787));
 p+=dot(p,p.yzx+19.19);
 return fract((p.x+p.y)*p.z);
}
float shadow(vec3 x,vec3 n){
 vec4 wp=shadowClip*vec4(x+n*(texel*1.2),1.);
 vec3 st=wp.xyz*.5+.5;
 if(any(lessThan(st,vec3(0.)))||any(greaterThan(st,vec3(1.))))return 1.;
 float spin=noise(floor(gl_FragCoord.xy)) * 6.2832;
 mat2 k=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
 float behind=0.,blocks=0.;
 float guard=texel*(.24+.83*(1.-sat(dot(keyLight,n))));
 for(int i=0;i<7;i++){
   float a=float(i)*2.39996;
   vec2 d=k*vec2(cos(a),sin(a))*(.0024*sqrt(float(i)));
   float z=st.z-textureLod(shadeMap,st.xy+d,0.).x-guard;
   behind+=max(0.,z);
   blocks+=step(.00001,z);
 }
 float softness=clamp(texel+behind/max(1.,blocks)*.26,texel,.010);
 float result=0.;
 for(int i=0;i<13;i++){
  float a=float(i)*2.39996;
  vec2 d=k*vec2(cos(a),sin(a))*sqrt((float(i)+.5)/13.)*softness;
  float z=textureLod(shadeMap,st.xy+d,0.).x;
  result+=smoothstep(-guard,guard, z-st.z+guard+length(d)*(.2+.68*(1.-sat(dot(n,keyLight)))));
 }
 return result/13.;
}

vec3 mapLight(vec3 x) {
 x=max(vec3(0.),x);
 x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 return clamp(mix(vec3(dot(x,vec3(.2126,.7152,.0722))),x,1.12),0.,1.);
}

void main(){
 vec3 n=normalize(N),p=P;
 vec3 V=normalize(towards);
 vec3 dx=dFdx(p),dy=dFdy(p);
 float rough=finish.x;
 float metal=finish.y;
 float coat=finish.z;
 vec3 color=base;
 vec3 emit=vec3(0.);
 float occ=1.;
 float field=step(3.5,finish.w);
 float d=length(P.xz);
 float tg=length(P.xz-target.xz);
 vec2 plane=raw.xz;
 vec2 sampleUv=raw.xz*1.7+raw.y*vec2(.92,1.35);
 vec3 speck=texture2D(patina,sampleUv).rgb;
 vec2 materialUv=plane*1.05;
 if(finish.w>3.5){
   // Engraved leather, under the moving assembly.
   vec2 marks=texture2D(chart,vec2(.5)+vec2(P.x,P.z+.39)/3.4).rg;
   vec3 leather=texture2D(hide,plane*.71).rgb;
   n=bumpSlope(n,(leather.rg-.5)*.72*detail,materialUv,dx,dy);
   float angle=atan(p.x,-p.z);
   float inside=(1.-smoothstep(1.19,1.2,abs(angle)))*smoothstep(.156,.16,d)*(1.-smoothstep(1.12,1.124,d));
   color*=1.+(leather.b-.52)*1.16+(speck.r-.52)*.77;
   color*=.58+.09*cos(15.*d)+inside*.41;
   color=mix(color,vec3(.22,.195,.133),marks.r*(1.-marks.g)*.72);
   color=mix(color,vec3(.64,.50,.23),marks.g);
   metal=mix(.11,.81,marks.g);
   rough=mix(.71,.39,marks.g);
   occ*=1.-.92*exp(-max(0.,d-.144)*30.);
   occ*=1.-.67*exp(-max(0.,tg-radius)*24.)*sat(1.-target.y*4.);
   emit+=vec3(.004,.017,.015)*inside;
   emit+=vec3(.021,.043,.034)*marks.r;
 }else if(finish.w>.5 && finish.w<1.5){
   vec3 grain=texture2D(hide,sampleUv*6.25).rgb;
   n=bumpSlope(n,(grain.rg-.5)*.85*detail,sampleUv,dx,dy);
   color*=.67+grain.b*.68;
   rough+=(grain.b-.5)*.35;
 }else{
   rough+=(speck.r-.5)*.144*detail;
   vec2 brush=texture2D(patina,raw.xz*vec2(7.,.44)+raw.y*2.8).rg;
   rough+=(brush.x-.5)*.27*detail;
   n=bumpSlope(n,(brush-.5)*.07*detail,sampleUv,dx,dy);
   color*=.96+.08*speck.b;
   if(finish.w>2.5)emit+=vec3(1.,.112,.011)*(.39+.28*bloom);
   else if(finish.w>1.5)emit+=color*(.77+bloom*.41);
 }
 float variance=dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n));
 rough=pow(clamp(sqr(sqr(rough))+.014*variance,.00045,.89),.25);
 vec3 R=reflect(-V,n);
 Pigment object=Pigment(mix(vec3(.042),color,metal),color*(1.-metal),rough,coat,0.);
 vec3 shade=indirect(object,n,V,R,occ,.84);
 float key=shadow(P,n);
 vec3 fill=normalize(vec3(.81,.4,.54));
 vec3 rim=normalize(vec3(.14,.36,-.87));
 vec3 direct=illuminate(object,n,V,R,keyLight,.21,vec3(5.13,4.49,3.91))*(.055+.945*key);
 direct+=illuminate(object,n,V,R,fill,.30,vec3(1.,1.38,1.73));
 direct+=illuminate(object,n,V,R,rim,.14,vec3(3.1,2.15,1.13));
 vec3 col=(shade+occ*direct)*mix(vec3(1.),vec3(.24,.41,.48),field)+emit;
 col+=vec3(.092,.027,.006)*exp(-max(0.,tg-radius)*18.)*(.36+bloom)*sat(1.-target.y);
 col*=1.-.62*smoothstep(.6,1.92,length(vec2(P.x,P.z+.42)));
 gl_FragColor=vec4(mapLight(col*.79),1.);
 #include <colorspace_fragment>
}
