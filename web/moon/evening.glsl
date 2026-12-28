uniform sampler2D occlusion;
uniform float night;
uniform float localLight;

float crossbar(float u,float width,float split,float aa) {
 float q=abs(mod(u+width*.5,width)-.5*width);
 return 1.-smoothstep(split-aa,split+aa,q);
}

// Soft bars across the desk suggest a window outside the camera frustum.
float sash(vec3 p){
 vec2 q=p.xz-vec2(.49,-.82)*p.y/.87;
 q=mat2(.922,.387,-.387,.922)*q+vec2(8.9,2.4);
 float bars=max(crossbar(q.x,19.,1.13,1.78),crossbar(q.y,27.,1.94,1.94));
 float muntin=max(crossbar(q.x+2.31,9.5,.63,1.),crossbar(q.y+2.9,13.5,.56,1.));
 return 1.-bars*.76-muntin*(1.-bars)*.38;
}

vec3 closeLight(Pigment m,vec3 P,vec3 N,vec3 V,vec3 R,vec3 origin,float radius,vec3 power) {
 vec3 dir=origin-P;
 float mag2=max(1.,dot(dir,dir));
 return illuminate(m,N,V,R,dir*inversesqrt(mag2),min(.49,radius*inversesqrt(mag2)),power/(mag2+radius*radius));
}

vec3 lanterns(Pigment m,vec3 P,vec3 N,vec3 V,vec3 R){
 vec3 warm=vec3(1.,.438,.16);
 float flame=1.+.018*sin(4.8*seconds)+.007*sin(10.*seconds+.41);
 vec3 a=closeLight(m,P,N,V,R,vec3(-40.,13.,-30.),4.2,warm*470.*flame);
 vec3 b=closeLight(m,P,N,V,R,vec3(51.72,9.,16.),3.8,warm*316.);
 vec3 c=closeLight(m,P,N,V,R,vec3(0.,24.,-55.),5.3,mix(vec3(.32,.65,1.),vec3(1.,.81,.46),orb)*(148.+918.*orb));
 return (a+b+c)*localLight;
}
