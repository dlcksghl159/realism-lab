varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec4 dye;
varying vec4 shade;
uniform sampler2D patina;
uniform sampler2D cliff;
uniform float rain;
uniform float fire;
void main(){
 if(mirrorPass>.5 && world.y<-.02)discard;
 if(nearCut(world))discard;
 vec3 n=normalize(norm);
 if(!gl_FrontFacing)n=-n;
 vec3 v=normalize(cameraPosition-world);
 vec2 uv=chart+world.xy*.056+world.zy*.091;
 vec3 variation=texture2D(patina,uv*.562).rgb-.5;
 vec2 grainUV=mix(uv*vec2(2.,8.55),uv*vec2(9.81,1.42),shade.w);
 vec3 fibre=texture2D(patina,grainUV).rgb-.5;
 vec3 c=linearizesRGB(dye.rgb);
 float kind=dye.w;
 float metal=shade.z;
 float rough=shade.x;
 float ao=mix(.126,1.,shade.y*shade.y);
 float top=smoothstep(-.15,.64,n.y);
 if(kind<1.5){
   c*=max(.3,1.+.725*fibre.y+.331*variation.r);
   c=mix(c,vec3(.371,.265,.135),.258*smoothstep(.195,.45,variation.b+fibre.g*.46));
   n=mappedNormal(n,world,grainUV,fibre.rg*.137);
 }else if(kind<2.5){
   c*=1.+.327*variation.x+.8*variation.y;
   rough-=.092*top*rain;
   n=mappedNormal(n,world,uv,fibre.rg*.126);
 }else if(kind<3.5){
   vec2 plane=vec2(world.x+world.z*.73,world.y+world.z*.82-world.x*.65);
   vec3 detail=texture2D(cliff,plane*.32).rgb;
   c*=max(.176,2.21*detail.b+variation.g*.42);
   n=mappedNormal(n,world,plane,(detail.rg-.5)*1.4);
   c*=1.-rain*top*.28;
   rough-=rain*top*.259;
 }else if(kind<4.5){
   float oxide=smoothstep(.103,.324,variation.r+variation.g*.56+(.594-ao)*.2);
   c=mix(c,vec3(.04,.16,.123),oxide*.78);
   rough+=oxide*.23;
   metal*=1.-.65*oxide;
   n=mappedNormal(n,world,uv,fibre.rg*.305);
 }else{
   c*=fire*(1.938+.08*sin(time*6.+world.x)+.039*sin(time*17.+world.z));
 }
 c=max(c,vec3(.003));
 rough=clamp(rough+.095*variation.y+.09*fibre.x,.183,1.);
 vec3 f0=mix(vec3(.043),c,metal);
 vec3 r=reflect(-v,n);
 vec3 sky=groundLight(n);
 float sunWeight=fixedShadow(world,n);
 float nl=sat(dot(n,sun));
 vec3 indirect=c*(1.-metal)*sky;
 float nv=sat(dot(n,v));
 vec3 mirror=probe(r,rough);
 indirect+=mirror*(f0+(max(vec3(1.-rough),f0)-f0)*pow5(1.-nv));
 vec3 fromSun=c*(1.-metal)*(nl/PI)+lobe(n,v,sun,r,f0,rough,.016);
 vec3 lit=indirect*ao+fromSun*sunlight*sunWeight*mix(.54,1.,ao);
 if(kind>4.5)lit+=c*3.34;
 gl_FragColor=vec4(finishColor(air(lit,world)),1.);
 #include <colorspace_fragment>
}
