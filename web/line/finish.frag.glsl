uniform vec3 sun;
uniform vec3 direct;
uniform vec3 dome;
uniform vec3 bounce;
uniform sampler2D fibre;
uniform mat4 lightMatrix;
uniform highp sampler2DShadow shade;
uniform vec3 pixel;
uniform float inverseGain;
uniform float seconds;
uniform vec4 streamShift;
uniform vec2 crestShift;
#ifdef BROOK
  uniform mat4 riverMatrix;
  uniform sampler2D riverMap;
  uniform vec4 riverRect;
  uniform vec4 riverWindow;
  uniform float mirror;
#endif
uniform float wear;
#ifdef CROWN
uniform float leafMode;
uniform float trimMask;
uniform float sampleMask;
uniform sampler2D sprig;
varying vec3 branch;
#endif
uniform float occlusion;
uniform float shadow;
uniform vec3 accent;
varying vec3 point;
varying vec3 rest;
varying vec3 normalWorld;
varying vec3 finish;
varying vec4 recipe;
varying float indexOfPaint;

float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float fresnel(float a){return sq(sq(1.-a))*(1.-a);}
const float PI=3.14159265;
const vec3 LUMA=vec3(.2126,.7152,.0722);
vec3 reflectance(float cosH,vec3 f){
  return mix(f,vec3(1.),fresnel(cosH));
}

#ifdef GROUND
uniform sampler2D contact;
uniform vec4 stock[9];
uniform int contactCount;
uniform float contactStrength;
float carriedShadow(vec3 p,vec3 n){
  if(p.y>1.||p.y< -8.||n.y<.001)return 1.;
  float attenuation=1.;
  for(int i=0;i<9;i++){
    if(i>=contactCount)break;
    vec4 a=stock[i];
    vec2 r=p.xz-a.xy;
    vec2 offset=vec2(dot(r,a.zw),dot(r,vec2(-a.w,a.z)));
    vec2 tc=offset/vec2(128.,80.)+.5;
    if(all(lessThan(abs(tc-.5),vec2(.5)))){
      vec4 layers=textureLod(contact,tc,0.);
      vec2 v=i==0?layers.rg:layers.ba;
      attenuation*=mix(v.x,v.y,sat(-p.y/4.5));
    }
  }
  return mix(1.,attenuation,contactStrength*sat(n.y*1.54)*smoothstep(-8.,-4.,p.y));
}
#endif

// A short, rotated PCF kernel. The bias is specified in shadow texels.
float eclipse(vec3 p, vec3 n, float nl){
  if(shadow<.001||nl<.00001)return 1.;
  float grazing=1.-nl;
  vec3 sampleP=p+n*pixel.y*(.55+.89*grazing);
  vec3 q=(lightMatrix*vec4(sampleP,1.)).xyz*.5+.5;
  if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return 1.;
  q.z-=pixel.z*(.25+.55*grazing);
  vec2 u=vec2(.9048,.426);
  mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
  float w=textureLod(shade,q,0.);
  #ifdef FINE
    const int count=11;
  #else
    const int count=4;
  #endif
  float r;
  #pragma unroll_loop_start
  for ( int i = 0; i < 11; i ++ ) {
    if (UNROLLED_LOOP_INDEX < count){
      r=sqrt((float(UNROLLED_LOOP_INDEX)+.43)/float(count));
      w+=textureLod(shade,vec3(q.xy+u*(pixel.x*1.77*r),q.z),0.);
      u=spin*u;
    }
  }
  #pragma unroll_loop_end
  return mix(1.,w/float(count+1),shadow);
}

vec3 ggx(vec3 n,vec3 v,float nv,vec3 l,float nl,vec3 f,float rough){
  vec3 h=normalize(v+l);
  float nh=sat(dot(n,h)),hv=sat(dot(h,v));
  float a=max(.0064,sq(rough));
  float a2=sq(a);
  float den=sq(nh)*(a2-1.)+1.;
  float D=a2/(PI*den*den);
  float V=.5/max(.0001,nl*sqrt(sq(nv)*(1.-a2)+a2)+nv*sqrt(sq(nl)*(1.-a2)+a2));
  return reflectance(hv,f)*min(82.,D*V);
}

