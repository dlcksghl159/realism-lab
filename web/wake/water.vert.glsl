layout(location=0) in vec3 grid;
out vec3 pointV;
out vec3 normalV;
out vec3 phaseV;

void breaker(vec2 p,vec2 direction,float frequency,float height,float phase,float rate,inout float y,inout vec3 a,inout vec3 b){
 float angle=frequency*dot(p,direction)+phase-rate*time*(2.*pi/8.);
 float slope=-height*sin(angle)*frequency;
 y+=height*cos(angle);
 a.y+=slope*direction.x;
 b.y+=slope*direction.y;
}
void main(){
 vec2 p=grid.xz;
 float dist=length(p-eye.xz);
 vec2 at=p;
 // The same three waves feed contact queries in the whole near strip.
 float outside=smoothstep(1.12,5.7,max(abs(p.y),abs(p.x)-2.3));
 float wind=outside*(1.-smoothstep(18.,82.,dist));
 float y=0.;
 vec3 a=vec3(1,0,0), b=vec3(0,0,1);
 float compress=0.;
 for(int j=0;j<3;j++){
  vec4 w=waves[j];
  vec2 d=directions[j];
  float k=w.x;
  float u=k*dot(d,p)+w.w;
  float r=cos(u), f=sin(u);
  float fade=1.-outside*smoothstep(10.,72.,dist*max(1.,k*.56));
  float s=w.z*fade*(1.-.73*outside);
  float height=w.y*fade*(1.-.67*outside);
  at-=d*(s/k*f);
  y+=height*r;
  vec3 delta=vec3(-s*r*d.x,-height*k*f,-s*r*d.y);
  a+=delta*d.x; b+=delta*d.y;
  compress+=s*r;
 }
 breaker(p,vec2(.67,.743),2.2,.086*wind,1.2,6.,y,a,b);
 breaker(p,vec2(.931,-.361),1.51,.14*wind,1.78,5.,y,a,b);
 breaker(p,vec2(-.63,.777),1.04,.105*wind,.28,4.,y,a,b);
 breaker(p,vec2(-.213,.977),1.744,.09*wind,3.76,5.,y,a,b);
 breaker(p,vec2(.17,.985),4.32,.025*wind,1.01,8.,y,a,b);
 breaker(p,vec2(.95,-.312),3.665,.031*wind,2.36,8.,y,a,b);
 breaker(p,vec2(.84,.544),6.73,.018*wind,5.34,10.,y,a,b);
 breaker(p,vec2(.786,-.618),9.02,.007*wind,1.68,12.,y,a,b);
 pointV=vec3(at.x,y,at.y);
 normalV=cross(b,a);
 phaseV=vec3(p,compress);
 gl_Position=project(pointV);
}
