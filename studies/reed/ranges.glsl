uniform sampler2D farPhoto,midPhoto;
uniform vec3 ranges;
uniform float bands,edgeMode,softLimit;
vec4 premul(vec4 c){
 return vec4(c.rgb*c.rgb/max(.003,c.a),c.a);
}
vec4 diskEnergy(sampler2D image,vec2 q,float r,float scale,vec2 fit){
 q=.5+(q-.5)*fit;
 float pixels=frame.y*r*scale;
 vec2 span=vec2(1./aspect,1.)*r*fit;
 if(pixels<(edgeMode==3.&&scale==1.?.1:.91))return premul(textureLod(image,q,0.));
 float lod=max(0.,log2(pixels*.34));
 vec4 total=vec4(0.);
 vec2 axis=vec2(1.,0.);
 for(int i=0;i<26;i++){
   float d=sqrt((float(i)+.48)/26.);
   vec4 c=textureLod(image,q+axis*span*d,lod);
   total+=premul(c);
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return total/26.;
}
vec4 hedge(vec2 q){
 if(bands<.5)return blurred(frontPhoto,q,blur(1120.),scales.y,false,frontFit);
 vec4 a=diskEnergy(frontPhoto,q,blur(ranges.x),scales.y,frontFit);
 if(bands>1.5)a+=diskEnergy(farPhoto,q,blur(ranges.y),scales.y,frontFit)*(1.-a.a);
 if(bands>2.5)a+=diskEnergy(midPhoto,q,blur(ranges.z),scales.y,frontFit)*(1.-a.a);
 return a;
}
float distanceToShape(vec2 q, float radius) {
 vec2 span=radius*vec2(1./aspect,1.);
 float depth=textureLod(birdDepth,q,0.).x;
 if(edgeMode==4.&&depth<.9999)return depth;
 if(depth<.9999&&textureLod(birdPhoto,q,0.).a>.69)return depth;
 depth=1.;
 vec2 axis=vec2(.98,.2);
 for(int j=0;j<8;j++){
   vec2 sampleAt=q+axis*span*(float(j)+1.)*.125;
   if(textureLod(birdPhoto,sampleAt,0.).a>.69)depth=min(depth,textureLod(birdDepth,sampleAt,0.).x);
   if(depth<.9999)break;
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return depth;
}
vec4 subject(vec2 q,vec4 c){
 float r=softLimit*shortScale;
 vec4 base=edgeMode>1.5?premul(c):c;
 if((c.a<.01)&&(textureLod(birdPhoto,q,max(0.,log2(r*frame.y*2.))).a<.001))return base;
 float d=distanceToShape(q,r);
 if(d>=.9999)return base;
 r=min(blur(axial(d)),r);
 if(r*frame.y<(edgeMode==3.?.1:.91))return base;
 float k=edgeMode==3.?smoothstep(.1,.97,frame.y*r):smoothstep(.91,2.42,frame.y*r);
 if(edgeMode<1.5)return mix(c,blurred(birdPhoto,q,r,1.,false,vec2(1.)),k);
 return mix(base,diskEnergy(birdPhoto,q,r,1.,vec2(1.)),k);
}
