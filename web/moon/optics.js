/** Scene-linear image passes. Radius is in half-resolution pixels. */
const shared = `
varying vec2 tx;
uniform vec2 pixels;
uniform vec4 optics;
uniform vec2 limit;
uniform sampler2D linearDepth;

float coc(vec2 at){
 float t=texture2D(linearDepth,at).r;
 float z=(optics.x*optics.y)/(optics.y+(optics.x-optics.y)*t);
 float delta=z-optics.z;
 float difference=sign(delta)*max(abs(delta)-limit.y,0.);
 return clamp(optics.w*difference/z,-limit.x,limit.x);
}
`

export const expose =
  shared +
  `
uniform sampler2D src;
void main(){
 vec2 d=.5/pixels;
 vec2 a=tx-d,b=tx+d,c=tx+vec2(d.x,-d.y),e=tx+vec2(-d.x,d.y);
 vec4 radii=vec4(coc(a),coc(b),coc(c),coc(e));
 float low=min(min(radii.x,radii.y),min(radii.z,radii.w));
 float high=max(max(radii.x,radii.y),max(radii.z,radii.w));
 // Never mix radiance from an in-focus wire into a distant bright background.
 float best=abs(low)>abs(high)?low:high;
 vec4 keep=1.-smoothstep(vec4(.37),vec4(1.4),abs(radii-best));
 vec3 sum=keep.x*texture2D(src,a).rgb+keep.y*texture2D(src,b).rgb+
          keep.z*texture2D(src,c).rgb+keep.w*texture2D(src,e).rgb;
 gl_FragColor=vec4(sum/dot(keep,vec4(1.)),best);
}`

// Find approaching foreground on a quarter-size grid with a conservative first pass.
export const scout = `
varying vec2 tx;
uniform sampler2D plate;
uniform vec2 pixels;
void main(){
 float nearest=0.;
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
   nearest=min(nearest,texture2D(plate,tx+vec2(float(i),float(j))*2./pixels).a);
 }
 gl_FragColor=vec4(-nearest,0.,0.,1.);
}`

export const spread = `
varying vec2 tx;
uniform sampler2D tiles;
uniform vec2 pixels;
uniform vec2 limit;
void main(){
 float maxRadius=0.;
 for(int i=-5;i<=5;i++)for(int j=-5;j<=5;j++){
   vec2 v=vec2(float(i),float(j));
   float r=texture2D(tiles,tx+v*8./pixels).r;
   float take=step(length(v)*4.-6.,r);
   maxRadius=max(maxRadius,take*r);
 }
 gl_FragColor=vec4(maxRadius,0.,0.,1.);
}`

export function defocus(taps) {
  const directions = Array.from({ length: taps }, (_, i) => {
    const a = (i + 0.5) * Math.PI * (3 - Math.sqrt(5))
    const r = Math.sqrt((i + 0.5) / taps)
    return 'vec2(' + (r * Math.cos(a)).toFixed(6) + ',' + (r * Math.sin(a)).toFixed(6) + ')'
  })
  return (
    '#define POINTS ' +
    taps +
    '\nconst vec2 offset[POINTS]=vec2[](' +
    directions.join(',') +
    ');\n' +
    `
varying vec2 tx;
uniform sampler2D plate;
uniform sampler2D spreadMap;
uniform vec2 pixels;
void main(){
 vec4 centre=texture2D(plate,tx);
 float foreground=texture2D(spreadMap,tx).r;
 float background=max(centre.a,0.);
 vec3 summation=centre.rgb;
 float nearAmount=0.;
 vec2 stride=2./pixels;
 if(background>.45) {
   // A sparse disc can turn bright details into a ring of copies.
   // Integrate a footprint comparable to the typical spacing between samples.
   float lod=max(0.,log2(1.45*background/sqrt(float(POINTS))));
   vec4 accum=vec4(.33*centre.rgb,.33);
   for(int i=0;i<POINTS;i++) {
     vec2 shift=offset[i]*background;
     vec4 s=textureLod(plate,tx+shift*stride,lod);
     float keep=smoothstep(-.6,.7,s.a-length(shift));
     keep*=1.-smoothstep(.14,.46,(background-s.a)/background);
     accum+=vec4(s.rgb,1.)*keep;
   }
   summation=accum.rgb/accum.a;
 }
 float radius=max(foreground,-centre.a);
 if(radius>.45) {
   vec4 accum=vec4(0.);
   for(int i=0;i<POINTS;i++){
     vec2 shift=offset[i]*radius;
     vec4 s=textureLod(plate,tx+shift*stride,0.);
     float keep=smoothstep(-.7,.7,-s.a-length(shift))*smoothstep(.16,.64,-s.a);
     // Each foreground point spreads across its own disk.
     float w=radius/max(1.25,-s.a);
     accum+=vec4(s.rgb,1.)*keep*min(w*w,6.);
   }
   if(accum.a>0.){
     nearAmount=min(1.,accum.a/float(POINTS)*1.14);
     nearAmount=max(nearAmount,smoothstep(.74,2.4,-centre.a));
     summation=mix(summation,accum.rgb/accum.a,nearAmount);
   }
 }
 gl_FragColor=vec4(summation,nearAmount);
}`
  )
}

