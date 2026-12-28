uniform sampler2D light;
uniform sampler2D silver;
uniform float orb;
uniform sampler2D grain;
uniform sampler2D walnut;
uniform sampler2D hide;
uniform sampler2D patina;
uniform float seconds;
uniform float wings;
uniform vec4 insect;
uniform vec3 pads[6];
uniform float normalFilter;
uniform float scratch;
uniform float lamp;
uniform float watch;
uniform float sun;
uniform float ambient;
uniform float vision;
uniform float accent;
uniform float bellSize;

varying vec3 vP;
varying vec3 vN;
varying vec3 localPos;
varying vec3 localN;
varying vec2 vUV;
varying vec4 vPaint;
varying vec4 vRay;
varying vec2 vType;

#include <movement_coat>
#include <movement_lacquer>
#include <movement_metal>
#include <movement_shadow>
#include <movement_dials>
#include <movement_warning>
#include <movement_evening>
#include <movement_turning>
#include <movement_air>
#include <movement_beam>
#include <movement_signals>
#ifdef ROOM
#include <movement_backdrop>
#endif

vec3 marks(vec3 n) {
 vec3 w=sqr(n.x)*vec3(1.,0.,0.)+vec3(0.,n.y*n.y,n.z*n.z);
 w*=w;
 w/=max(.001,w.x+w.y+w.z);
 vec3 a=texture2D(patina,localPos.zy*.106).rgb;
 vec3 b=texture2D(patina,localPos.xz*.106).rgb;
 vec3 c=texture2D(patina,localPos.xy*.106).rgb;
 return a*w.x+b*w.y+c*w.z;
}

float footShade(){
 vec2 d=vP.xz-insect.xy;
 float d2=dot(d,d);
 float shadow=1.;
 if(d2<36.){
    vec2 axis=vec2(insect.z,insect.w);
    vec2 q=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
    shadow-=.78*exp(-dot(q*q,vec2(.32,.218)));
    for(int i=0;i<6;i++){
      vec2 dp=vP.xz-pads[i].xz;
      float height=max(pads[i].y-.118,0.);
      float r=.031+height*.31;
      shadow*=1.-.84*exp(-dot(dp,dp)/r)/(1.+6.*height);
    }
 }
 return shadow;
}

