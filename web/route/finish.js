import * as T from 'three'

const raster=`
attribute vec4 paint;
attribute vec2 coat;
attribute vec4 bounce;
varying vec3 vSite;
varying vec4 vPaint;
varying vec2 vCoat;
varying vec4 vLight;
varying vec3 vPattern;
vec3 unpackRadiance(vec3 v){
  vec3 s=v*v;
  return s/max(vec3(.003),1.-s);
}
#ifdef MOVING
  uniform highp sampler3D lightVolume;
  uniform vec3 origin, spacing, counts;
  vec4 gatherLight(vec3 uv, float f) {
    vec4 t=texture(lightVolume, vec3(uv.zy,(f+uv.x)*.16666667));
    return vec4(unpackRadiance(t.rgb),t.a);
  }
#endif
`
const vertex=`
vPaint=vec4(paint.rgb*paint.rgb,paint.a);
vCoat=vec2(coat.x,coat.y*coat.y*12.);
vSite=(modelMatrix*vec4(transformed,1.)).xyz;
vPattern=position.xyz;
#ifdef MOVING
  vec3 N=normalize(mat3(modelMatrix)*objectNormal);
  vec3 Q=(vSite+N*.066-origin)/spacing;
  vec3 uvw=(clamp(Q,vec3(0.),counts-1.)+.5)/counts;
  vec3 ws=N*N;
  vLight=gatherLight(uvw,N.x>0.?0.:3.)*ws.x+gatherLight(uvw,N.y>0.?1.:4.)*ws.y+gatherLight(uvw,N.z>0.?2.:5.)*ws.z;
#else
  vLight=vec4(unpackRadiance(bounce.rgb),bounce.a);
#endif
`
const surface=`
varying vec3 vSite;
varying vec4 vPaint;
varying vec2 vCoat;
varying vec4 vLight;
varying vec3 vPattern;
uniform float returning;
uniform float mirrorLevel;
uniform float measured;
uniform vec3 cart;
uniform vec3 luggage;
uniform vec3 keyDir;
uniform vec3 muzzle;
uniform vec3 fwdDir;
uniform float brake;
uniform mat4 sunProject;
uniform sampler2D localShadow;
uniform sampler2D grain;
uniform sampler2D patina;
#ifdef PAVEMENT
 uniform mat4 reflector;
 uniform sampler2D reflection;
#endif
float silhouette(vec3 n) {
  vec3 p=(sunProject*vec4(vSite+n*.005+keyDir*.002,1.)).xyz*.5+.5;
  if(any(lessThan(p,vec3(.001)))||any(greaterThan(p,vec3(.999))))return 1.;
  vec2 f=fract(p.xy*512.-.5);
  vec2 b=(floor(p.xy*512.-.5)+.5)/512.;
  float a=step(p.z-.00053,texture2D(localShadow,b).r);
  float c=step(p.z-.00053,texture2D(localShadow,b+vec2(1./512.,0.)).r);
  float d=step(p.z-.00053,texture2D(localShadow,b+vec2(0.,1./512.)).r);
  float e=step(p.z-.00053,texture2D(localShadow,b+vec2(1./512.)).r);
  return mix(mix(a,c,f.x),mix(d,e,f.x),f.y);
}
`
const before=`
 if(returning>.5 && vSite.y<.047)discard;
 diffuseColor.rgb*=vPaint.rgb;
 totalEmissiveRadiance+=vPaint.rgb*vCoat.y;
 vec3 stableNormal=normalize(cross(dFdx(vSite),dFdy(vSite)));
 vec3 axis=abs(stableNormal);
 #ifdef PAVEMENT
   vec3 track=texture2D(patina,vec2((vSite.x+8.)/16.,(15.-vSite.z)/34.)).rgb;
   diffuseColor.rgb*=clamp(1.10-.792*track.r-.17*track.g+.08*(track.b-.5),.37,1.135);
 #endif
 #ifdef DETAIL
   vec2 plane=axis.y>max(axis.x,axis.z)?vPattern.xz:axis.x>axis.z?vPattern.zy:vPattern.xy;
   vec3 wear=texture2D(grain,plane*.923).rgb;
   float dust=clamp(dot(wear,vec3(.68,.69,.72))+.303,.6,1.4);
   float exposure=0.;
   #ifdef MOVING
     exposure=.194;
   #else
     exposure=.439;
     if(vSite.y<.044 && axis.y>.955) {
       exposure=.85;
       vec3 wearMap=texture2D(patina,vec2((vSite.x+8.)/16.,(15.-vSite.z)/34.)).rgb;
       diffuseColor.rgb*=max(.36,1.-wearMap.r*.73);
       if(wear.g+.129*wearMap.b-.137*wearMap.r<.192)discard;
     }
   #endif
   diffuseColor.rgb*=mix(1.,dust,exposure);
 #endif
`
const maps=`
 float roughnessFactor=vPaint.a;
 float metalnessFactor=vCoat.x;
 #ifdef USE_NORMALMAP_TANGENTSPACE
    vec3 encoded=texture2D(normalMap,vNormalMapUv).xyz;
    roughnessFactor=clamp(roughnessFactor+(encoded.b-.665)*.554,.154,.925);
    #ifdef PAVEMENT
     roughnessFactor=clamp(roughnessFactor+.112*(track.r-.2)-.217*(track.g-.53),.141,.69);
    #endif
 #elif defined(DETAIL)
    roughnessFactor=clamp(roughnessFactor+.213*(dust-.89),.128,.92);
 #endif
`
const wave=`
 #ifdef USE_NORMALMAP_TANGENTSPACE
   vec2 slope=encoded.xy*2.-1.;
   vec3 mapN=vec3(slope*normalScale,sqrt(max(.006,1.-dot(slope,slope))));
   normal=normalize(tbn*mapN);
 #endif
`
const light=`
 vec3 worldN=normalize(inverseTransformDirection(normal,viewMatrix));
 float block=silhouette(stableNormal);
 reflectedLight.directDiffuse*=block;
 reflectedLight.directSpecular*=block;
 float ao=clamp(vLight.a,.08,1.);
 vec3 bounceBase=mix(vec3(.23,.235,.24),vLight.rgb*1.37+vec3(.052,.065,.083)*ao,measured);
 #ifdef MOVING
   bounceBase+=vec3(.049,.056,.065);
 #endif
 reflectedLight.indirectDiffuse=bounceBase*material.diffuseColor;
 reflectedLight.indirectSpecular*=mix(1.,ao*.94+.06,measured);
 #ifndef MOVING
   float clearance=length(vSite.xz-cart.xz);
   float height=max(0.,cart.y);
   float shadow=(1.-smoothstep(.164,.66+height*.4,clearance))*exp(-2.77*height)*exp(-abs(vSite.y)*6.);
   float boxAO=(1.-smoothstep(.09,.549,length(vSite.xz-luggage.xz)))*exp(-abs(vSite.y-luggage.y)*8.3);
   vec3 toPoint=vSite-muzzle;
   float fore=dot(toPoint,fwdDir);
   float lat=abs(dot(toPoint.xz,vec2(fwdDir.z,-fwdDir.x)));
   float head=exp(-lat*lat/(.068+.081*fore*fore))*smoothstep(.025,.288,fore)*
     max(dot(worldN,-normalize(toPoint+vec3(.0001))),0.)/(.43+dot(toPoint,toPoint));
   float tail=exp(-lat*lat/(.048+.03*fore*fore))*smoothstep(.682,1.012,-fore)*
     exp(-1.62*length(toPoint+fwdDir*.864))*(.17+brake*.57);
   reflectedLight.indirectDiffuse+=measured*material.diffuseColor*(head*vec3(.793,.95,1.18)+tail*vec3(1.,.045,.018));
   reflectedLight.indirectDiffuse*=1.-measured*max(.89*shadow,.87*boxAO);
   reflectedLight.indirectSpecular*=1.-measured*max(.86*shadow,.66*boxAO);
 #endif
 #ifdef PAVEMENT
   if(mirrorLevel*measured>.5){
      vec4 proj=reflector*vec4(vSite,1.);
      vec2 q=proj.xy/proj.w*.5+.5;
      float edge=smoothstep(0.,.14,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
      float fall=1.-clamp(dot(geometryViewDir,normal),0.,1.);
      float gloss=.024+.57*pow(fall,5.);
      vec3 mirror=textureLod(reflection,q+worldN.xz*.054,mix(.75,5.6,roughnessFactor)).rgb;
      reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,mirror*gloss*ao,edge*.84);
   }
 #endif
`

