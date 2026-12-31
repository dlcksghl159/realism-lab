import {DIP,F,EYE,CAPE} from "./model.mjs"

const common=`#version 300 es
precision highp float;
precision highp int;
uniform vec4 view; // camera x, seconds, aspect, cosmetic detail
uniform vec4 wave; // signed wavenumbers, blurred amplitudes
uniform vec2 phase;
const float sd=${Math.sin(DIP)}, cd=${Math.cos(DIP)};
const float lens=${F}, eyeHeight=${EYE}, coastDistance=${CAPE};
vec3 eye(){return vec3(view.x,eyeHeight,0.);}
vec4 clip(vec3 p){
  vec3 d=p-eye();
  float z=cd*d.z-sd*d.y;
  return vec4(d.x*(2.*lens/view.z),(cd*d.y+sd*d.z)*2.*lens,
              1.00016*z-.400032,z);
}
vec2 water(float x){
  vec2 a=x*wave.xy+phase;
  return vec2(dot(wave.zw,cos(a)),-dot(wave.xy*wave.zw,sin(a)));
}
`

const light=`
uniform sampler2D skyMap, landMap, variation;
const vec3 sun=normalize(vec3(90.,71.,615.6));
const vec3 sunGold=vec3(1.,.66,.275);
vec3 sky(vec3 d, float blur){
  vec2 uv=(vec2(900.,400.)+vec2(1.,-1.)*615.6*d.xy/max(.08,d.z))/vec2(1800.,400.);
  return textureLod(skyMap,uv,blur).rgb;
}
vec4 cape(vec3 origin,vec3 direction,float blur){
  vec2 q=origin.xy+direction.xy*(coastDistance-origin.z)/max(.07,direction.z);
  vec2 uv=(vec2(900.,400.)+vec2(.5,-.5)*q)/vec2(1800.,400.);
  return textureLod(landMap,uv,blur);
}
float dither(){
  vec2 f=floor(gl_FragCoord.xy);
  return fract(52.982*fract(dot(f,vec2(.06711056,.00583715))))-.5;
}
`

export const skyPass=[common+`
out vec3 ray;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  vec2 d=p*vec2(view.z,1.)/(2.*lens);
  ray=vec3(d.x,d.y*cd-sd,d.y*sd+cd);
  gl_Position=vec4(p,1.,1.);
}
`,common+light+`
in vec3 ray;
uniform float plates;
out vec4 color;
void main(){
  vec3 d=normalize(ray);
  float a=length(d-sun);
  vec3 env=sky(d,plates);
  float edge=.001*exp2(plates*.75);
  env=mix(env,vec3(1.,.999,.922),1.-smoothstep(.029-edge,.029+edge,a));
  vec4 land=cape(eye(),d,plates);
  env=mix(env,land.rgb,land.a);
  color=vec4(env+dither()*.010,1.);
}
`]

