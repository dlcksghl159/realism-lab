attribute vec4 launch;
attribute vec4 grainInfo;
attribute vec4 contact;
uniform float ticks;
uniform vec2 frameSize;
varying vec2 sprite;
varying vec4 energy;
varying float height;
// Exact vertical displacement under constant gravity and linear damping.
vec3 fly(float age) {
 float drag=grainInfo.x;
 float u=(1.-exp(-drag*age))/drag;
 return launch.xyz*u+vec3(0.,(u-age)*9.81/drag,0.);
}
void main(){
 float seconds=(ticks-contact.w)/120.;
 float t=seconds-grainInfo.y;
 if(t<0.||t>=launch.w){
   gl_Position=vec4(-2.,-2.,0.,1.);
   return;
 }
 float f=t/launch.w;
 energy=vec4(1.-f,grainInfo.z,grainInfo.w,f);
 sprite=position.xy*2.;
 #ifdef BURST
   // The small impact glow is a plate aligned to the view. The origin
   // remains on the resolved point, even during camera movement.
   vec4 center=viewMatrix*vec4(contact.xyz,1.);
   center.xy+=sprite*launch.xy;
   center.z+=min(.044,-center.z*.017);
   height=contact.y;
   gl_Position=projectionMatrix*center;
 #else
   vec3 spot=contact.xyz;
   vec3 a=spot+fly(max(0.,t-.0168*(1.-f*.65)));
   vec3 b=spot+fly(t);
   float u=position.x+.5;
   height=mix(a.y,b.y,u);
   vec4 head=projectionMatrix*viewMatrix*vec4(b,1.);
   vec4 tail=projectionMatrix*viewMatrix*vec4(a,1.);
   vec2 dx=(head.xy/max(.01,head.w)-tail.xy/max(.01,tail.w))*frameSize;
   vec2 along=length(dx)>.00001?normalize(dx):vec2(1.,0.);
   vec2 across=vec2(-along.y,along.x);
   vec4 at=mix(tail,head,u);
   float px=clamp(grainInfo.w*frameSize.y/(max(1.,at.w)*757.),.78,2.43);
   vec2 offset=across*sprite.y*3.48*px+along*sprite.x*px;
   at.xy+=2.*at.w*offset/frameSize;
   gl_Position=at;
 #endif
}
