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
void main(){
 float depth=depthAt(st);
 float blur=clamp(abs(1.-dof.x/max(.08,depth))*dof.y,0.,3.62);
 vec3 c=blurred(st,blur);
 if(glare>0.){
   vec3 a=halo(st,2.25)*.38+halo(st,4.)*.4+halo(st,5.36)*.22;
   c+=glare*max(vec3(0.),a-vec3(.295));
 }
 vec2 uv=(st-.5)*vec2(1.08,.91);
 float v=1.-vignette*smoothstep(.045,.51,dot(uv,uv));
 c*=v;
 float g=grain(floor(gl_FragCoord.xy));
 c=finishColor(c*dof.z)+g*.0019;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
