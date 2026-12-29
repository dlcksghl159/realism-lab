attribute vec4 ink;
attribute float contact;
uniform float spread;
varying vec3 place, normalWS, base;
varying vec2 local;
varying vec4 coat;
void main() {
  vec4 world = modelMatrix * vec4(position,1.);
  place = world.xyz;
  normalWS = transpose(inverse(mat3(modelMatrix))) * normal;
  local = uv;
  base = color;
  coat = ink;
  coat.w*=1.-contact*(1.-spread);
  gl_Position=projectionMatrix*viewMatrix*world;
}