// The toy sits by two large windows, a dark roof and a honey-coloured bench.
// Widen each reflection as roughness increases. No remote environment maps.
float pane(vec3 r,vec3 axis,vec2 ext,float b){
  vec3 x=normalize(cross(axis,vec3(0,1,0)));
  vec3 y=cross(x,axis);
  vec2 p=abs(vec2(dot(x,r),dot(y,r)));
  vec2 q=1.-smoothstep(max(vec2(.0),ext-b),ext+b,p);
  return q.x*q.y*sat(dot(r,axis)*4.)*(1./(1.+b*2.3));
}
vec3 workshop(vec3 r,float rough){
  float b=.012+rough*rough*1.32;
  float h=smoothstep(-.09-b,.26+b,r.y);
  float lamp=smoothstep(.37-b,.76+b,r.y);
  vec3 reflected=mix(vec3(.095,.054,.032),vec3(.062,.079,.106),h);
  reflected+=dome*(.13+lamp*.77);
  reflected+=vec3(3.54,3.5,3.06)*pane(r,normalize(vec3(-.64,.49,.69)),vec2(.551,.383),b);
  reflected+=vec3(1.71,2.05,2.55)*pane(r,normalize(vec3(.67,.29,.9)),vec2(.31,.48),b);
  reflected+=vec3(4.1,3.35,2.31)*pane(r,normalize(vec3(.33,.88,-.86)),vec2(.741,.19),b);
  reflected+=vec3(.61,.42,.21)*pane(r,normalize(vec3(-.85,-.13,-.2)),vec2(.52,.071),b);
  return reflected;
}

// Approximate the integrated response of a rough microfacet lobe. Rough
// surfaces redirect less of the reflection into a grazing rim.
vec3 ambientSpecular(vec3 f,float nv,float r){
  float a=r*r;
  vec3 grazing=mix(vec3(1.),f,.91*r);
  return mix(f,grazing,fresnel(nv))*(1.-.42*a);
}

vec4 detail(vec3 p,float k){
  vec2 planar=p.xz+p.y*vec2(.329,.937);
  vec2 oblique=p.xy+p.z*vec2(-.78,.41);
  vec2 tc=planar*.036+oblique*.073;
  if(k>1.5&&k<4.5){
    vec3 a=k<2.5?p.xyz:(k<3.5?p.yzx:p.zxy);
    float across=a.y*.697+a.z*.943;
    vec2 rings=texture2D(fibre,vec2(a.x*.0017,across*.0047)).rg-.5;
    float w=across+1.34*rings.x+.34*rings.y+.217*sin(.0321*a.x+.62*across);
    tc=vec2(a.x*.0061+across*.00031,w*.0602);
  }
  if(k>5.5&&k<6.5)tc=p.zy*.133;
  if(k>6.5&&k<7.5)tc=planar*.062;
  if(k>12.5)tc=planar*.013;
  vec4 layer=texture2D(fibre,tc);
  #ifdef FINE
    vec4 hi=texture2D(fibre,vec2(-.61*planar.x+oblique.y,.83*planar.y+oblique.x)*.245);
    layer=layer*vec4(.84,.81,.56,.71)+hi*vec4(.16,.19,.44,.29);
  #endif
  if(k>1.5&&k<4.5){
    float phase=tc.y*92.1+2.21*layer.y+layer.r;
    float late=pow(.5+.5*cos(phase),4.);
    layer.r-=(late-.27)*(1.-smoothstep(.8,3.1,fwidth(phase)))*.222;
  }
  return layer-.5;
}

