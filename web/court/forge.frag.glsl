varying vec2 sprite;
varying vec4 energy;
varying float height;
void main(){
 if(height<.001)discard;
 float f=energy.x;
 vec3 fire;
 #ifdef BURST
   vec2 a=abs(sprite);
   float r=length(a);
   float halo=exp(-r*5.63)*(1.-smoothstep(.6,1.,r));
   float core=exp(-37.5*r);
   float spike=exp(-98.*a.y-5.3*a.x)+exp(-105.*a.x-10.52*a.y);
   vec3 center=mix(vec3(1.,.59,.234),vec3(.62,.82,1.),energy.z);
   fire=(center*(core*54.+spike*1.33)+vec3(1.,.371,.063)*halo*3.36)*f*f*f*energy.y;
 #else
   float along=smoothstep(-1.,-.18,sprite.x)*(1.-smoothstep(.614,1.,sprite.x));
   float s=sprite.y*sprite.y;
   float ray=exp(-s*22.)+.058*exp(-s*3.68);
   vec3 fresh=mix(vec3(1.,.62,.21),vec3(1.,.873,.646),energy.y);
   vec3 coal=vec3(1.,.134,.014);
   fire=mix(coal,fresh,f*f)*ray*along*f*(3.728+4.81*energy.y)*energy.z;
   fire*=smoothstep(0.,.091,energy.w);
 #endif
 gl_FragColor=vec4(finishColor(fire),1.);
 #include <colorspace_fragment>
}
