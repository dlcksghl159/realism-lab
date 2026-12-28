#ifndef ACTOR
uniform sampler2D dials;
uniform vec3 home;
uniform vec4 moons[3];
uniform vec4 birds[2];
uniform vec4 theatre[2];
uniform float brass;
uniform float skyGlow;
uniform vec4 obstacles[COVERS];
uniform float guidance;

float lineAt(float x,float p,float halfWidth,float aa) {
 return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(x-p));
}
float diskAt(float x,float limit,float aa) {
 return 1.-smoothstep(limit-aa,limit+aa,x);
}

vec3 metalHue(float value){
 return mix(vec3(.34,.106,.032),vec3(.92,.64,.29),sat(value));
}

float printAt(vec2 q,vec2 origin,float side,vec2 dx,vec2 dy){
 vec2 wh=vec2(2048.,3072.);
 vec2 uv=(origin+side*(q*.5+.5))/wh;
 vec2 a=dx*.5*side/wh,b=dy*.5*side/wh;
 return textureGrad(dials,uv,a,b).r;
}

// A face is recessed into the walking surface. Rims, grooves, enamel and turned
// lines change the light response without adding an obstacle under the pads.
void face(vec2 delta,float scale,float number,float power,float brassEdge,
      vec3 dx,vec3 dy,vec3 wear,float pixel,inout vec3 color,inout vec3 N,
      inout float metal,inout float rough,inout float coat,inout vec3 emit) {
 vec2 q=delta/scale;
 float r=length(q);
 float aa=max(.0003,pixel/scale);
 bool sky=number<0.;
 bool trap=number>3.;
 vec2 radial=q/max(.002,r);
 vec2 dx2=dx.xz/scale,dy2=dy.xz/scale;
 float mask=printAt(q,sky?vec2(0.):vec2(trap?1024.:0.,2048.),sky?2048.:1024.,dx2,dy2);
 float u=atan(q.x,-q.y);
 float turned=sin(1320.*r)*exp(-560.*aa);
 vec2 groove=vec2(dot(q,q),u*.17);
 vec3 scuff=textureGrad(patina,groove,vec2(2.*dot(q,dx2),dot(radial.yx*vec2(-1.,1.),dx2)*.17/max(.03,r)),
     vec2(2.*dot(q,dy2),dot(radial.yx*vec2(-1.,1.),dy2)*.17/max(.03,r))).rgb;
 float casing=lineAt(r,.968,.024,aa)+lineAt(r,.889,.015,aa)+lineAt(r,.712,.008,aa);
 float brassBody=trap?1.:sky?lineAt(r,.525,.096,aa)*.48:lineAt(r,.888,.078,aa)*.79;
 float depth=trap?.49:sky?.7:.84;
 float bands=clamp(casing+brassBody,0.,1.);
 float rim=lineAt(r,.994,.009,aa)+lineAt(r,.943,.004,aa);
 float gleam=sat(.75+.29*(wear.r-.5)+.32*(scuff.g-.5));
 float polish=sat(bands+casing*.45);
 float pearl=0.;
 float line=mask;
 vec3 ground=vec3(.006,.023,.043);
 vec3 gold=metalHue(gleam);
 if(sky){
   ground=mix(vec3(.006,.016,.026),vec3(.013,.05,.073),.74+.25*cos(PI*r*11.));
   float arabesque=lineAt(r,.496,.066,aa);
   ground*=1.-arabesque*.62;
   bands*=1.-arabesque*.8;
   line*=1.-arabesque*.36;
   pearl=lineAt(r,.80,.069,aa)*.6;
   emit+=vec3(.36,1.,.91)*power*(.4*lineAt(r,.657,.006,aa)+mask)*2.7;
 } else if(trap){
   ground=vec3(.142,.048,.018);
   bands=clamp(.39+.53*casing-.19*lineAt(r,.662,.069,aa)+.06*cos(8.*u),.05,.8);
   line*=.76;
   rim+=lineAt(r,.918,.006,aa)+lineAt(r,.854,.006,aa);
 } else {
   ground=mix(vec3(.014,.042,.063),vec3(.002,.013,.018),diskAt(r,.54,aa));
   float inner=diskAt(r,.35,aa);
   if(number<.5)inner*=1.-diskAt(length(q+vec2(.161,.072)),.339,aa);
   else if(number<1.5)inner*=smoothstep(-aa,aa,q.x);
   pearl=inner;
   line=max(line,inner);
   float beacon=lineAt(r,.536,.011,aa)+lineAt(r,.962,.009,aa)*.59;
   vec3 hue=mix(vec3(.34,.925,1.),vec3(1.,.64,.22),sat(power));
   float lit=(.8+.2*sin(seconds*2.6+number*2.))*guidance;
   emit+=hue*(inner*(1.7+.9*lit)+beacon*(.42+lit)+.2*lineAt(r,.67,.09,aa)*mask)*(1.-sat(power)*.72);
   emit+=hue*inner*max(0.,power-1.)*3.2;
   // Brass has priority wherever the rim of a key overlaps an audible round.
   bands=max(bands,brassEdge*.39);
   rim+=lineAt(r,.81,.009,aa);
 }
 float specLine=sat(line+.72*casing);
 vec3 core=mix(ground,gold*.81,sat(bands*(trap?.74:1.)));
 core*=max(.2,1.+.29*(wear.r-.5)+.108*turned+.27*(scuff.r-.5));
 vec3 inlay=mix(metalHue(.91),vec3(.83,.86,.72),pearl);
 vec3 paint=mix(core,inlay,line*.91);
 paint*=1.-.8*sat(rim);
 float edge=diskAt(r,.999,aa);
 color=mix(color,paint,edge);
 rough=mix(rough,clamp(depth*.53+.041+.14*(scuff.r-.5)+.079*(wear.r-.5)+.1*wear.b-.087*specLine,.165,.68),edge);
 metal=mix(metal,sat((trap?.88:.3)+bands*.61+line*.72-.52*pearl),edge);
 coat=mix(coat,trap?.19:.66,edge);
 float bump=0.;
 float hinges[4]=float[](.986,.946,.884,.709);
 for(int k=0;k<4;k++){
   float h=r-hinges[k];
   bump+=clamp(h/.008,-1.,1.)*lineAt(h,0.,.008,aa);
 }
 vec2 slope=(bump*.5+turned*.021+(scuff.g-.5)*.045)*radial;
 N=normalize(mix(N,vec3(slope.x,1.,slope.y),edge));
}

