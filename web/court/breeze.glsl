uniform float wind;
vec3 displaced(vec3 point,vec4 control){
  // Continuous phase along a limb. Detail flex vanishes at the short shoot.
  float gust=dot(point.xz,vec2(.314,-.29))+point.y*.31;
  float a=sin(time*1.87+gust)+.42*sin(2.36*time-gust*1.71);
  float scale=control.x*control.x;
  float local=0.;
  #ifdef SPRAY
  float u=6.28*control.w;
  float tremble=sin(time*4.68+u+point.y)*.72+
              .37*sin(time*10.11+gust*2.32+u*.9);
  local=control.z*tremble;
  #ifdef FERN
    local*=.33;
  #endif
  #endif
  vec3 move=vec3(.147,-.041,-.084)*scale*a;
  return point+wind*(move+local*vec3(.069,.044,.024));
}