export const waterPass=[common+`
uniform vec2 limits;
out vec3 point;
void main(){
  // Every depth slice uses the same x samples. World's outer columns are
  // only visible far from the eye and can tolerate a wider cell.
  float column=float((gl_VertexID>>1)-8192);
  float i=abs(column);
  float x=sign(column)*(.25*min(i,512.)+.5*clamp(i-512.,0.,256.)+
                        clamp(i-768.,0.,256.)+2.*max(0.,i-1024.));
  float z=(gl_VertexID&1)==0?limits.x:limits.y;
  point=vec3(x,water(x).x,z);
  gl_Position=clip(point);
}
`,common+light+`
in vec3 point;
out vec4 color;

uniform sampler2D mirrorMap;
uniform vec3 stations[3];
vec3 stationLight(vec3 sea, vec3 R, float contactNoise) {
  for(int i=0;i<3;i++){
    vec3 post=stations[i];
    float dz=post.y-point.z;
    float scale=post.z;
    float distanceXZ=length(post.xy-point.xz)/scale;
    if(dz>.0&&R.z>.1){
      vec2 hit=point.xy+R.xy*(dz/R.z);
      if(abs(hit.x-post.x)<2.4*scale&&hit.y> -1.65&&hit.y<12.*scale){
        vec4 p=clip(vec3(hit.x,-hit.y,post.y));
        vec2 uv=p.xy/p.w*.5+.5;
        if(all(greaterThan(uv,vec2(.0)))&&all(lessThan(uv,vec2(1.)))){
          // Soften the far reflection of fine railings. Keep contact sharp.
          float width=float(textureSize(mirrorMap,0).y)/540.;
          float blur=log2(1.+width*1.96*smoothstep(.25,6.,dz));
          vec4 reflected=textureLod(mirrorMap,uv,blur);
          sea=sea*(1.-.78*reflected.a)+.69*reflected.rgb+reflected.a*vec3(.0,.019,.048);
        }
      }
    }
    float nearby=1.-smoothstep(.65,2.2,distanceXZ);
    sea*=1.-.32*nearby;
    float edge=abs(distanceXZ-1.13-contactNoise*.68);
    float ring=(1.-smoothstep(.02,.24,edge))*view.w;
    sea=mix(sea,vec3(.86,.94,.88),ring*.59);
  }
  return sea;
}

vec2 textureSlope(vec2 p){
  // Increasingly fine world-space bands. The mip footprint follows the surface.
  vec2 along=vec2(p.x-.48*view.y,p.y+.085*view.y);
  vec2 crosswise=vec2(p.x+.32*view.y,p.y-.16*view.y);
  vec2 a=texture(variation,(mat2(.1,.045,-.025,.38)*along)/256.).rg-.5;
  vec2 b=texture(variation,(mat2(.43,-.24,.08,1.10)*crosswise)/256.).ba-.5;
  vec2 c=texture(variation,(mat2(1.07,.59,-.27,2.8)*along)/256.).rb-.5;
  vec2 d=texture(variation,(mat2(2.10,-1.34,.17,5.3)*crosswise)/256.).ag-.5;
  return (a*.092+b*.124+c*.091+d*.053)*vec2(.75,1.15);
}

float sparkle(vec2 q, vec2 rough,vec2 spread){
  vec2 s=sqrt(rough*rough+spread*spread);
  vec2 p=q/s;
  float lobe=1./(1.+dot(p,p));
  return (rough.x*rough.y)/(s.x*s.y)*lobe*lobe;
}

void main(){
  vec3 V=normalize(eye()-point);
  vec2 w=water(point.x);
  // The mesh keeps its physical elevations. Filter the shading slope when
  // a single fragment spans several metres of the steep short wave.
  float filterX=min(12.,.5*fwidth(point.x));
  vec2 filterK=wave.xy*filterX;
  w.y=-dot(wave.xy*wave.zw*exp(-.5*filterK*filterK),sin(point.x*wave.xy+phase));
  vec2 small=textureSlope(point.xz)*view.w;
  vec3 N=normalize(vec3(-w.y+small.x,1.,small.y));
  vec3 R=reflect(-V,N);
  float distanceToEye=distance(point,eye());
  float haze=1.-exp(-max(0.,distanceToEye-21.)*.0082);
  vec3 H=normalize(V+sun);
  vec2 q=N.xz-H.xz*N.y/max(.14,H.y);
  vec2 spread=min(vec2(.25),.42*fwidth(q));
  float glint=sparkle(q,vec2(.063,.102),spread);
  float bright=sparkle(q,vec2(.023,.040),spread);
  float warmth=exp(-5.4*abs(R.x-sun.x));
  vec3 env=sky(R,2.4);
  vec4 land=cape(point,R,2.4);
  env=mix(env,land.rgb,.83*land.a);
  env=mix(vec3(.13,.23,.31),env,smoothstep(-.09,.07,R.y));
  float v=max(.0,dot(N,V));
  float grazing=pow(1.-v,4.);
  float fresnel=.065+.88*grazing;
  float crest=smoothstep(-1.2,1.2,point.y+.2*N.x+.10);
  vec3 deep=vec3(.028,.102,.172);
  vec3 trough=mix(deep,vec3(.028,.39,.412),.19+.57*crest+small.y);
  trough+=vec3(.0,.037,.043)*(1.-smoothstep(13.,31.,distanceToEye));
  vec3 sea=mix(trough,env,fresnel);
  float glitter=glint*.77+bright*1.32;
  sea+=glitter*sunGold;
  sea+=vec3(.032,.019,.018)*warmth;
  sea=stationLight(sea,R,small.y);
  float sunPath=exp(-4.1*abs(V.x+sun.x));
  vec3 mist=mix(vec3(.55,.47,.56),vec3(1.,.79,.57),sunPath);
  sea=mix(sea,mist,.96*haze);
  color=vec4(sea+dither()*.012,1.);
}
`]
export const stationPass=[common+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in float material;
uniform float side;
out vec3 pos;
out vec3 N;
out vec3 coat;
out float flag;
void main(){
  pos=position;
  N=normal;
  coat=paint;
  flag=material;
  gl_Position=clip(position*vec3(1.,side,1.));
}
`,common+light+`
in vec3 pos;
in vec3 N;
in vec3 coat;
in float flag;
uniform float side;
out vec4 color;
void main(){
  float clearance=pos.y-water(pos.x).x;
  vec3 n=normalize(N);
  vec3 v=normalize(eye()*vec3(1.,side,1.)-pos);
  vec2 uv=vec2(pos.x+.55*pos.z,pos.y);
  vec4 rust=texture(variation,uv*vec2(5.2,1.75)/256.);
  vec4 speck=texture(variation,uv*vec2(15.,12.)/256.);
  float surfaceWear=rust.b*.64+speck.g*.36;
  vec3 albedo=coat;
  if(flag>3.5){
    // A narrow survey plate, with alternating metre blocks and shorter ticks.
    float u=flag-4.;
    float y=pos.y;
    float h=abs(fract(y*4.+.5)-.5);
    float len=abs(fract(y+.5)-.5)<.1?.93:(abs(fract(2.*y+.5)-.5)<.1?.67:.38);
    float edge=max(.06,2.*fwidth(y));
    float tick=1.-smoothstep(.11-edge,.11+edge,h);
    float mark=max(tick*(1.-smoothstep(len-.08,len+.08,u)),
                   1.-smoothstep(.08,.15,min(u,1.-u)));
    albedo=mix(vec3(1.,.94,.75),vec3(.10,.13,.2),mark);
  } else if(flag>.5&&flag<1.5){
    albedo=mix(albedo,vec3(.33,.16,.096),.73*smoothstep(.53,.8,surfaceWear));
    albedo=mix(albedo,vec3(.09,.125,.14),.68*(1.-smoothstep(.52,1.91,pos.y+.65*rust.r)));
  }
  float rim=pow(1.-clamp(dot(n,v),0.,1.),3.5);
  float day=max(.0,dot(n,sun));
  float wet=1.-smoothstep(.02,.33,clearance+.09*rust.g);
  vec3 skyFill=vec3(.675,.677,.78)+.19*max(0.,n.y);
  vec3 alight=albedo*(skyFill+day*vec3(1.22,.76,.33));
  alight+=rim*(.12+.48*day)*vec3(1.,.63,.30);
  alight+=(surfaceWear-.5)*.093;
  alight*=1.-.42*wet;
  alight+=.13*wet*speck.a;
  if (flag>2.5&&flag<3.5) alight=vec3(1.,.94,.51);
  if (side<0.&&clearance<0.)discard;
  color=vec4(mix(alight,vec3(.76,.46,.44),smoothstep(15.,200.,pos.z)*.55),1.);
}
`]

export const haloPass=[common+`
uniform vec3 lamp;
out vec2 delta;
void main(){
  delta=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  vec4 p=clip(lamp);
  p.xy+=delta*vec2(1./view.z,1.)*5.5;
  gl_Position=p;
}
`,common+`
in vec2 delta;
out vec4 color;
void main(){
  float d=dot(delta,delta);
  float energy=.44*exp(-8.*d)+.72*exp(-45.*d);
  color=vec4(energy*vec3(1.,.60,.18),0.);
}
`]
