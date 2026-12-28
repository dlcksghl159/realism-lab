attribute vec4 drift;
attribute vec4 leafInfo;
attribute vec4 spin;
uniform vec3 sun;
varying vec2 st;
varying vec3 norm;
varying vec3 world;
varying vec4 ink;
mat2 turn(float t) {
  float c=cos(t),s=sin(t);
  return mat2(c,s,-s,c);
}
vec3 rotateLeaf(vec3 d) {
  d.yz = turn(spin.y)*d.yz;
  d.xy = turn(spin.z)*d.xy;
  d.xz = turn(spin.x)*d.xz;
  return d;
}
void main(){
 float size=drift.w;
 st=vec2(uv.x,1.-uv.y);
 ink=leafInfo;
 vec2 q=position.xy;
 #ifdef CONTACT
   vec2 plane=turn(spin.x)*q;
   world=drift.xyz;
   world.y=.001;
   world.xz+=size*plane*1.49;
   // Indirect occlusion stays by the leaf. Low direct shadows trail the sun.
   world.xz-=sun.xz*min(.114,(drift.y+.0035)/max(.139,sun.y))*.49;
   ink.w=drift.y;
   norm=vec3(0.,1.,0.);
 #else
   float crease=leafInfo.z;
   float fold=crease*(q.x*q.x*4.1+.729*q.y*q.y)+.007*abs(q.x);
   float ripple=.0079*sin(28.*q.x+q.y)*q.y*q.y;
   vec3 local=vec3(q.x,fold+ripple,-q.y);
   vec3 n=vec3(-8.2*q.x*crease,1.,1.458*q.y*crease);
   vec3 d=rotateLeaf(local)*size;
   norm=normalize(rotateLeaf(n));
   world=drift.xyz+d;
   world.y=max(.0019,world.y+.0022+.0023*leafInfo.w);
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
