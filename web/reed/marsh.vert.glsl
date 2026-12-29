attribute vec4 ink;
uniform float wind;
uniform vec3 sun;
varying vec3 base,place,normalWS;
varying vec4 coat;
varying vec2 local;
void main(){
 vec3 p=position;
 float phase=.006*p.x+.0051*p.z+wind*2.;
 float flutter=sin(phase*.5+wind+.43*p.y*.009);
 if(ink.x>1.5){
   float sway=.66*sin(phase)+.24*cos(phase*1.5)+.10*flutter;
   if(ink.x>3.5)p.x+=.023*max(0.,p.y+192.)*sway;
   else if(ink.x>2.5)p.x+=ink.z*sway;
   else p+=vec3(sway,flutter,sin(phase+wind))*7.;
 }
 place=p;normalWS=normal;coat=ink;base=color;local=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
