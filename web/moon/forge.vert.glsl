attribute vec2 skin;
attribute vec4 pigment;
attribute vec4 rays;

varying vec3 vP;
varying vec3 vN;
varying vec3 localPos;
varying vec3 localN;
varying vec2 vUV;
varying vec4 vPaint;
varying vec4 vRay;
varying vec2 vType;

void main() {
 vec4 p=modelMatrix*vec4(position,1.0);
 localPos=position;
 localN=normal;
 vN=mat3(modelMatrix)*normal;
 vP=p.xyz;
 vUV=uv;
 vPaint=pigment;
 vRay=rays;
 vType=vec2(skin.x,skin.y/255.);
 gl_Position=projectionMatrix*viewMatrix*p;
}
