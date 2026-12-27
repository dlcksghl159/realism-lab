/** Low-frequency aerial light, scattering through the actual roof and a restrained glare pass. */
import * as T from 'three'
const set=value=>({value})
const vertex=`
 varying vec2 coord;
 void main(){
   coord=uv;
   gl_Position=vec4(position.xy,0.,1.);
 }
`
const blur=`
 varying vec2 coord;
 uniform sampler2D inputMap;
 uniform vec2 offset;
 uniform float knee;
 vec3 sampleCone(vec2 q){
   vec3 c=texture2D(inputMap,q).rgb;
   float level=dot(c,vec3(.23,.65,.12));
   float f=knee>0.?smoothstep(.48,1.84,level):1.;
   return min(vec3(8.),c)*f;
 }
 void main(){
   vec3 sum=sampleCone(coord)*.25;
   sum+=.1875*(sampleCone(coord+offset)+sampleCone(coord-offset));
   sum+=.1875*(sampleCone(coord+vec2(offset.x,-offset.y))+sampleCone(coord+vec2(-offset.x,offset.y)));
   gl_FragColor=vec4(sum,1.);
 }
`

const density=`
 #include <common>
 #include <packing>
 varying vec2 coord;
 uniform mat4 toWorld;
 uniform mat4 toLight;
 uniform sampler2D zBuffer;
 uniform sampler2D sunMap;
 uniform vec2 px;
 uniform vec3 eye;
 vec3 site(vec2 q){
    float d=texture2D(zBuffer,q).r;
    vec4 p=toWorld*vec4(vec3(q,d)*2.-1.,1.);
    return p.xyz/p.w;
 }
 vec3 closer(vec3 a,vec3 b){
    return dot(a,a)<dot(b,b)?a:b;
 }
 void main(){
   vec3 P=site(coord);
   vec3 ray=P-eye;
   float dist=length(ray);
   float range=min(19.6,dist);
   vec3 v=ray/dist;
   vec3 from=(toLight*vec4(eye,1.)).xyz;
   vec3 lightStep=(toLight*vec4(v*range,0.)).xyz;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float sum=0.;
   for(int j=0;j<24;j++){
        float fraction=(float(j)+jitter)/24.;
        vec3 p=from+lightStep*fraction;
        float z=unpackRGBAToDepth(texture2D(sunMap,p.xy));
        float region=step(.001,min(min(p.x,p.y),min(1.-p.y,1.-p.x)));
        sum+=region*step(p.z-.000035,z)*(1.-.15*fraction);
   }
   float obscured=0.;
   if(dist<16.){
      vec3 dx=closer(site(coord+vec2(px.x,0.))-P,P-site(coord-vec2(px.x,0.)));
      vec3 dy=closer(site(coord+vec2(0.,px.y))-P,P-site(coord-vec2(0.,px.y)));
      vec3 normal=normalize(cross(dx,dy));
      float radius=min(35.,.224/(dist*px.y));
      float a=jitter*6.2831853;
      vec2 axis=vec2(cos(a),sin(a));
      for(int i=0;i<12;i++){
        float f=(.55+float(i))/12.;
        vec3 delta=site(coord+axis*px*(2.+radius*f*f))-P;
        float d=length(delta);
        float opening=dot(delta,normal)/max(.006,d);
        obscured+=max(0.,opening-.104)*(1.-smoothstep(.05,.36,d));
        axis=mat2(-.737369,.67549,-.67549,-.737369)*axis;
      }
   }
   gl_FragColor=vec4(sum/24.,obscured/12.,dist,1.);
 }
`

