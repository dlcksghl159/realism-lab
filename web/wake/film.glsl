in vec2 uv;
out vec4 outColor;
uniform sampler2D frame;
uniform vec2 aperture;
vec3 gather(vec2 p,float lod) {
 return textureLod(frame,p,lod).rgb;
}
void main(){
 vec2 q=uv*.5+.5;
 vec2 pitch=1./vec2(textureSize(frame,0));
 float h=1./pitch.y;
 vec4 center=textureLod(frame,q,0.);
 float spot=aperture.x*max(.0,center.a-.047)*h;
 float radius=min(19.,spot);
 vec3 c=center.rgb;
 #if TAPS > 0
 if(radius>.37){
   // Gather a disk. A distant sample cannot pull a sharply focused stay
   // or part of the lamp out onto the water behind it.
   vec2 offset=vec2(radius,0.);
   vec3 acc=c;
   float weights=1.;
   float lod=max(.0,log2(radius)-2.01);
   for(int i=0;i<TAPS;i++){
     float r=sqrt((float(i)+.6)/float(TAPS));
     vec4 a=textureLod(frame,q+offset*r*pitch,lod);
     float brightness=max(a.r,max(a.g,a.b));
     float w=(1.+smoothstep(.872,.995,brightness)*1.61)*smoothstep(-.36,-.018,a.a-center.a);
     acc+=a.rgb*w;
     weights+=w;
     offset=mat2(-.737369,.675490,-.675490,-.737369)*offset;
   }
   c=mix(c,acc/weights,smoothstep(.37,1.89,radius));
 }
 #endif
 #ifdef AXIAL
 // A local filter for the single-sample path. At a staircase the two
 // axial differences can be comparable. Keep more of an axis-aligned edge.
 vec3 east=gather(q+pitch*vec2(1.,0.),0.);
 vec3 west=gather(q-pitch*vec2(1.,0.),0.);
 vec3 north=gather(q+pitch*vec2(0.,1.),0.);
 vec3 south=gather(q-pitch*vec2(0.,1.),0.);
 vec3 weightsRGB=vec3(.25,.625,.125);
 vec4 luma=vec4(dot(east,weightsRGB),dot(west,weightsRGB),dot(north,weightsRGB),dot(south,weightsRGB));
 float self=dot(center.rgb,weightsRGB);
 vec2 highs=max(luma.xz,luma.yw),lows=min(luma.xz,luma.yw);
 float span=max(self,max(highs.x,highs.y))-min(self,min(lows.x,lows.y));
 float axis=abs(abs(luma.x-luma.y)-abs(luma.z-luma.w))/max(.05,span);
 float factor=.59*smoothstep(.052,.235,span)*(1.-.64*axis)*(1.-smoothstep(.35,1.7,radius));
 c=mix(c,.25*(east+west+north+south),factor);
 #endif
 // Broad light scatter. Sample the rendered view, so a hidden lamp stays hidden.
 vec3 nearGlow=max(gather(q,2.8)-.754,vec3(0.));
 vec3 broad=max(gather(q,4.8)-.588,vec3(0.));
 vec3 air=max(gather(q,6.94)-.538,vec3(0.));
 c+=nearGlow*.169+broad*.18+air*.235;
 vec4 light=project(lensCenter);
 vec2 aim=light.xy/light.w*.5+.5;
 float local=smoothstep(.56,.86,gather(clamp(aim,.01,.99),3.).r);
 float gap=length((aim-q)/pitch)/h*light.w;
 c+=vec3(.22,.082,.015)*exp(-gap*2.16)*local;
 float lens=.116*dot(uv,uv)*.77+.018*sq(dot(uv,uv));
 c*=1.-lens;
 c=(c-.42)*1.043+.42;
 c+=vec3(.005,.007,.012)*(1.-c.b);
 outColor=vec4(c,1.);
}
