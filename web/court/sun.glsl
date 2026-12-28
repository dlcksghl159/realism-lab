uniform vec3 sun;
uniform vec3 sunlight;
uniform vec3 ambient;
uniform float exposure;
uniform sampler2D light;
uniform float time;
uniform float grade;
uniform float sceneScale;
const float PI=3.14159265;
float sat(float v){return clamp(v,0.,1.);}
float pow5(float x){float a=x*x;return a*a*x;}
vec3 linearizesRGB(vec3 x){return x*(x*(x*.305306+.682171)+.012523);}
vec3 band(vec2 uv, float lod){
  float w=1024.*exp2(-lod);
  vec2 coord=vec2(4.,1028.-w+6.*lod)+vec2(w,.5*w)*uv;
  return (exp2(texture2D(light,coord/vec2(1032.,1064.)).rgb*8.)-1.)*.25;
}
vec3 probe(vec3 d,float r){
  vec2 uv=vec2(atan(d.x,-d.z)/(2.*PI)+.5,acos(clamp(d.y,-1.,1.))/PI);
  float k=min(5.999,r/.15),a=floor(k);
  return mix(band(uv,a),band(uv,a+1.),k-a);
}
vec3 mappedNormal(vec3 N,vec3 pos,vec2 coord,vec2 slope){
  vec3 a=cross(dFdy(pos),N),b=cross(N,dFdx(pos));
  vec2 x=dFdx(coord),y=dFdy(coord);
  vec3 u=a*x.x+b*y.x,v=a*x.y+b*y.y;
  float w=inversesqrt(max(1.e-18,max(dot(u,u),dot(v,v))));
  return normalize(N+w*(u*slope.x+v*slope.y));
}
vec3 lobe(vec3 n,vec3 v,vec3 l,vec3 r,vec3 f0,float rough,float radius){
  vec3 delta=r*max(0.,dot(l,r))-l;
  vec3 axis=normalize(l+delta*min(1.,radius/max(length(delta),1.e-6)));
  vec3 h=normalize(axis+v);
  float nh=sat(dot(n,h)),nv=max(dot(n,v),.01),nl=sat(dot(n,axis)),vh=sat(dot(v,h));
  float a=rough*rough,a2=a*a;
  float d=1.+nh*nh*(a2-1.);
  float norm=a/(a+.5*radius);
  float D=a2*norm*norm/max(PI*d*d,1.e-9);
  float vis=.5/max(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2),.00005);
  return mix(f0,vec3(1.),pow5(1.-vh))*D*vis*nl;
}
vec3 finishColor(vec3 c){
  if(sceneScale>0.)return min(vec3(16384.),max(c*sceneScale,vec3(0.)));
  c=max(c*exposure,vec3(0.));
  vec3 a=c*(2.38*c+0.024)/(c*(2.23*c+.64)+.167);
  a=mix(a,a*vec3(1.025,1.,.985)+vec3(.004,.006,.009)*(1.-a)*(1.-a),grade);
  return clamp(a,0.,1.);
}
float grain(vec2 a){
  return fract(52.982*fract(dot(a,vec2(.06711,.005837))))-.5;
}
