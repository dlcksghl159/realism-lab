varying vec2 st;
varying vec3 norm;
varying vec3 world;
varying vec4 ink;
uniform sampler2D shoot;
void main(){
 if(length(world.xz)>9.19)discard;
 vec2 s=(st+vec2(3.,ink.x))*.25;
 #ifdef CONTACT
   if(ink.w>.118)discard;
   vec2 d=st-.5;
   float radius=dot(d,d);
   float center=exp(-radius*15.1);
   float core=texture2D(shoot,s,1.18).a;
   float a=min(.83,.669*center+.113*core)*exp(-ink.w*28.);
   gl_FragColor=vec4(0.,0.,0.,a);
 #else
   vec4 tex=texture2D(shoot,s,-.23);
   vec3 v=normalize(cameraPosition-world);
   float distanceToLens=distance(world,cameraPosition);
   float cutoff=.451+.47*(1.-smoothstep(.89,1.72,distanceToLens));
   if(tex.a<cutoff||distanceToLens<.83)discard;
   vec3 n=normalize(norm);
   if(dot(v,n)<0.)n=-n;
   float weight=shadow(world,n);
   float dry=smoothstep(.022,.136,world.y);
   vec3 base=linearizesRGB(tex.rgb)*mix(vec3(.755,.359,.167),vec3(1.229,1.212,.913),ink.y);
   if(ink.x>.5)base.g+=base.r*ink.w*ink.w*.187;
   base*=.722+dry*.34;
   float nl=dot(n,sun);
   vec3 r=reflect(-v,n);
   vec3 bright=vec3(.029);
   vec3 c=base*groundLight(n)*(.692+dry*.519);
   c+=weight*sunlight*base*(.12+.91*sat(nl)+.57*dry*sat(-nl))/PI;
   c+=weight*sunlight*lobe(n,v,sun,r,bright,.386+.168*dry,.015);
   c+=.051*probe(r,.34);
   gl_FragColor=vec4(finishColor(air(c,world)),1.);
   #include <colorspace_fragment>
 #endif
}
