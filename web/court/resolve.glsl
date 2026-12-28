varying vec2 st;
uniform float storage;
uniform sampler2D frame;
uniform sampler2D range;
uniform vec2 nearFar;
uniform vec2 size;
uniform float glare;
uniform float vignette;
uniform vec3 dof;
uniform float limit;
uniform float keyline;
uniform float settle;
float depthAt(vec2 uv){
 float z=texture2D(range,uv).x;
 return nearFar.x*nearFar.y/mix(nearFar.y,nearFar.x,z);
}
vec3 blurred(vec2 uv,float lod){return textureLod(frame,uv,lod).rgb/storage;}
vec3 halo(vec2 uv,float lod){
 vec2 d=exp2(lod)*.832/size;
 vec3 a=blurred(uv+vec2(d.x,d.y),lod)+blurred(uv-vec2(d.x,d.y),lod);
 a+=blurred(uv+vec2(-d.x,d.y),lod)+blurred(uv-vec2(-d.x,d.y),lod);
 return a*.25;
}
float visibleSteel(vec2 uv,float centre){
 float v=1.-textureLod(frame,uv,0.).a;
 return v*(1.-smoothstep(.047,.18,depthAt(uv)-centre));
}
vec3 outline(vec3 c,vec2 uv,float depth) {
 float inside=1.-textureLod(frame,uv,0.).a;
 vec2 pixel=vec2(1.36)/size;
 vec2 d=vec2(1.,0.);
 float outer=0.;
 for(int i=0;i<8;i++){
    outer=max(outer,visibleSteel(uv+pixel*d,depth));
    d=mat2(.7071068,.7071068,-.7071068,.7071068)*d;
 }
 vec3 ink=vec3(.019,.013,.018);
 vec3 glint=vec3(1.,.929,.698);
 vec3 framed=mix(c,ink,outer*.88);
 return mix(framed,glint,smoothstep(.08,.773,inside)*.95);
}
void main(){
 float depth=depthAt(st);
 float blur=clamp(abs(1.-dof.x/max(.08,depth))*dof.y,0.,3.62);
 vec3 c=blurred(st,blur);
 if(settle>0. && blur<.5){
   vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
   vec3 a=blurred(st+dx,blur),b=blurred(st-dx,blur);
   vec3 u=blurred(st+dy,blur),v=blurred(st-dy,blur);
   c=rlSettle(c,(a+b+u+v)*.25,settle*(1.-smoothstep(0.,.5,blur)));
 }
 if(glare>0.){
   vec3 a=halo(st,2.25)*.38+halo(st,4.)*.4+halo(st,5.36)*.22;
   c+=glare*max(vec3(0.),a-vec3(.295));
 }
 vec2 uv=(st-.5)*vec2(1.08,.91);
 float v=1.-vignette*smoothstep(.045,.51,dot(uv,uv));
 c*=v;
 float g=grain(floor(gl_FragCoord.xy));
 c=finishColor(c*dof.z)+g*.0019;
 if(keyline>0.)c=mix(c,outline(c,st,depth),keyline);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
