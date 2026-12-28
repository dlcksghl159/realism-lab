attribute vec3 links;
attribute vec4 paint;
attribute vec4 surface;
uniform float unitSize;
uniform float time;
varying vec3 world;
varying vec3 norm;
varying vec2 chart;
varying vec4 dye;
varying vec4 shade;
void main(){
 vec3 p=position*unitSize;
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;
 n=mat3(instanceMatrix)*n;
 #endif
 world=(modelMatrix*vec4(p,1.)).xyz;
 norm=normalize(mat3(modelMatrix)*n);
 chart=uv*.00025;
 dye=vec4(paint.rgb,floor(255.*paint.w+.5));
 shade=surface;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