const finish=`
 #include <common>
 #include <packing>
 varying vec2 coord;
 uniform sampler2D sunMap;
 uniform sampler2D imageMap;
 uniform sampler2D zBuffer;
 uniform sampler2D glare;
 uniform sampler2D halo;
 uniform mat4 toWorld;
 uniform mat4 toLight;
 uniform vec3 eye;
 uniform vec3 lightDir;
 uniform float activeAir;
 uniform sampler2D airMap;
 uniform vec2 lowSize;

 float noise(vec2 p){
   return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
 }
 void main(){
   vec3 original=texture2D(imageMap,coord).rgb;
   float depth=texture2D(zBuffer,coord).x;
   vec4 pw=toWorld*vec4(vec3(coord,depth)*2.-1.,1.);
   vec3 ray=pw.xyz/pw.w-eye;
   float range=min(19.6,length(ray));
   vec3 viewRay=normalize(ray);
float jitter=noise(gl_FragCoord.xy);
   vec2 result=vec2(0.);
   float weight=.0008;
   if(activeAir>.5){
     vec2 f=coord*lowSize-.5;
     vec2 source=floor(f+.5);
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 q=source+vec2(float(i),float(j));
        vec3 info=texture2D(airMap,(q+.5)/lowSize).rgb;
        vec2 off=q-f;
        float k=exp2(-.857*dot(off,off)-min(20.,abs(info.z-length(ray))*11.));
        result+=k*info.rg;
        weight+=k;
     }
   }
   result/=weight;
   float sum=result.x;
   original*=clamp(1.-result.y*1.827,.33,1.);
   float facing=clamp(dot(viewRay,lightDir),0.,1.);
   float lift=1.08+1.17*pow(facing,5.);
   float base=1.-exp(-range*.0066*activeAir);
   vec3 glow=texture2D(glare,coord).rgb*.046+texture2D(halo,coord).rgb*.041;
   vec3 shafts=sum*range*lift*vec3(.0108,.00813,.0058);
   vec3 col=mix(original,vec3(.095,.136,.199),base)+shafts+glow*activeAir;
   // A fixed display transform. Leave the exposure unchanged for both views.
   vec2 p=coord-.5;
   col*=1.077-.61*dot(p,p);
   gl_FragColor=vec4(max(col,vec3(0.)),1.);
   #include <tonemapping_fragment>
   vec3 luma=vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)));
   vec3 grade=mix(luma,gl_FragColor.rgb,1.312);
   grade=pow(max(grade,0.),vec3(1.092,1.082,1.091));
   grade+=vec3(.0017,.0027,.0032)*(1.-smoothstep(.002,.16,luma.x));
   gl_FragColor.rgb=grade;
   #include <colorspace_fragment>
   gl_FragColor.rgb+=.0035*(jitter-.5);
 }
`
export function atmosphere(renderer,dir){
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const pass=new T.Scene()
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const hdr={type:T.HalfFloatType,depthBuffer:false}
 const source=new T.WebGLRenderTarget(1,1,{...hdr,depthBuffer:true,depthTexture:depth,samples:Math.min(renderer.capabilities.maxSamples,4)})
 const smog=new T.WebGLRenderTarget(1,1,{...hdr,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const targets=Array.from({length:5},()=>new T.WebGLRenderTarget(1,1,hdr))
 const blurParams={inputMap:set(null),offset:set(new T.Vector2()),knee:set(1)}
 const params={
   airMap:set(smog.texture),lowSize:set(new T.Vector2()),px:set(new T.Vector2()),
   sunMap:set(null),imageMap:set(source.texture),zBuffer:set(depth),
   glare:set(targets[2].texture),halo:set(targets[4].texture),toWorld:set(new T.Matrix4()),
   toLight:set(new T.Matrix4()),eye:set(new T.Vector3()),lightDir:set(dir),activeAir:set(1)
 }
 function program(uniforms,fragmentShader){
   return new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,depthTest:false,depthWrite:false})
 }
 const filter=program(blurParams,blur)
 const mist=program(params,density)
 const final=program(params,finish)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),filter)
 quad.frustumCulled=false
 pass.add(quad)
 function resize(w,h){
   source.setSize(w,h)
   smog.setSize(Math.max(1,Math.ceil(w*.5)),Math.max(1,Math.ceil(h*.5)))
   params.lowSize.value.set(smog.width,smog.height)
   params.px.value.set(1/w,1/h)
   for(let i=0;i<targets.length;i++){
     const k=[2,4,5,9,16][i]
     targets[i].setSize(Math.max(1,Math.round(w/k)),Math.max(1,Math.round(h/k)))
   }
 }
 function draw(scene,view,lamp,active){
   renderer.setRenderTarget(source)
   renderer.render(scene,view)
   quad.material=filter
   let prev=source
   for(let i=0;i<targets.length&&active;i++){
      blurParams.inputMap.value=prev.texture
      blurParams.knee.value=i===0?1:0
      const radius=[.54,1.067,1.63,1.73,2.122][i]
      blurParams.offset.value.set(radius/prev.width,radius/prev.height)
      renderer.setRenderTarget(targets[i])
      renderer.render(pass,camera)
      prev=targets[i]
   }
   params.toWorld.value.multiplyMatrices(view.matrixWorld,view.projectionMatrixInverse)
   params.toLight.value.copy(lamp.shadow.matrix)
   params.eye.value.copy(view.position)
   params.sunMap.value=lamp.shadow.map.texture
   params.activeAir.value=active?1:0
   if(active){
     quad.material=mist
     renderer.setRenderTarget(smog)
     renderer.render(pass,camera)
   }
   quad.material=final
   renderer.setRenderTarget(null)
   renderer.render(pass,camera)
 }
 return {draw,resize}
}