const swap=(s,a,b)=>{
 if(!s.includes(a))throw Error('Shader contract changed '+a)
 return s.replace(a,b)
}
export function finish(spec,assets,uniforms){
 const {tex,mutable}=spec
 const {maps,pairs,volume}=assets
 const mat=new T.MeshStandardMaterial({
   map:maps[tex]||null,normalMap:pairs[tex]||null,
   envMapIntensity:mutable?.97:.636,alphaTest:tex==='print'?.42:0,
   polygonOffset:tex==='print',polygonOffsetFactor:0,polygonOffsetUnits:-1,
   shadowSide:T.DoubleSide,
 })
 if(pairs[tex])mat.normalScale.setScalar(tex==='slab'?.37:tex==='cement'?.546:.875)
 if(tex==='plain'||tex==='print')mat.defines.DETAIL=1
 if(tex==='slab')mat.defines.PAVEMENT=1
 if(mutable)mat.defines.MOVING=1
 mat.onBeforeCompile=(s)=>{
   Object.assign(s.uniforms,uniforms,volume)
   s.vertexShader=raster+swap(s.vertexShader,'#include <project_vertex>',vertex+'\n#include <project_vertex>')
   let f=surface+s.fragmentShader
   f=swap(f,'#include <map_fragment>',before+'\n#include <map_fragment>')
   f=swap(f,'#include <roughnessmap_fragment>',mapsShader)
   f=swap(f,'#include <metalnessmap_fragment>','')
   f=swap(f,'#include <normal_fragment_maps>',wave)
   s.fragmentShader=swap(f,'#include <aomap_fragment>',light)
 }
 return mat
}
const mapsShader=maps
