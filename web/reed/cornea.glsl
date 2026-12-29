// Two appearances share one surface. The eye reflects an analytic stand
// of trees in world space. There is no captured environment or eye texture.
float treeline(vec3 ray){
 float a=ray.x+.34*ray.z;
 float ridge=.066+.32*smoothNoise(5.3*a+42.)+.074*sin(ray.z*19.);
 vec2 q=vec2(a,ray.y-.13*ray.z)+vec2(.063*ray.y,.07*ray.x);
 float branch=fBm(q*4.1+vec2(7.2,-2.8));
 float gaps=noise(q*19.3+vec2(branch*4.,.3));
 float sky=ray.y-ridge+.93*(branch-.53)+.32*(gaps-.55);
 return smoothstep(.09,.21,sky);
}
uniform int eyeGrid;
vec3 cornea(vec3 reflected,float nv,float u,float r,float lit,float direct){
 float iris=smoothstep(.62,.79,r)*(1.-smoothstep(.79,.98,r));
 float radial=.62+.38*smoothNoise(u*134.+4.*r);
 float shadow=1.-.81*smoothstep(.73,1.,r);
 vec3 color=vec3(.012,.015,.018)+vec3(.14,.066,.025)*iris*radial*(.45+.32*lit);
 float leaves=treeline(reflected);
 float fresnel=.057+.943*pow(1.-nv,5.);
 vec3 veil=mix(vec3(.011,.018,.021),vec3(.041,.077,.051),smoothstep(-.19,.18,reflected.y));
 vec2 q=vec2(reflected.x+.26*reflected.z,reflected.y-.23*reflected.z);
 float strand=noise(q*18.+fBm(q*5.)*3.);
 vec3 sky=vec3(.38,.61,.95)*(.36+.64*smoothstep(.32,.76,strand));
 float pin=eyeGrid==0?0.:smoothstep(.9948,.9992,dot(reflected,sun));
 float halo=smoothstep(.96,1.,dot(reflected,sun));
 vec3 scene=veil+sky*leaves;
 vec3 result=color+.71*sqrt(fresnel)*scene;
 result+=vec3(.84,.91,.95)*leaves*pow(strand,6.)*.51;
 result+=vec3(.038,.067,.04)*smoothstep(.44,.8,noise(vec2(4.*reflected.x,1.5*reflected.z+2.7*reflected.y)))*(1.-smoothstep(.02,.21,abs(reflected.y)));
 result+=vec3(1.,.984,.962)*direct*(pin*1.26+halo*halo*.149);
 if(eyeGrid<=1)return result*shadow;
 // Only the cornea uses this material branch.
 vec3 dx=dFdx(reflected),dy=dFdy(reflected);
 vec3 energy=vec3(0.);
 for(int iy=0;iy<eyeGrid;iy++){
   for(int ix=0;ix<eyeGrid;ix++){
     vec2 offset=(vec2(float(ix),float(iy))+.5)/float(eyeGrid)-.5;
     vec3 ray=normalize(reflected+offset.x*dx+offset.y*dy);
     float shine=smoothstep(.9948,.9992,dot(ray,sun));
     vec3 sampleColor=result+vec3(1.,.984,.962)*direct*((shine-pin)*1.26);
     energy+=pow(clamp(sampleColor*shadow,0.,1.),vec3(2.2));
   }
 }
 return pow(energy/float(eyeGrid*eyeGrid),vec3(1./2.2));
}
