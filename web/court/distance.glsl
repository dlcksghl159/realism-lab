varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec4 dye;
varying vec4 shade;
uniform sampler2D fir;
uniform sampler2D cliff;
uniform sampler2D patina;

void main(){
  if(mirrorPass>.5 && world.y<-.02)discard;
  vec3 n=normalize(norm);
  vec3 b=linearizesRGB(dye.rgb);
  float occlude=shade.y;
  float fill=1.;
  #ifdef TREE
   vec4 t=texture2D(fir,chart*.5,-.38);
   if(t.a<.392) discard;
   float h=1.-chart.y*.5;
   float facing=dot(n,sun);
   b*=.335+1.18*t.b;
   n=normalize(vec3(n.x*sign(facing),.41+h,n.z*sign(facing)));
   fill=.692+.28*h;
  #else
   vec3 weights=pow(abs(n),vec3(3.));
   weights/=dot(vec3(1.),weights);
   vec3 a=texture2D(cliff,world.xy*.162).rgb*weights.z;
   a+=texture2D(cliff,world.xz*.162).rgb*weights.y;
   a+=texture2D(cliff,world.zy*.162).rgb*weights.x;
   vec3 grit=texture2D(patina,world.xz*.073).rgb-.5;
   n=normalize(n+vec3(a.x-.5,a.y-.5,grit.g)*.49);
   b*=mix(sat(a.b*1.79)*1.52,.87+grit.x*.89,shade.w);
   fill=.73+.28*n.y;
  #endif
  vec3 color=b*(groundLight(n)*fill+sunlight*(occlude*max(0.,dot(n,sun))/PI));
  float brume=exp(-max(0.,world.y+10.)*.178);
  color=mix(color,scatter(normalize(world-cameraPosition)),brume*.389);
  gl_FragColor=vec4(finishColor(air(color,world)),1.);
  #include <colorspace_fragment>
}
