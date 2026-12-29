varying vec3 place;
uniform float air;
uniform float wind;
/* noise */
void main(){
 vec3 v=normalize(place-cameraPosition);
 vec2 uv=v.xy/max(.1,abs(v.z));
 float flecks=fBm(uv*19.6+vec2(.044*sin(wind),0.));
 float bank=fBm(uv*6.+14.);
 float sky=smoothstep(.13,.36,v.y+.12*bank);
 float hole=smoothstep(.52,.82,.7*flecks+.3*bank);
 vec3 canopy=mix(vec3(.166,.293,.178),vec3(.633,.733,.484),bank);
 vec3 day=mix(vec3(1.04,1.012,.89),vec3(.69,.844,1.),smoothstep(.0,.6,v.y));
 vec3 c=mix(canopy,day,sky*.74+.26*hole);
 float glow=exp(-length(uv-vec2(.24,.168))*7.);
 c+=vec3(.3,.26,.11)*glow;
 gl_FragColor=vec4(c,1.);
}
