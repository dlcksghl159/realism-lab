attribute float pigment;
attribute vec4 baked;
varying vec3 world,orientation;
varying vec4 shade;
varying vec2 mapCoord;
flat varying int id;

void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;
  orientation=normalize(mat3(modelMatrix)*normal);
  mapCoord=uv;
  shade=baked;
  id=int(pigment+.5);
  gl_Position=projectionMatrix*viewMatrix*p;
}
