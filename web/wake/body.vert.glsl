layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 paint;
layout(location=3) in float material;
layout(location=4) in vec2 st;
out vec3 worldV;
out vec3 localV;
out vec3 normalV;
out vec3 pigmentV;
out vec2 uvV;
flat out int typeV;
void main(){
 vec3 p=(model*vec4(pos,1.)).xyz;
 worldV=p;
 localV=pos;
 normalV=mat3(model)*norm;
 pigmentV=paint;
 typeV=int(material+.5);
 uvV=st;
 if(pass==1)gl_Position=vec4(lightPos(p),1.);
 else gl_Position=project(pass==2?vec3(p.x,-p.y,p.z):p);
}
