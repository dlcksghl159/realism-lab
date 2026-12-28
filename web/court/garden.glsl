varying vec3 norm;
varying vec4 dye;
varying vec4 shade;
varying vec3 world;
uniform sampler2D bark;
uniform float rain;
uniform float translucence;
void main(){
 if (mirrorPass>.5 && world.y<-.02) discard;
 if (nearCut(world)) discard;
 vec3 N=normalize(norm);
 vec3 v=normalize(cameraPosition-world);
 vec3 c=linearizesRGB(dye.rgb);
 float ao=shade.y;
 vec3 result;
 #ifdef SPRAY
   vec4 rgb=leaf(chart);
   vec3 tint=linearizesRGB(rgb.rgb)*c;
   bool needle=dye.w>7.99 && dye.w<9.61;
   vec3 flatNormal=normalize(cross(dFdx(world),dFdy(world)));
   vec3 n=normalize(N*.88+flatNormal*.38);
   float facing=dot(flatNormal,sun);
   float sunWeight=fixedShadow(world,vec3(0));
   vec3 lightDiffuse=groundLight(n)*(.573+.41*ao);
   // A forward lobe shows light through a leaf, even with the front
   // facing away. Back lighting is colored in the leaf's own hue.
   float wrap=sat(.32+.68*dot(n,sun));
   float back=sat(dot(-sun,v));
   float thin=(.159+.652*pow(back,3.12))*(needle?.39:1.)*translucence;
   float facingAway=sat(.372-.658*facing);
   vec3 bounce=sunlight*((.872*wrap+.19*abs(facing))/PI)*(.116+.884*sunWeight);
   float through=thin*(.24+.76*sunWeight)*(.581+.419*facingAway);
   result=tint*(lightDiffuse+bounce)*ao;
   result+=pow(tint,vec3(.806))*sunlight*through*vec3(1.,.888,.57)*ao;
   vec3 h=normalize(v+sun);
   float sheen=pow(sat(dot(h,flatNormal)),18.);
   result+=sunlight*sheen*.073*sunWeight*ao;
 #else
   if(!gl_FrontFacing)N=-N;
   vec2 uv=chart/.786;
   vec3 tex=texture2D(bark,uv).rgb;
   float shade0=smoothstep(.125,.415,tex.b);
   vec3 base=c*max(.105,tex.b*2.88)*(.78+.31*shade0);
   vec3 n=mappedNormal(N,world,uv,(tex.rg-.5)*1.39);
   float damp=rain*sat(n.y*.79+.52);
   float reach=fixedShadow(world,N);
   vec3 r=reflect(-v,n);
   float rough=mix(.851,.468,damp);
   vec3 f0=vec3(.037);
   result=base*(1.-.391*damp)*(groundLight(n)*ao+sunlight*reach*sat(dot(n,sun))/PI);
   result+=sunlight*reach*lobe(n,v,sun,r,f0,rough,.014);
   result+=probe(r,rough)*f0*.447*ao;
   result*=.612+.388*shade0;
 #endif
 gl_FragColor=vec4(finishColor(air(result,world)),1.);
 #include <colorspace_fragment>
}