void dial(vec3 dx,vec3 dy,vec3 wear,inout vec3 base, inout vec3 N,
            inout float metal,inout float rough, inout float coat, inout vec3 emit) {
 float pixel=max(.001,.55*(length(dx.xz)+length(dy.xz)));
 vec2 p=vP.xz;
 vec2 c=p-home.xy;
 if(length(c)<home.z+pixel){
   face(c,home.z,-1.,skyGlow,0.,dx,dy,wear,pixel,base,N,metal,rough,coat,emit);
   return;
 }
 float brassEdge=0.;
 for(int i=0;i<2;i++){
   c=p-birds[i].xy;
   float d=length(c);
   if(d<brass+pixel){
     face(c,brass,4.,0.,0.,dx,dy,wear,pixel,base,N,metal,rough,coat,emit);
     brassEdge=diskAt(d,brass,pixel);
   }
 }
 for(int i=0;i<3;i++){
   c=p-moons[i].xy;
   float r=moons[i].z;
   if(length(c)<r+pixel){
     face(c,r,float(i),moons[i].w,brassEdge,dx,dy,wear,pixel,base,N,metal,rough,coat,emit);
   }
 }
 for(int i=0;i<2;i++){
   float d=length(p-birds[i].xy);
   float rim=lineAt(d,brass-.064,.049,pixel);
   base=mix(base,vec3(.86,.54,.21),rim);
   emit+=vec3(.46,.26,.12)*rim*.34;
 }
}
#endif
