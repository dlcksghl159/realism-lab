uniform sampler2D frame,focusMap;
uniform vec2 texel;
uniform float focus,softness,nearPlane,farPlane,frameNo;
varying vec2 film;
#vapour
float hash(vec2 s){
  return fract(52.982*fract(dot(s,vec2(.06711056,.00583715))));
}
float coc(vec2 uv){
  float z=texture2D(focusMap,uv).r;
  float d=(nearPlane*farPlane)/(farPlane+z*(nearPlane-farPlane));
  return clamp(softness*(d-focus)/d*(1.+1.98*smoothstep(1.39,1.91,d/focus)),-13.,16.);
}
void main(){
  vec3 center=texture2D(frame,film).rgb;
  float r=coc(film);
  float radius=abs(r);
  vec3 sum=center;
  float weight=1.;
  float noise=hash(gl_FragCoord.xy);
  if(radius>.39){
    vec2 dir=vec2(cos(noise*6.28),sin(noise*6.28));
    for(int i=0;i<TAPS;i++){
      float t=(float(i)+.5)/float(TAPS);
      vec2 uv=film+dir*sqrt(t)*radius*texel;
      float other=coc(uv);
      float w=smoothstep(-1.,.1,abs(other)-radius*sqrt(t));
      if(r<0.&&other>0.)w=1.;
      sum+=texture2D(frame,uv).rgb*w;
      weight+=w;
      dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    }
  }
  vec3 c=scatter(sum/weight,texture2D(focusMap,film).r,noise);
  vec2 xy=film*2.-1.;
  c*=1.-.134*dot(xy,xy);
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 mapped=gl_FragColor.rgb;
  mapped=mix(vec3(dot(mapped,vec3(.22,.692,.088))),mapped,1.016);
  mapped=(mapped-.31)*1.111+.31;
  gl_FragColor=vec4(mapped+(noise-.5)*.0053,1.);
}
