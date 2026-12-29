#include <morphtarget_pars_vertex>
uniform bool locked;
varying vec3 at, normalWS, albedo;
varying vec2 st;

void main() {
  vec3 transformed = position;
  vec3 objectNormal = normal;
  #include <morphtarget_vertex>
  #include <morphnormal_vertex>
  #ifdef WING
    if(locked) objectNormal = normal;
  #endif
  vec4 p = modelMatrix * vec4(transformed, 1.);
  at = p.xyz;
  normalWS = normalize(transpose(inverse(mat3(modelMatrix))) * objectNormal);
  st = uv;
  albedo = color.rgb;
  gl_Position = projectionMatrix * viewMatrix * p;
}
