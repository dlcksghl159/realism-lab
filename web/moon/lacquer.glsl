uniform mat4 projected;
uniform vec3 raster;
uniform sampler2D lacquer;
uniform float reversal;
uniform float polish;
uniform float glassSlope;
uniform float blurModel;

vec3 floorGloss(vec3 P,vec3 V,float rough){
 vec4 clip=projected*vec4(P,1.);
 vec2 at=.5+.5*(clip.xy/clip.w);
 float ceiling=textureLod(lacquer,at,0.).a*64.;
 float slope=glassSlope*(.004+.028*rough*rough);
 vec4 vertical=projected[1];
 vec2 screen=(vertical.xy-vertical.w*clip.xy/clip.w)/raster.xy;
 vec2 principalAxis=screen/max(.001,length(screen));
 float blur=coatWidth(ceiling,cameraPosition.y,slope,raster.z);
 vec3 result=vec3(0.);
 if(blurModel<.5)result=coatMip(lacquer,at,0.);
 else if(blurModel<1.5)result=coatMip(lacquer,at,coatWidth(6.,cameraPosition.y,slope,raster.z));
 else if(blurModel<2.5)result=coatMip(lacquer,at,blur);
 else result=coatLine(lacquer,at,raster.xy,principalAxis,blur,V.y);
 return result;
}
