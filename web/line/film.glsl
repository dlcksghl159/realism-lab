uniform sampler2D light;
uniform vec2 display;
uniform float exposure;
uniform float bloom;
uniform float strength;
uniform float inverse;
varying vec2 st;
float hash(vec2 p){return fract(52.98241*fract(dot(p,vec2(.06711056,.00583715))));}
const vec3 luma=vec3(.2126,.7152,.0722);
vec3 roll(vec3 c){
  vec3 dark=max(c-.0021,0.);
  vec3 y=dark*(2.04*dark+.119)/(dark*(1.982*dark+.66)+.162);
  return pow(clamp(y,0.,1.),vec3(.955));
}
vec3 printColor(vec3 c){
  vec3 m=roll(c);
  float y=dot(c,luma);
  vec3 h=c*roll(vec3(y)).r/max(y,.00001);
  m=mix(m,h,.22*(1.-smoothstep(.36,1.8,y)));
  m+=vec3(.0035,.006,.0081)*(1.-smoothstep(.01,.18,y));
  return clamp(m,0.,1.);
}
vec3 transfer(vec3 c){
  return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
}
void main(){
  vec3 col=textureLod(light,st,0.).rgb;
  if(bloom>.001){
    vec3 wide=textureLod(light,st,5.6).rgb;
    vec3 narrow=textureLod(light,st,3.481).rgb;
    col+=bloom*max(vec3(0.),mix(wide,narrow,.61)-vec3(.21));
  }
  vec2 uv=(st-.5);
  float corner=dot(uv,uv);
  float vig=1.-strength*(corner+.81*corner*corner);
  col=transfer(printColor(col*inverse*exposure*vig));
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}