void main(){
  vec3 v=normalize(cameraPosition-point);
  vec3 norm=normalize(normalWorld);
  vec3 n=gl_FrontFacing?norm:-norm;
  float k=floor(indexOfPaint+.5);
  float visible=1.;
  #ifdef CROWN
    bool cut=false;
    vec3 shape=texture2D(sprig,branch.xy).rgb;
    float value=mix(shape.r,shape.g,trimMask);
    float span=max(.051,fwidth(value));
    float area=abs(determinant(mat2(dFdx(branch.xy),dFdy(branch.xy))));
    if(branch.z>.5){
      float ramp=clamp(.5+(value-.502)/span,0.,1.);
      visible=sampleMask>1.5?ramp:value;
      if(sampleMask>2.5)visible=mix(ramp,value,smoothstep(.009,.067,area));
      cut=visible<(sampleMask>.5?.031:128./255.);
      if(sampleMask<.5)visible=1.;
    }
    if(k==16.||k==17.)n=norm;
  #endif
  vec4 g=detail(rest,k)*wear;
  float cavities=1.-recipe.g;
  float patina=recipe.w;
  float metal=recipe.b;
  vec3 base=pow(max(finish,vec3(.001)),vec3(2.2));
  #ifdef CROWN
    if(branch.z>.5)base*=.208+shape.b*1.092;
  #endif
  float rough=recipe.r;
  float bump=.04;
  float gain=.13;
  float age=.1;
  if(k<.5){
    gain=.083;
    age=.158;
    bump=.038;
  }else if(k<1.5){
    bump=.064;
    age=.228;
    gain=.18;
  }else if(k<4.5){
    bump=.168;
    age=.215;
    gain=.72;
    base*=1.+.317*g.r;
  }else if(k<7.5||k==10.||k==13.){
    gain=k==13.?.91:(k==5.?.435:.67);
    age=.183;
    bump=.54;
  }else if(k==8.||(k==16.||k==17.)){
    gain=.21;
    bump=.153;
  }else if(k==18.){
    // Running bond. Blend the mortar and small hue changes away below a pixel.
    vec2 uv=vec2((point.x+point.z)/3.35,point.y/1.374);
    vec2 px=fwidth(uv);
    uv.x+=.5*mod(floor(uv.y),2.);
    vec2 d=abs(fract(uv)-.5);
    float keep=1.-smoothstep(.265,.9,max(px.x,px.y));
    vec2 edge=smoothstep(vec2(.471,.433)-px*.421-.023,vec2(.471,.433)+px*.421+.023,d);
    float mortar=max(edge.x,edge.y)*keep*wear;
    float choice=texture2D(fibre,(floor(uv)+.5)/256.).a-.5;
    base*=1.+keep*choice*1.315;
    base=mix(base,vec3(.426,.312,.226),mortar*.664);
    gain=.663;
    bump=.381;
    rough=.833;
  }else if(k==11.){
    bump=.008;
  }
  rough=clamp(rough+g.y*age+patina*(g.w*.22+cavities*.13),.103,.98);
  vec3 dx=dFdx(n),dy=dFdy(n);
  float slope=dot(dx,dx)+dot(dy,dy);
  #ifdef CROWN
    // Derivatives need the whole fragment quad. Delay the cut and avoid
    // differentiating a face normal that is itself made with derivatives.
    vec3 face=cross(dFdx(point),dFdy(point));
    if((k==16.||k==17.)&&leafMode<.5){
      if(dot(face,face)>1.e-16)n=normalize(face);
      slope=0.;
    }
    if(cut)discard;
  #endif
  rough=sqrt(min(1.,rough*rough+min(.124,slope*.195)));
  base*=max(.39,1.+gain*(g.r*1.13+g.g*.86+g.a*.51));
  float soil=patina*wear*(.57*cavities+smoothstep(.16,.28,-g.x)*.31);
  base=mix(base,base*vec3(.54,.38,.25),soil);
  vec3 nick=vec3(g.z,g.w,g.y);
  vec3 nb=normalize(n+nick*bump);
  #ifdef BROOK
    vec2 wake=point.xz-vec2(-373.426,-144.23);
    vec2 drift=point.xz-vec2(2.89,16.35)*seconds;
    vec4 slow=texture2D(fibre,drift*vec2(.0051,.0173)+streamShift.xy);
    vec4 fast=texture2D(fibre,(drift-vec2(2.16,1.97)*seconds)*vec2(.0146,.0364)+.021*slow.rg+streamShift.zw);
    vec2 wave=(slow.rr+fast.ag*.41-.705);
    wave.x=slow.g-.5+.34*(fast.r-.5);
    float wakeWeight=(1.-smoothstep(6.,26.,abs(wake.x-.1*wake.y)))*
      (1.-smoothstep(3.,67.,wake.y))*smoothstep(-16.,0.,wake.y);
    float arc=abs(wake.x)*smoothstep(.0,8.,abs(wake.x));
    float crest=sin(wake.y*.681-seconds*10.472+3.9*fast.r+
      .234*arc+4.6*slow.b+crestShift.x+sin(.23*wake.x+1.52*seconds+crestShift.y));
    wave.y+=wakeWeight*crest*.492;
    nb=normalize(n+vec3(.127*wave.x,.0,.212*wave.y));
    rough=.236+.043*wave.x+.136*wakeWeight;
    base*=vec3(.863,1.,.897)*(.828+.244*slow.x+.159*fast.g);
  #endif
  float nv=max(.015,dot(nb,v));
  float nl=sat(dot(nb,sun));
  vec3 f=mix(vec3(.042),base,metal);
  vec3 diff=base*(1.-metal)*(1.-f);
  float ao=mix(1.,pow(max(recipe.g,k==5.?.437:((k==16.||k==17.)?.26:.085)),1.42),occlusion);
  #ifdef GROUND
    ao*=carriedShadow(point,n);
  #endif
  if((k==16.||k==17.))nv=max(.417,abs(dot(nb,v)));
  vec3 spec=ggx(nb,v,nv,sun,nl,f,rough);
  float visibility=eclipse(point,n,nl);
  vec3 key=(diff/PI+spec)*nl*visibility*direct;

  // Soft skylight, warm wood bounce and a broad camera-side fill.
  float up=sat(.5+.5*nb.y);
  float east=sat(dot(nb,normalize(vec3(.53,.25,.84))));
  float west=sat(dot(nb,normalize(vec3(-.3,.41,.86))));
  vec3 env=mix(bounce,dome,up);
  env+=east*dome*.392+west*vec3(.196,.154,.103);
  vec3 soft=diff*env*ao;
  vec3 R=reflect(-v,nb);
  vec3 incident=workshop(R,rough);
  #ifdef ROOM
    if(probeWeight>.001){
      vec3 d=probeDirection(point,R);
      vec3 local=filteredRoom(d,10.*rough);
      incident=mix(incident,local*vec3(.728,.764,.808),probeWeight);
    }
  #endif
  vec3 reflection=incident*ambientSpecular(f,nv,rough);
  reflection*=sat(ao*1.33-.195+nv*.12);
  if(k==8.||(k==16.||k==17.))soft+=base*(.13+.41*sat(dot(sun,-nb)))*visibility;
  vec3 color=key+soft+reflection;
  if(k==9.)color+=base*4.41;
  if(k==11.){
    // The painted interior and its high window share a small glass pane.
    float amber=smoothstep(.662,1.58,finish.r/max(.01,finish.g));
    color+=base*(.37+amber*.68)*(.726+.27*max(0.,R.y));
    color+=vec3(.035,.076,.104)*smoothstep(-.21,.591,R.y);
  }
  #ifdef BROOK
    vec3 sky=vec3(.256,.384,.433);
    vec3 reflected=sky;
    if(mirror>.5){
      vec3 q=point;
      q.y=-17.78;
      q.xz+=nb.xz*vec2(9.47,14.93);
      vec4 clip=riverMatrix*vec4(q,1.);
      vec2 uv=.5+.5*clip.xy/max(.0001,clip.w);
      vec2 screen=riverWindow.xy+uv*riverWindow.zw;
      vec2 inner=min(screen,1.-screen);
      float fade=smoothstep(.004,.043,min(inner.x,inner.y));
      vec2 edge=min(uv,1.-uv)/riverRect.zw;
      fade*=smoothstep(0.,1.,min(edge.x,edge.y));
      vec2 safe=clamp(uv,riverRect.zw,1.-riverRect.zw)*riverRect.xy;
      reflected=mix(sky,texture2D(riverMap,safe).rgb/inverseGain,fade);
    }
    float see=.076+.684*fresnel(nv)+.096*sq(1.-nv);
    vec3 bed=soft+diff*nl*visibility*direct*.173;
    float glint=pow(sat(dot(R,sun)),82.)*.637;
    color=mix(bed,reflected,see)+glint*direct*visibility;
    float bubbles=wakeWeight*smoothstep(.623,.836,.491*fast.b+.34*slow.a+.169*fast.g+.178*crest);
    color=mix(color,vec3(.648,.744,.683)*(.631+.474*visibility),bubbles);
  #endif
  if(k==14.){
    vec2 q=abs(point.xz)-vec2(525.,224.);
    float d=length(max(q,0.))-38.;
    float under=1.-smoothstep(-7.,63.,d);
    color=base*vec3(.74,.89,.87)*(.86+g.x*.48+g.z*.24+nl*visibility*.298);
    color*=1.-under*.59;
    #ifdef ROOM
      if(d>190.)color=mix(color,roomBackdrop(-v),smoothstep(191.,872.,d)*probeWeight);
    #endif
  }
  color+=accent*(.17+fresnel(nv)*.76);
  gl_FragColor=vec4(max(vec3(0.),color)*inverseGain,visible);
}
