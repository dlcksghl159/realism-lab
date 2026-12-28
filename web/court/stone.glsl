varying vec3 world;
uniform sampler2D granite;
uniform sampler2D chisel;
uniform sampler2D patina;
uniform sampler2D seal;
uniform sampler2D silver;
uniform mat4 silverMatrix;
uniform vec2 silverSize;
uniform vec3 feet[4];
uniform vec3 toes[4];
uniform vec3 centres[2];
uniform float rain;
uniform float polish;
uniform float carving;
uniform float ripples;

float square(float x){return x*x;}
float lineDist(vec2 p,vec2 a, vec2 b){
 vec2 d=b-a;
 vec2 u=p-a;
 return length(u-d*sat(dot(u,d)/max(1.e-6,dot(d,d))));
}
float softLine(float distance,float width,float widthPx){
 return 1.-smoothstep(max(width-widthPx*.68,0.),width+widthPx*.81,abs(distance));
}
vec3 crest(vec2 p,float r,float aa){
 // Twelve double wedges point towards the centre of the training ring.
 float angle=atan(p.y,p.x);
 float wedge=abs(fract(angle*12./PI+.5)-.5)*r*PI/12.;
 float notch=abs(wedge*.834+abs(r-4.80)*.391-.091);
 float tick=abs(fract(angle*72./PI+.5)-.5)*r*PI/72.;
 float bar=softLine(tick,.009,aa)*softLine(r-4.922,.044,aa);
 float a=max(softLine(r-4.694,.0088,aa),softLine(r-5.036,.0114,aa));
 a=max(a,max(softLine(r-4.858,.023,aa),softLine(r-4.987,.006,aa)));
 a=max(a,bar*.9);
 a=max(a,softLine(notch,.012,aa)*softLine(r-4.785,.079,aa));
 a=max(a,softLine(wedge,.018,aa)*softLine(r-4.762,.119,aa));
 a=max(a,softLine(r-1.402,.009,aa));
 vec3 b=texture2D(seal,p/2.68+.5).rgb;
 b=mix(vec3(.5,.5,0.),b,1.-smoothstep(1.319,1.337,max(abs(p.x),abs(p.y))));
 return vec3((b.xy-.5)*.72,max(b.z,a));
}
vec2 drip(vec2 p){
 vec2 q=p*1.22,tile=floor(q),rel=fract(q);
 float h=fract(52.98*fract(dot(tile,vec2(.0771,.005837))));
 float age=fract(time*.384+13.74*h);
 vec2 pos=fract(h*vec2(87.473,376.71))*.54+.23;
 float d=distance(pos,rel);
 float u=age-.26-d*2.9;
 float amplitude=exp(-u*u*570.)*.012*(1.-age)*step(.84,h);
 return amplitude*sin(u*116.)*(rel-pos)/max(.009,d);
}
void main(){
 vec2 p=world.xz;
 float r=length(p);
 if(r>9.30)discard;
 vec3 toEye=cameraPosition-world;
 vec3 V=normalize(toEye);
 float dist=length(toEye);
 float aa=max(.0005,length(fwidth(p)));
 vec2 st=p/2.97+vec2(.174,.139);
 vec4 base=texture2D(granite,st);
 vec3 chip=texture2D(chisel,st).rgb;
 vec3 detail=texture2D(patina,p*.122+.115).rgb-.5;
 vec3 dust=texture2D(patina,p*.384+.412).rgb-.5;
 vec3 inlay=crest(p,r,aa)*carving;
 // Calibrated heights in the source are unavailable. Use relative basins.
 float sink=(.64-base.w)*.64+detail.y*.63+dust.y*.194+detail.z*.16;
 float delta=sink-(.478-rain*.491);
 float water=smoothstep(-.017,.031,delta)*rain;
 float damp=sat(smoothstep(-.372,.042,delta)*.75+.25)*rain;
 vec2 slope=(chip.rg-.5)*1.059;
 slope+=dust.zx*.027;
 float fracture=1.-smoothstep(.11,.465,base.g);
 float wear=sat(.892+.52*dust.r+.71*detail.r-.72*fracture);
 float brass=smoothstep(.08,.792,inlay.z)*mix(.22,1.,wear);
 vec3 n=normalize(vec3(slope.x,1.,slope.y)+vec3(inlay.x,0.,inlay.y));
 float rough=clamp(.592+.66*(chip.b-.5)+detail.x*.13,.25,.88);
 vec3 dry=linearizesRGB(base.rgb)*vec3(.64,.709,.808)*(.91+detail.r*.38);
 vec3 stone=dry*mix(1.,.412,damp);
 vec3 gilt=mix(vec3(.052,.094,.064),vec3(.646,.31,.075),wear);
 float metal=brass*.84;
 vec3 c=mix(stone,gilt,brass);
 rough=mix(rough,.31+dust.x*.095,brass);
 rough=mix(rough,rough*.66,damp);
 rough=mix(rough,.086+.042*dust.y,water);
 vec2 disturbance=dust.xz*.023+detail.xy*.011;
 if(ripples>.5)disturbance+=drip(p);
 vec3 film=normalize(vec3(disturbance.x,1.,disturbance.y));
 n=normalize(mix(n,film,water*.96));
 float nl=sat(dot(n,sun)),nv=sat(dot(n,V));
 vec3 f0=mix(mix(vec3(.037),c,metal),vec3(.022),water);
 vec3 albedo=(1.-metal)*c;
 float ao=1.;
 float contact=1.;
 for(int i=0;i<4;i++){
    float s=lineDist(p,feet[i].xz,toes[i].xz);
    float h=max(0.,feet[i].y-.104);
    float pen=exp(-square(s/(.133+h*.22))-h*8.);
    contact*=1.-.695*pen;
    contact*=1.-.715*exp(-square(s/.072)-h*35.);
 }
 for(int i=0;i<2;i++){
    float s=distance(centres[i].xz,p);
    ao*=1.-.40*exp(-square(s/.58));
 }
 float sh=shadow(world,vec3(0,1,0));
 float cavity=mix(1.,.38,fracture*(1.-water));
 vec3 daylight=groundLight(n)*ao*cavity;
 vec3 R=reflect(-V,n);
 vec3 glossy=lobe(n,V,sun,R,f0,rough,.024);
 vec3 diffuse=albedo*(daylight+sunlight*sh*nl/PI);
 vec3 radiance=diffuse+sh*sunlight*glossy;
 float f=pow5(1.-nv);
 vec3 fr=f0+max(vec3(0.),1.-rough*.75-f0)*f;
 vec3 indirect=probe(R,rough);
 if(polish>0.){
   // Project a perturbed point into the *reflected* lens. Contact stays
   // attached when the camera switches side or changes aspect.
   vec4 clip=silverMatrix*vec4(world,1.);
   vec2 uv=clip.xy/(2.*clip.w)+.5;
   vec3 R0=vec3(-V.x,V.y,-V.z);
   vec4 shifted=silverMatrix*vec4(world+(R-R0)*1.1,1.);
   vec2 warp=shifted.xy/(2.*shifted.w)+.5;
   uv=mix(uv,warp,sat((1.-rough*.96)*.781));
   float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   float lod=clamp(log2(max(1.,.00093*silverSize.y+rough*rough*silverSize.y*.225/max(1.,.46*dist))),0.,7.5);
   vec3 mirror=textureLod(silver,uv,lod).rgb/sceneScale;
   float weight=smoothstep(.001,.031,border)*(1.-smoothstep(.476,.84,rough))*polish;
   indirect=mix(indirect,mirror,weight);
 }
 radiance+=indirect*fr*(1.-.46*rough)*cavity;
 radiance*=contact;
 radiance=air(radiance,world);
 gl_FragColor=vec4(finishColor(radiance),1.);
 #include <colorspace_fragment>
}
