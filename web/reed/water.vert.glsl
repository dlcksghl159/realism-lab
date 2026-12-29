varying vec3 place;
varying vec4 reflected;
uniform mat4 mirrorVP;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 place=p.xyz;
 reflected=mirrorVP*p;
 gl_Position=projectionMatrix*viewMatrix*p;
}
