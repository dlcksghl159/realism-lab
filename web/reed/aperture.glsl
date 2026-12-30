uniform sampler2D outerPhoto;
// RGB in resolved edge texels is already weighted by coverage.
// Approximate squared-light energy before adding the background.
vec4 energyOf(vec4 c){
 return vec4(c.rgb*c.rgb/max(.003,c.a),c.a);
}
vec4 covered(sampler2D image,vec2 q,float r,float scale,vec2 fit){
 q=.5+(q-.5)*fit;
 float pixels=frame.y*r*scale;
 vec2 span=vec2(1./aspect,1.)*r*fit;
 // Keep one explicit result across the direct and filtered paths on D3D11.
 vec4 result=vec4(0.);
 if(pixels<(scale==1.?.1:.91)){
   result=energyOf(textureLod(image,q,0.));
 }else{
   float lod=max(0.,log2(pixels*.34));
   vec4 total=vec4(0.);
   vec2 axis=vec2(1.,0.);
   for(int i=0;i<26;i++){
     float d=sqrt((float(i)+.48)/26.);
     vec4 c=textureLod(image,q+axis*span*d,lod);
     total+=energyOf(c);
     axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
   }
   result=total/26.;
 }
 return result;
}
vec4 screenReeds(){
 vec2 q=gl_FragCoord.xy/frame;
 vec4 a=covered(frontPhoto,q,blur(1120.),scales.y,frontFit);
 vec4 b=covered(outerPhoto,q,blur(1570.),scales.y,frontFit);
 return a+b*(1.-a.a);
}
// The colorless surface covering submerged geometry also wrote depth.
// Demand a covered sample before extending a blur past the outline.
float shapeDepth(vec2 q,float alpha,float radius) {
 vec2 span=radius*vec2(1./aspect,1.);
 float depth=textureLod(birdDepth,q,0.).x;
 if(depth<.9999&&alpha>.69)return depth;
 vec2 axis=vec2(.98,.2);
 for(int j=0;j<8;j++){
   vec2 p=q+axis*span*(float(j)+1.)*.125;
   if(textureLod(birdPhoto,p,0.).a>.69) {
     depth=textureLod(birdDepth,p,0.).x;
     if(depth<.9999)return depth;
   }
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return 1.;
}
vec4 feathersAndWood(vec2 q){
 vec4 c=energyOf(textureLod(birdPhoto,q,0.));
 float r=.021*shortScale;
 if(c.a<.01&&textureLod(birdPhoto,q,max(0.,log2(r*frame.y*2.))).a<.001)return c;
 float d=shapeDepth(q,c.a,r);
 if(d>=.9999)return c;
 r=min(blur(axial(d)),r);
 if(r*frame.y<.1)return c;
 return mix(c,covered(birdPhoto,q,r,1.,vec2(1.)),smoothstep(.1,.97,frame.y*r));
}
