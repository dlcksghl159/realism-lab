// Shared millimetre scene. Visible solid angle for broad highlights is approximated.
uniform sampler2D studio;
uniform vec3 potCenter;
uniform float exposure,plainMode,surfaceHeight;
uniform float compareAt;
const float TAU=6.28318530718;
const float PI=3.14159265359;
const vec3 KEY=vec3(-421.155,350.,-55.933);
const vec3 KEY_X=vec3(-31.333,0.,235.928);
const vec3 KEY_Y=vec3(246.418,350.866,32.726);
const vec3 FILL=vec3(400.,320.,250.);
const vec3 FILL_X=vec3(185.5,0.,-296.799);
const vec3 FILL_Y=vec3(-77.776,166.397,-48.610);
const vec3 PAPER=vec3(1.,.851,.684);
const vec3 SKY=vec3(.76,.86,1.);
float sq(float x){return x*x;}
float fifth(float x){float y=x*x;return y*y*x;}
float limit(float x){return clamp(x,0.,1.);}

vec3 room(vec3 ray,float blur){
  float a=atan(ray.z,ray.x);
  vec2 uv=vec2(.5+(a-2.18)/TAU,asin(clamp(ray.y,-1.,1.))/PI+.5);
  vec3 env=exp2(textureLod(studio,uv,blur).rgb*17.-11.);
  return env*.186;
}

float sphereShadow(vec3 p, vec3 d,vec3 center,float width,float spread){
  vec3 delta=center-p;
  float t=dot(delta,d);
  float softness=max(1.7,spread*max(0.,t));
  float r=length(delta-d*t);
  float fraction=width/max(width,softness);
  return 1.-smoothstep(0.,width*.66,t)*sq(fraction)*
    (1.-smoothstep(abs(width-softness)*.968,width+softness,r));
}

// A moving body cannot write a permanent shadow into a fixed receiver.
vec3 potShadow(vec3 p, vec3 light) {
  vec3 d=potCenter-p;
  float r=length(d.xz);
  float base=max(0.,potCenter.y-44.);
  float h=abs(base-p.y);
  float a=exp(-h/21.)*(1.-smoothstep(31.,79.+.3*h,r));
  vec3 contact=vec3(1.-.9*a,1.,1.);
  contact.y=sphereShadow(p,normalize(KEY-p),potCenter,65.,.332);
  contact.z=sphereShadow(p,normalize(FILL-p),potCenter,64.,.304);
  return light*contact;
}

float lobe(vec3 axis,vec3 ray,vec3 origin,float r,float size,vec3 right,vec3 up){
  float depth=dot(origin,axis);
  float incident=dot(ray,axis);
  vec3 offset=ray*(depth/max(.0001,incident))-origin;
  vec2 span=vec2(length(right),length(up));
  vec2 q=vec2(dot(offset,right),dot(offset,up))/span;
  float blur=2.*r*r*size+max(1.1,length(fwidth(q))*.198);
  // Difference of two smooth half planes per axis, with long tails.
  vec2 x=span*.5-abs(q),y=span*.5+abs(q);
  vec2 coverage=.5*(x*inversesqrt(x*x+blur*blur)+y*inversesqrt(y*y+blur*blur));
  return coverage.x*coverage.y*smoothstep(.05,.18,incident)*smoothstep(0.,2.,depth);
}

vec3 illuminate(vec3 p,vec3 n,vec3 v,vec3 ray,vec3 color,float metal,float rough,
                vec3 fresnel,vec3 from,vec3 axisX,vec3 axisY,vec3 tint,float watts,
                float visible,float transmit,float specular) {
  vec3 vector=from-p;
  float d=length(vector);
  vec3 l=vector/d;
  vec3 axis=-normalize(cross(axisX,axisY));
  if(dot(axis,from)<0.) axis=-axis;
  float projected=max(.01,dot(l,axis));
  float area=length(axisX)*length(axisY);
  float energy=watts*1.e6/(PI*area);
  float cover=projected*area/(d*d+area*.215);
  float q=dot(n,l);
  float source=.267*sqrt(cover);
  float diffuse=max(q,0.)+max(0.,source-abs(q))*.205;
  diffuse+=transmit*max(-q,0.);
  vec3 diffuseTerm=color*(1.-metal)*diffuse*cover*.805/PI;
  float a=lobe(axis,ray,vector,rough,d,axisX,axisY);
  float vDotN=max(.01,dot(n,v));
  float gate=vDotN/mix(vDotN,1.,.542*rough*rough);
  vec3 spec=fresnel*a*gate*specular;
  return energy*tint*visible*(diffuseTerm+spec);
}

vec3 fres(vec3 r0,float nv,float rough){
  return mix(r0,max(vec3(1.-rough*.68),r0),fifth(1.-limit(nv)));
}

vec3 direct(vec3 p,vec3 n,vec3 v,vec3 r,vec3 pigment,float metal,float rough,vec3 f,
            vec3 vis,float transmit,float amount){
  vec3 key=illuminate(p,n,v,r,pigment,metal,rough,f,KEY,KEY_X,KEY_Y,PAPER,7.3,vis.y,transmit,amount);
  vec3 fill=illuminate(p,n,v,r,pigment,metal,rough,f,FILL,FILL_X,FILL_Y,SKY,1.28,vis.z,transmit,amount);
  return key+fill;
}

vec3 ambient(vec3 p,vec3 n,vec3 base,vec3 vis){
  vec3 sky=mix(vec3(.035,.022,.011),vec3(.067,.076,.079),n.y*.5+.5);
  vec3 bounce=vec3(.063,.035,.014)*(.35-.34*n.y);
  return base*((sky+bounce)*vis.x+vec3(.010,.006,.002));
}
