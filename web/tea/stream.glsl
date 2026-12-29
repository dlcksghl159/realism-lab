varying vec3 p,direction;
uniform float stir;
varying float age;
uniform sampler2D under;
uniform vec2 pixels;
void main(){
  vec3 n=normalize(direction);
  vec3 v=normalize(cameraPosition-p);
  float f=limit(dot(n,v));
  float t=stir-age;
  float a=sin(109.*t+.142*p.x+2.17*n.z)*cos(53.3*t+.28*p.z);
  float c=sin(68.3*t+.49*p.z+1.31*n.x)*cos(45.*t+n.z);
  n=normalize(n+vec3(.065,.053,-.063)*a+vec3(.052,.038,.06)*c);
  vec3 r=reflect(-v,n);
  vec3 spec=fres(vec3(.024),f,.087);
  vec3 d=room(r,2.1)*spec+direct(p,n,v,r,vec3(0.),1.,.081,spec,vec3(1.),0.,1.);
  // Approximate two side bands and a dark transmitted stripe in the falling column.
  vec2 s=gl_FragCoord.xy/pixels;
  vec2 slope=(mat3(viewMatrix)*n).xy;
  float path=abs(f);
  float band=pow(max(0.,1.-abs(f-.832+.069*a-.033*c)*5.9),1.92);
  vec2 q=s-slope*(.077+.213*(1.-f)+.012*c);
  vec3 refracted=texture2D(under,q).rgb/exposure;
  vec3 transmitted=refracted*exp(-vec3(.087,.164,.318)*path*9.);
  vec3 shell=vec3(.024,.006,.002)*(1.+.158*a+.243*c);
  vec3 color=transmitted+shell+vec3(.52,.285,.104)*band*.19+d+vec3(.198,.137,.064)*pow(1.-f,3.);
  color+=vec3(.491,.313,.196)*smoothstep(.81,1.,band)*(.62+.37*c);
  color+=vec3(.21,.13,.059)*smoothstep(.951,.998,f)*(.53+.41*a);
  gl_FragColor=vec4(color*exposure,1.);
}
