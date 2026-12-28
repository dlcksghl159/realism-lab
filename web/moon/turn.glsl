uniform sampler2D twist;
uniform vec2 yaw;
uniform float castTurn;

vec3 lossAt(vec2 d,float heading,float row) {
  float edge=max(abs(d.x),abs(d.y));
  if(edge>=16.||castTurn<=0.)return vec3(0.);
  // Wrap in units of a full revolution. Never let the sampler cross a tile.
  float phase=fract((castTurn<.5?0.:heading)*.15915494309189535)*8.;
  float a=floor(phase);
  float b=mod(a+1.,8.);
  vec2 q=clamp(d/32.+.5,vec2(.5/128.),vec2(127.5/128.));
  vec3 A=textureLod(twist,(q+vec2(a,row))/vec2(8.,2.),0.).rgb;
  vec3 B=textureLod(twist,(q+vec2(b,row))/vec2(8.,2.),0.).rgb;
  return mix(A,B,fract(phase))*(1.-smoothstep(14.75,16.,edge));
}
