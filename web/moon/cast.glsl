uniform sampler2D castA,castB;
uniform mat4 clipA,clipB;
uniform mat3 axisA,axisB;
uniform vec4 unitA,unitB;
uniform float shadow;

// Two deterministic area-uniform spirals. Radii use sqrt((i+.18)/count).
const vec2 probes[8]=vec2[](
 vec2(0.15000,0.00000),
 vec2(-0.28319,0.25943),
 vec2(0.04564,-0.52002),
 vec2(0.38361,0.50035),
 vec2(-0.71179,-0.12591),
 vec2(0.67895,-0.43189),
 vec2(-0.22817,0.84879),
 vec2(-0.43665,-0.84074));
const vec2 disk[22]=vec2[](
 vec2(0.09045,0.00000),
 vec2(-0.17077,0.15644),
 vec2(0.02752,-0.31358),
 vec2(0.23132,0.30172),
 vec2(-0.42923,-0.07592),
 vec2(0.40942,-0.26044),
 vec2(-0.13759,0.51184),
 vec2(-0.26331,-0.50698),
 vec2(0.57277,0.20917),
 vec2(-0.59710,0.24647),
 vec2(0.28832,-0.61612),
 vec2(0.21335,0.68019),
 vec2(-0.64378,-0.37308),
 vec2(0.75596,-0.16619),
 vec2(-0.46173,0.65677),
 vec2(-0.10675,-0.82377),
 vec2(0.65575,0.55267),
 vec2(-0.88294,0.03651),
 vec2(0.64436,-0.64122),
 vec2(-0.04313,0.93272),
 vec2(-0.61364,-0.73534),
 vec2(0.97242,0.13084));

// Convert a tap to light-view centimetres. Estimate the receiving plane
// at the chosen texel centre instead of shifting every tap equally.
float gapAt(sampler2D dep,vec3 ax,vec2 slope,vec2 offset,vec4 units) {
 vec2 uv=ax.xy+offset/units.x;
 vec2 tap=(floor(uv*units.w)+.5)/units.w;
 float h=textureLod(dep,tap,0.).r;
 return units.y*(ax.z-h)+dot(slope,(tap-ax.xy)*units.x);
}

float softShadow(sampler2D dep,mat4 clip,mat3 axis,vec4 units,vec3 p,vec3 n){
 float stepCm=units.x/units.w;
 vec3 ax=.5+.5*(clip*vec4(p+n*(.63*stepCm),1.)).xyz;
 vec2 border=abs(ax.xy-.5);
 if(max(border.x,border.y)>.48||ax.z<=0.||ax.z>=1.)return 1.;
 vec3 viewN=axis*n;
 if(viewN.z<.001)return 1.;
 vec2 slope=viewN.xy/max(viewN.z,.25);
 float width=.32*stepCm;
 float meanBlock=0.,w=0.;
 for(int i=0;i<8;i++){
   float dz=gapAt(dep,ax,slope,probes[i]*units.z*2.15,units);
   float weight=smoothstep(width,2.5*width,dz);
   meanBlock+=min(4.,max(dz,0.))*weight;
   w+=weight;
 }
 float r=max(1.02*stepCm,units.z*meanBlock/max(w,.01));
 float sum=0.;
 for(int i=0;i<22;i++){
   float dz=gapAt(dep,ax,slope,disk[i]*r,units);
   sum+=smoothstep(width,2.5*width,dz);
 }
 return 1.-sum/22.;
}

vec2 penumbra(vec3 p,vec3 n){
 vec2 d=p.xz-insect.xy;
 if(shadow<=0.||dot(d,d)>52.||p.y>3.8)return vec2(1.);
 return mix(vec2(1.),vec2(softShadow(castA,clipA,axisA,unitA,p,n),
                            softShadow(castB,clipB,axisB,unitB,p,n)),shadow);
}
