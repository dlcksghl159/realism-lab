varying vec3 world;
varying vec3 norm;
varying vec4 shade;
varying vec4 dye;
uniform sampler2D cliff;
uniform sampler2D patina;
uniform float rain;

void main(){
 if (mirrorPass>.5 && world.y<-.02)discard;
 if (nearCut(world))discard;
 vec3 N=normalize(norm);
 vec3 weights=pow(abs(N),vec3(3.85));
 weights/=max(.01,dot(weights,vec3(1.)));
 vec3 p=world*.355;
 vec3 a=texture2D(cliff,p.zy).rgb;
 vec3 b=texture2D(cliff,p.xz).rgb;
 vec3 c=texture2D(cliff,p.xy).rgb;
 vec3 x=mappedNormal(N,world,p.zy,(a.rg-.5)*1.51);
 vec3 y=mappedNormal(N,world,p.xz,(b.rg-.5)*1.51);
 vec3 z=mappedNormal(N,world,p.xy,(c.rg-.5)*1.51);
 vec3 n=normalize(x*weights.x+y*weights.y+z*weights.z);
 float grit=dot(vec3(a.b,b.b,c.b),weights);
 vec2 u=world.xz+world.y*vec2(-.63,.845);
 vec3 film=texture2D(patina,u*.46).rgb-.5;
 vec3 age=texture2D(patina,u*.119).rgb-.5;
 vec3 V=normalize(cameraPosition-world);
 float ao=.16+.84*shade.y;
 float moss=smoothstep(.27,.78,N.y*.68+film.b*.57+age.r*.46+shade.w*.46-.127);
 float damp=rain*smoothstep(-.48,.41,.49-.48*abs(n.y)+age.y+film.z*.24);
 vec3 rock=linearizesRGB(dye.rgb)*(grit*2.84)*(.74+.37*age.x);
 vec3 cold=mix(vec3(.041,.061,.033),vec3(.158,.162,.03),sat(.64*film.z+.47+age.x));
 vec3 base=mix(rock*(1.-.48*damp),cold,moss);
 float rough=mix(.798-damp*.44,.78,moss);
 vec3 r=reflect(-V,n);
 vec3 f0=vec3(.039);
 float reach=fixedShadow(world,N);
 vec3 ambientLight=groundLight(n);
 vec3 lit=(base*ambientLight+probe(r,rough)*f0)*ao*ao;
 float nl=sat(dot(sun,n));
 lit+=sunlight*reach*(base*(nl/PI)+lobe(n,V,sun,r,f0,rough,.015));
 gl_FragColor=vec4(finishColor(air(lit,world)),1.);
 #include <colorspace_fragment>
}
