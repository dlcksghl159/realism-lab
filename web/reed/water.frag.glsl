varying vec3 place;
varying vec4 reflected;
uniform float wind,dew,mirrorOn;
uniform vec3 sun;
uniform vec2 shift;
uniform vec4 drops;
uniform sampler2D riverMap;
/* noise */

#ifdef CONTACT
float wash(vec2 pos,float t,float strength) {
  float rad=length(pos);
  float spread=17.+362.*t;
  float width=16.+t*95.;
  float back=1.-smoothstep(.114,.395,t);
  return strength*back*smoothstep(.003,.061,t)*(1.-smoothstep(spread,spread+width,rad));
}
#endif
vec2 ripple(vec2 center,float t,float power){
 vec2 p=place.xz-center;
 float r=length(p);
 float d=r-374.*t;
 float phase=d*.214-.0005*d*d;
 float life=(1.-smoothstep(.42,2.34,t))*smoothstep(-.01,.042,t);
 float attenuation=38./(38.+r);
 float front=1.-smoothstep(0.,51.,d);
 float wake=smoothstep(-244.,-6.,d);
 return (p/max(1.,r))*power*attenuation*front*wake*cos(phase)*life;
}
#ifdef LAYERED
uniform sampler2D riverDepth;
uniform vec4 reciprocal,scales;
uniform vec2 frame;
uniform float focal,focus,fStop,shortScale,enabled;
vec3 reflectionAt(vec2 uv){
 if(mirrorOn<.5)return vec3(0.);
 if(enabled<.5)return textureLod(riverMap,uv,0.).rgb;
 float d=textureLod(riverDepth,uv,0.).r;
 float virtualInvZ=max(0.,dot(reciprocal,vec4(vec3(uv,d)*2.-1.,1.)));
 float projected=.5*.9*focal*focal*shortScale*frame.y*scales.w*focus/(24.*fStop*max(1.,focus-focal));
 // The bank pass will already soften the surface itself.
 float extra=max(0.,abs(virtualInvZ-1./focus)-abs(gl_FragCoord.w-1./focus));
 return textureLod(riverMap,uv,log2(max(1.,.9*projected*extra))).rgb;
}
#endif
void main(){
 vec3 v=normalize(cameraPosition-place);
 vec2 p=place.xz;
 vec2 q=vec2(cos(wind),sin(wind));
 float grain=noise(vec2(.019,.042)*p+q*.47);
 float fine=noise(vec2(.04,.107)*p-q);
 float large=noise(.0042*p+q*.93);
 vec2 slope=vec2(.19*sin(dot(p,vec2(.032,.059))+wind*5.)+.27*sin(.092*p.x+grain*8.+wind*3.),
     .54*sin(.059*p.y+large*9.-wind*4.)+.32*sin(dot(p,vec2(.094,.084))+grain*4.+wind*7.));
 slope=(slope+vec2(.37,.54)*(fine-.5)+vec2(.67,.82)*(grain-.5))*.016;
 slope+=ripple(vec2(-312.,93.),drops.x,.165);
 slope+=ripple(vec2(-506.,36.),drops.y,.24);
 slope+=ripple(vec2(-738.,-33.),drops.z,.045);
 slope+=ripple(vec2(322.,-504.),drops.w,.034);
 #ifdef CONTACT
 float turbulence=max(wash(p-vec2(-312.,93.),drops.x,.93),wash(p-vec2(-506.,36.),drops.y,1.));
 float foam=0.;
 if(turbulence>0.){
   vec2 drift=vec2(3.,-6.)*wind;
   vec2 q=p*.315+drift;
   vec2 micro=vec2(noise(q),noise(q.yx+57.36))-.5;
   float patches=fBm(p*.083+drift*.6);
   float m=turbulence*smoothstep(.19,.61,patches);
   slope+=micro*(.11*m);
   foam=m*smoothstep(.527,.875,noise(p*.64+drift+micro));
 }
 #endif
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 vec3 bounced=reflect(-v,n);
 float angle=max(dot(n,v),0.);
 float fresnel=.028+.94*pow(1.-angle,5.);
 vec2 uv=reflected.xy/reflected.w*.5+.5;
 uv+=slope*shift;
 float edge=max(abs(uv.x-.5),abs(uv.y-.5));
 vec3 haze=mix(vec3(.19,.28,.178),vec3(.58,.65,.396),.21+.67*large);
 #ifdef LAYERED
 vec3 reflectedColor=mix(haze,reflectionAt(uv),mirrorOn*(1.-smoothstep(.464,.5,edge)));
 #else
 vec3 reflectedColor=mix(haze,texture2D(riverMap,uv).rgb,mirrorOn*(1.-smoothstep(.464,.5,edge)));
 #endif
 vec3 silt=mix(vec3(.029,.155,.149),vec3(.142,.257,.17),.16+.5*large+.16*grain);
 vec3 energy=mix(silt*silt,reflectedColor*reflectedColor,.22+.78*fresnel);
 vec3 key=normalize(vec3(.055,.123,-1.));
 float spot=pow(max(dot(key,bounced),0.),4490.);
 energy+=spot*vec3(1.02,.82,.314)*(.045+.49*dew);
 energy+=vec3(.04,.051,.044)*max(0.,.098-angle);
 #ifdef CONTACT
 energy+=vec3(.32,.476,.555)*(.25*foam+.75*foam*foam)+vec3(.004,.009,.014)*turbulence;
 #endif
 gl_FragColor=vec4(sqrt(energy),1.);
}