export const glow = `
varying vec2 tx;
uniform sampler2D previous;
uniform vec2 d;
// Gentle low-pass before reducing the resolution. Limit extreme isolated energy.
void main(){
 vec3 col=texture2D(previous,tx).rgb*4.;
 col+=2.*(texture2D(previous,tx+vec2(d.x,0.)).rgb+texture2D(previous,tx-vec2(d.x,0.)).rgb+
          texture2D(previous,tx+vec2(0.,d.y)).rgb+texture2D(previous,tx-vec2(0.,d.y)).rgb);
 col+=texture2D(previous,tx+d).rgb+texture2D(previous,tx-d).rgb+
      texture2D(previous,tx+vec2(d.x,-d.y)).rgb+texture2D(previous,tx+vec2(-d.x,d.y)).rgb;
 col*=.0625;
 gl_FragColor=vec4(col/(1.+max(col.r,max(col.g,col.b))*.018),1.);
}`

export const film =
  shared +
  `
#include <tonemapping_pars_fragment>
uniform float curve,saturation,contrast,exposure,grain,bloom,falloff;
uniform sampler2D src,soft,haze0,haze1,haze2,haze3,haze4;
uniform float inspect;
vec3 printColor(vec3 c){
 c=max(c,vec3(0.));
 if(curve<.5)c=ACESFilmicToneMapping(c);
 else if(curve<1.5)c=AgXToneMapping(c);
 else c=NeutralToneMapping(c);
 float y=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(y),c,saturation);
 c=pow(max(c,vec3(0.)),vec3(contrast));
 return linearToOutputTexel(vec4(c,1.)).rgb;
}
float noise(vec2 pos){return fract(52.982*fract(dot(pos,vec2(.06711,.005837))));}
void main(){
 vec3 col=texture2D(src,tx).rgb;
 if(optics.w>0.){
   vec4 blurred=texture2D(soft,tx);
   float radius=coc(tx);
   float strength=smoothstep(.37,1.42,abs(radius));
   col=mix(col,blurred.rgb,max(strength,blurred.a));
   if(inspect>0.)col=vec3(max(0.,-radius),1.-strength,max(0.,radius))*.35;
 }
 if(bloom>0.) {
   vec3 glow=texture2D(haze0,tx).rgb*.24+texture2D(haze1,tx).rgb*.22
            +texture2D(haze2,tx).rgb*.21+texture2D(haze3,tx).rgb*.18
            +texture2D(haze4,tx).rgb*.15;
   col=mix(col,glow*vec3(1.07,.956,.91),bloom);
 }
 vec2 q=tx-.5;
 float shade=1./(1.+falloff*dot(q,q));
 col=printColor(col*exposure*shade*shade);
 col+=(noise(tx*pixels)-.5)*grain;
 gl_FragColor=vec4(col,1.);
}`
