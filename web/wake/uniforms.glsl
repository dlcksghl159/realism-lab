precision highp float;
precision highp int;
precision highp sampler2D;

uniform vec3 eye, rightAxis, upAxis, viewZ;
uniform vec2 extent;
uniform float time;
uniform mat4 model;
uniform vec4 waves[3];  // k, amplitude, horizontal compression, phase at zero
uniform vec2 directions[3];
uniform vec3 core, lensCenter;
uniform vec3 sun;
uniform vec3 lightX, lightY, origin;
uniform sampler2D seeds;
uniform int pass;
const float pi=3.14159265;
const float nearPlane=.045;
const float farPlane=160.;
const float shadowSize=1.56;

// The stitched tail is cut in color, reflections, shadows and ID passes.
bool outsideTail(int kind, vec2 st) {
  if(kind!=9)return false;
  float notch=.163*max(0.,1.-abs(st.y*2.-1.));
  return st.x>1.-notch;
}
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float pow5(float f){return f*sq(sq(f));}
float defocus(vec3 p) {
 return sat(abs(1.-dot(eye-origin,viewZ)/max(.03,dot(eye-p,viewZ))));
}
vec4 project(vec3 p) {
  vec3 v=p-eye;
  float z=-dot(v,viewZ);
  return vec4(vec2(dot(v,rightAxis),dot(v,upAxis))/extent,
    (z*(farPlane+nearPlane)-2.*farPlane*nearPlane)/(farPlane-nearPlane),z);
}
vec3 lightPos(vec3 p){
  vec3 r=p-origin;
  return vec3(dot(lightX,r)/shadowSize,dot(lightY,r)/shadowSize,-dot(sun,r)*.28);
}
float noise2(vec2 p){return textureLod(seeds,p*(1./256.),0.).r;}
vec2 detail(vec2 p){return textureLod(seeds,p*(1./256.),0.).rg;}
