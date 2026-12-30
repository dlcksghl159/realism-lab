#version 300 es
precision highp float;

in vec3 direction;
out vec4 color;
uniform vec3 camera;
uniform float seconds;
uniform vec2 size;
uniform sampler2D printSky;
uniform sampler2D rain;
uniform sampler2D harbor;
const float d = 57.29577951;
const float sea = -16.0;
const vec2 sun = vec2(12.75,7.5);

float noise(vec2 uv){
  return texture(rain,uv*(1./256.)).r;
}
float grain(vec2 p){
  return fract(52.982 * fract(dot(p,vec2(.06711056,.00583715)))) - .5;
}

vec3 sky(vec2 a){
  vec2 uv=vec2((a.x+120.)/210.,(60.-a.y)/63.);
  vec3 c=texture(printSky,uv).rgb;
  float r=length((a-sun)*vec2(.992,1.));
  float edge=max(.022,65./size.x);
  float disc=1.-smoothstep(.93-edge,.93+edge,r);
  c=mix(c,vec3(1.,1.,.965),disc);
  c+=vec3(.026,.052,.14)*exp(-.92*r);
  return c;
}

// The tram moves along z. The surface and the band of reflection stay in world space.
vec3 water(vec3 dir,vec2 angles){
  float distance=(sea-camera.y)/min(-.0001,dir.y);
  vec2 p=camera.xz+dir.xz*distance;
  vec2 q=vec2(dot(p,vec2(.97534,-.22070)),dot(p,vec2(.22070,.97534)));
  float t=seconds;
  vec2 warp=vec2(noise(q*vec2(.052,.11)+t*.07),noise(q*.13+t*.08));
  float wave=noise(q*vec2(.115,.94)+warp*1.6+vec2(t*.22,-t*.54));
  float crossWind=noise(vec2(q.y+q.x*.24,q.x-q.y*.24)*vec2(.41,1.8)+warp+vec2(t*.7,t*.4));
  float chop=noise(q*vec2(.39,2.95)+warp*2.67+vec2(-t*.5,t*.79));
  float surf=noise(q*vec2(.65,10.)+warp*1.1+vec2(t*.6,-t*1.7));
  float far=1.-exp(-distance*.0029);
  vec3 shallow=mix(vec3(.064,.29,.383),vec3(.16,.545,.594),.7*warp.x+.3*warp.y);
  float hue=.22*wave+.23*chop+.19*surf;
  vec3 seaColor=mix(shallow,vec3(.57,.537,.663),far);
  vec3 glimmer=sky(vec2(angles.x+5.*(wave-.5),max(1.,-angles.y+(chop-.5)*6.)));
  vec3 c=mix(seaColor,glimmer,clamp(hue*.76+far*.25-.173,0.,1.));
  float a=abs(angles.x-sun.x);
  float band=exp(-a*a*.006);
  c=mix(c,vec3(1.,.606,.385),band*(.22+.54*far));
  vec2 bend=vec2(wave+surf+crossWind-1.5,chop+wave+surf-1.5);
  vec4 grab=texture(harbor,gl_FragCoord.xy/size+bend*vec2(.0085,.022)*(1.1-.65*far));
  c=c*(1.-.62*grab.a)+.61*grab.rgb;
  float ink=.29*wave+.31*chop+.25*surf+.15*crossWind;
  float stripe=exp(-a*a*.023);
  float sparkle=smoothstep(.70-.155*stripe,.776-.15*stripe,ink)*(1.-.91*grab.a);
  c+=vec3(1.0,.806,.52)*sparkle*(.19+.9*band);
  c+=vec3(.32,.215,.092)*stripe*(wave+.2)*far;
  c+=vec3(.25,.44,.51)*(.38*chop+.22*surf+.4*wave-.49);
  return mix(c,vec3(.985,.759,.68),.39*pow(far,7.));
}

void main(){
  vec3 dir=normalize(direction);
  vec2 a=vec2(d*atan(dir.x,dir.z),d*asin(dir.y));
  vec3 base=dir.y<-.001?water(dir,a):sky(a);
  float paper=grain(gl_FragCoord.xy);
  color=vec4(base+paper*.016,1.);
}
