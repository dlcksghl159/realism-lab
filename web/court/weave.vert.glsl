attribute vec3 links;
attribute vec4 paint;
attribute vec4 surface;
uniform mat4 bones[48];
uniform float unitSize;
uniform vec3 dye;
uniform vec3 facing;
uniform vec3 braid;
uniform vec3 thread;
varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec3 base;
varying vec4 shade;
varying float kind;
uniform vec4 steelAxis;
varying vec3 steel;

void main(){
  vec3 p=position*unitSize;
  mat4 first=bones[int(links.x)];
  mat4 second=bones[int(links.y)];
  float w=links.z/255.;
  mat4 skin=first*(1.-w)+second*w;
  vec4 pos=modelMatrix*skin*vec4(p,1.);
  world=pos.xyz;
  norm=normalize(mat3(modelMatrix)*mat3(skin)*normal);
  chart=uv*.00025;
  base=paint.xyz;
  // y and z are relative to the weapon grip in bind space.
  steel=vec3(links.x==steelAxis.w ? 1. : 0.,p.yz-steelAxis.yz);
  kind=floor(paint.w*255.+.5);
  shade=surface;
  if(kind==1.||kind==4.)base*=dye;
  else if(kind==2.)base*=facing;
  else if(kind==3.)base*=braid;
  else if(kind==5.)base*=thread;
  gl_Position=projectionMatrix*viewMatrix*pos;
}
