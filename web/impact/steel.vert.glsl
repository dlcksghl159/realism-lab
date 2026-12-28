attribute vec3 shade;
attribute vec4 layer;
varying vec3 base;
varying vec4 finish;
varying vec3 N;
varying vec3 P;
varying vec3 raw;
void main(){
 vec4 pos=modelMatrix*vec4(position,1.);
 base=shade;
 finish=layer;
 P=pos.xyz;
 raw=position;
 N=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*pos;
}
