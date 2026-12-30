attribute vec3 tint;
attribute vec2 kind;
varying vec3 place, normalW, albedo, localP;
varying vec2 st, finish;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 place=world.xyz;
 normalW=normalize(mat3(modelMatrix)*normal);
 albedo=tint;
 st=uv;
 finish=kind;
 localP=position;
 gl_Position=projectionMatrix*viewMatrix*world;
}