void main(){
 vec3 P=vP;
 if(reversal>.5&&P.y<0.)discard;
 float store=reversal>.5?clamp(P.y/64.,0.,1.):1.;
 vec3 N=normalize(vN);
 vec3 geo=N;
 vec3 V=normalize(cameraPosition-P);
 float kind=floor(vType.x+.5);
 vec3 base=toLinear(vPaint.rgb);
 float rough=vType.y;
#ifdef ROOM
 gl_FragColor=vec4(max(vec3(0.),roomShade(P,V,N,kind,base,rough)+localAir(P,V)+searchAir(P,V)),store);
 #else
 float metal=0.;
 float coat=0.;
 float film=0.;
 vec3 emit=vec3(0.);
 vec3 dx=dFdx(P),dy=dFdy(P);
 vec3 local=normalize(localN);
 float curve=dot(dFdx(geo),dFdx(geo))+dot(dFdy(geo),dFdy(geo));
 vec3 speck=marks(local);
 float ao=vRay.x;
 vec2 clearance=vRay.zw;
 float low=0.;
 vec2 signals=vec2(0.);
 vec3 wash=vec3(0.);
#ifdef ACTOR
 ao=mix(ao,vRay.y,wings);
#endif
 ao=sat(ao*vPaint.a);
 if(kind==1.||kind==11.||kind==28.){
   metal=1.;
   float wear=dot(speck-vec3(.5,.5,.04),vec3(.26,.081,.43));
   rough+=wear*scratch;
   base*=1.-.31*wear*scratch;
   N=bumpSlope(N,(speck.gb-vec2(.5,.045))*.064*scratch,localPos.xy+localPos.z*vec2(.62,.3),dx,dy);
 }else if(kind==2.||kind==9.){
   coat=kind==2.?.96:.63;
   metal=kind==2.?.18:.41;
   base*=.94+.12*speck.r;
   rough+=(speck.r-.5)*.095*scratch+speck.b*.11*scratch;
 }else if(kind==3.){
   metal=.29;
   film=310.+45.*speck.r+16.*sin(37.*dot(localPos,vec3(.63,.096,.12)));
   coat=.6;
   base*=1.08+.19*speck.r;
 }else if(kind==4.){
   emit=base*(4.8*accent);
 }else if(kind==5.||kind==20.){
   vec2 u=vUV;
   vec3 g=texture2D(grain,u).rgb;
   vec3 a=texture2D(walnut,u*1.12).rgb;
   float band=texture2D(walnut,u*2.).b;
   base*=max(.21,.98+1.47*(a.r-.5)+.92*(band-.5));
   rough+=.27*(a.g-.5)+.19*(g.b-.5);
   N=bumpSlope(N,(g.rg-.5)*.65,u,dx,dy);
   coat=.38;
 }else if(kind==6.||kind==7.){
   vec2 u=vUV;
   vec3 h=texture2D(hide,u).rgb;
   base*=max(.3,.98+.52*(h.b-.5)+.28*(speck.r-.5)+.42*speck.b);
   N=bumpSlope(N,(h.rg-.5)*(kind==6.?1.1:.31),u,dx,dy);
   rough+=(h.b-.55)*.24;
 }else if(kind==8.){
   metal=.72;
   coat=1.;
 }else if(kind==10.){
   emit=base*3.*accent*(.7+.5*speck.r);
 }
 #ifndef ACTOR
 if(kind==26.){
   vec3 moon=texture2D(silver,vUV).rgb;
   N=bumpSlope(N,(moon.gb-.5)*.67,vUV,dx,dy);
   float exposure=orb*1.55-.73;
   vec3 litBy=normalize(vec3(.971-.81*orb,.41-.07*orb,exposure));
   float phase=smoothstep(-.085,.21,dot(N,litBy));
   float material=pow(.092+moon.r,1.57);
   emit+=mix(vec3(.43,.714,1.),vec3(1.,.835,.512),orb)*material*
         (.073+phase*(.52+1.77*orb)*(.33+.67*sat(dot(N,litBy))));
   base=vec3(.017,.036,.071)*material;
   coat=.124;
 }
 if(kind==27.){
   emit=base*(1.911+4.26*orb);
   coat=1.;
 }
 if(kind==23.){
   vec2 q=vUV*2.-1.;
   float celestial=printAt(q,vec2(0.),2048.,dFdx(q),dFdy(q));
   float radial=lineAt(length(q-vec2(.49,-.19)),.376,.005,.003);
   float orbit=lineAt(length(q+vec2(.21,.16)),.502,.005,.003);
   base=mix(base*vec3(1.16,1.23,1.22),vec3(.039,.016,.005),clamp(celestial+.7*radial+.67*orbit,0.,1.));
   rough=.77;
 }
 if(kind==21.||kind==22.){
   vec2 coords=vUV*2.-1.;
   float print=printAt(coords,kind==21.?vec2(0.):vec2(0.,2048.),kind==21.?2048.:1024.,
                        dFdx(coords),dFdy(coords));
   base=mix(base,kind==21.?vec3(.97,.666,.287):vec3(.814,.46,.147),print);
   metal=.34+.6*print;
   coat=.576;
 }
 #ifdef SENTINEL
 if(kind==24.||kind==25.) {
   vec4 heat=theatre[SENTINEL];
   emit=base*heat.w*mix(vec3(1.),vec3(1.,.15,.08),heat.z)*(kind==25.?8.:3.);
   base*=.136;
   coat=1.;
 }
 #endif
 if(kind==20.){
   vec3 lightMask=texture2D(occlusion,P.xz/vec2(96.,68.)+.5).rgb;
   low=1.;
   lightMask=max(vec3(0.),lightMask-lossAt(P.xz-birds[0].xy,yaw.x,0.)-lossAt(P.xz-birds[1].xy,yaw.y,1.));
   clearance=lightMask.gb;
   ao=lightMask.r;
   dial(dx,dy,speck,base,N,metal,rough,coat,emit);
   float edge=max(.005,(length(dx.xz)+length(dy.xz))*.42);
   wash=warning(P.xz,edge,signals);
   emit+=circleLight(P.xz,edge);
   coat*=mix(1.,.58,night);
   rough+=night*.115;
   base*=mix(vec3(1.),vec3(.61,.62,.69),night);
 }
 #endif
 #include <movement_decor>
 float floorAO=1.;
#ifndef ACTOR
 if(P.y<.18)floorAO=footShade();
 if(kind==20. && bellSize>.001){
   float dBell=length(P.xz-soundAt.xy)/bellSize;
   floorAO*=.13+.87*smoothstep(.52,.96,dBell);
   emit*=smoothstep(.69,.87,dBell);
 }
#endif
 float var=min(.035,curve*.026)*normalFilter;
 rough=clamp(rough,.105,.96);
 rough=pow(min(1.,sqr(sqr(rough))+var),.25);
 vec3 R=reflect(-V,N);
 Pigment m=Pigment(mix(vec3(.044),base,metal),base*(1.-metal),rough,coat,film);
 float grating=sash(P);
 #ifdef ACTOR
 float aNight=night*.36;
 #else
 float aNight=night*(.69+.31*low);
 #endif
 float beam=mix(1.,.66,low);
 float broad=mix(1.,.86-aNight*.59,night);
 vec3 bounce=indirect(m,N,V,R,ao,ambient*broad);
 float amber=mix(1.,.72-aNight*.533,night);
 float blue=mix(1.,(.82-aNight*.581)*(.31+.69*grating),night);
 vec2 mask=penumbra(P,geo);
 vec3 key=vec3(-17.,28.,10.)-P;
 float keyD=dot(key,key);
 vec3 lit=illuminate(m,N,V,R,normalize(key),min(.32,4.8/sqrt(keyD)),vec3(1.,.70,.43)*(4360./(128.+keyD))*lamp*amber*clearance.x*mask.x);
 vec3 sky=normalize(vec3(.49,.87,-.82));
 lit+=illuminate(m,N,V,R,sky,.115,vec3(.58,.78,1.)*(3.2*sun*blue*clearance.y*mask.y));
 vec3 rim=normalize(vec3(-.91,.4,-.84));
 lit+=illuminate(m,N,V,R,rim,.075,vec3(.41,.65,.91)*.85*sun*blue*mix(.32,1.,mask.y));
 lit+=lanterns(m,P,N,V,R)*night*beam;
 #ifdef ACTOR
 float height=smoothstep(.11,1.71,P.y);
 float halo=sqr(1.-sat(dot(geo,V)));
 float colored=.021+.094*stillness.x;
 vec3 tick=chargeHue()*playerLight;
 emit+=tick*(colored*height+.013)*(halo*1.22+.12);
 if(windSpot.z>=0.){
    vec3 point=vec3(insect.x,1.83,insect.y);
    lit+=closeLight(m,P,N,V,R,point,.851,vec3(1.,.682,.262)*7.13*sin(windSpot.z*PI));
 }
 #endif
 vec3 col=(lit*mix(.16,1.,ao)+bounce)*floorAO+emit+wash*watch;
 if(vision==6.)col=vec3(signals,0.);
 #include <movement_finish>
 if(vision==1.)col=vec3(mask.x);
 if(vision==2.)col=vec3(mask.y);
 if(vision==3.)col=vec3(ao);
 if(vision==4.)col=vec3(rough);
 if(vision==5.)col=vec3(floorAO);
 gl_FragColor=vec4(max(vec3(0.),col+localAir(P,V)+searchAir(P,V)),store);
#endif
}
