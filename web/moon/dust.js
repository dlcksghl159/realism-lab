import * as T from 'three'
import footprint from './warning.glsl'
const masks = footprint.slice(footprint.indexOf('bool covered'), footprint.indexOf('float sector'))

// Camera-facing pinpoints use world radii. The trigger always comes from the simulation.
const vertexShader = `
attribute vec4 seed;
uniform float seconds,motion,finale,reversal,vision,orb,dustSize;
uniform vec4 windSpot,insect,soundAt;
uniform vec4 birds[2],theatre[2];
uniform vec4 moons[3];
uniform float guidance;
uniform vec4 obstacles[COVERS];
${masks}
varying vec3 color;
varying float star;

vec3 heat(vec2 p,float y) {
 float sum=0.;
 for(int i=0;i<2;i++){
   vec2 a=p-birds[i].xy;
   float distance=length(a);
   float along=dot(a,birds[i].zw);
   float u=along-distance*theatre[i].y;
   if(u<=0.||covered(birds[i].xy,a))continue;
   sum+=smoothstep(0.,.235,u)*(1.-smoothstep(15.,26.,distance))*
     (1.-smoothstep(1.,2.6,abs(y-5.+.27*along)))*theatre[i].w;
 }
 return vec3(3.,1.32,.345)*sum;
}

void main() {
 vec3 pos=vec3(0.);
 float t=seconds*motion;
 float age=fract(t*.041+seed.x);
 float k=seed.w;
 float tau=6.28318531;
 float angle=tau*seed.z;
 float diameter=0.;
 color=vec3(0.);
 star=0.;
 vec3 gold=vec3(1.,.486,.122);
 vec3 ice=vec3(.37,.873,1.);
 float light=.35+.65*seed.y;
 if(k<.5){
   // Motes near the table and a lighter band of dust near the windows.
   pos=position+.71*vec3(sin(angle+t*.32),cos(angle+t*.52),sin(t*.41-angle));
   pos.x+=1.913*cos(age*tau+seed.y);
   float fleck=.68+.32*sin(t*(.622+seed.x)+angle);
   float lamp=clamp(1.-min(length(pos-vec3(-40.,13.,-30.)),length(pos-vec3(51.,9.,16.)))/29.,0.,1.);
   float windowHue=smoothstep(6.,44.,pos.y);
   float glaze=.033+lamp*lamp*.933+windowHue*.31;
   color=(mix(gold,ice,windowHue)*glaze+heat(pos.xz,pos.y))*fleck*light;
   diameter=(.036+.116*seed.w)*(1.+windowHue*.79);
 }else if(k<1.5){
   // A spiral falls into the watch. A second wave leaves with the winding key.
   float progress=windSpot.z;
   float cycle=clamp(progress*1.63-seed.x*.56,0.,1.);
   float s=cycle*cycle*(3.-2.*cycle);
   float up=smoothstep(.35,.96,cycle);
   float size=mix(windSpot.w*(.62+seed.y*.42),.52+seed.y*.42,s);
   float phase=angle+s*3.04+progress*2.27;
   vec2 at=mix(windSpot.xy,insect.xy,s)+size*vec2(cos(phase),sin(phase));
   float pulse=sin(tau*.5*cycle);
   pos=vec3(at.x,.41+up*1.75+pulse*(2.42+seed.y*2.76),at.y);
   color=mix(ice,gold,s)*light*(2.+5.*seed.z)*pulse;
   star=step(.827,seed.x);
   diameter=(.102+.189*seed.z)*smoothstep(.0,.23,pulse);
 }else if(k<2.5){
   float travel=clamp((finale-.66*seed.y)/3.58,0.,1.);
   float cycle=fract(travel+seed.x*.318);
   float height=7.+(41.+11.*seed.y)*cycle;
   float phi=angle+travel*3.65+.694*t*.23;
   float size=4.2+seed.x*16.+8.*travel;
   pos=vec3(size*cos(phi),height,-55.+size*sin(phi));
   float envelope=smoothstep(0.,.18,travel)*(1.-smoothstep(.69,1.,travel));
   color=mix(ice,gold,.784)*envelope*light*5.;
   diameter=(.51+.517*seed.z)*envelope;
   star=step(.51,seed.x);
 }else{
   float turns=fract(t*(.26+seed.x*.364)+seed.y);
   int channel=int(mod(position.x,3.));
   vec4 target=moons[channel];
   float size=target.z*(.74+.224*seed.y)*(1.-turns*.423);
   float phase=angle+turns*1.32;
   vec2 at=target.xy+size*vec2(cos(phase),sin(phase));
   pos=vec3(at.x,.09+turns*4.01,at.y);
   color=ice*light*guidance*sin(turns*3.14159265)*1.16*float(target.w==0.);
   diameter=.204;
   star=.312;
 }
 vec4 eye=modelViewMatrix*vec4(pos,1.);
 gl_Position=projectionMatrix*eye;
 float n=dustSize*projectionMatrix[1][1]*diameter/max(.13,-eye.z);
 gl_PointSize=clamp(n,1.051,18.);
 color*=min(1.,n*n)*smoothstep(2.4,8.,-eye.z);
 if(k<.5)color*=1.-smoothstep(8.,18.,n);
 if(motion<.5||reversal>.5||vision>0.||dot(color,color)<.0001)gl_Position=vec4(2.,2.,2.,1.);
}`

const fragmentShader = `
varying vec3 color;
varying float star;
void main() {
 vec2 uv=abs(gl_PointCoord-.5)*2.;
 float d=dot(uv,uv);
 float rim=1.-smoothstep(.2,1.,d);
 float glint=.78*star*exp(-min(uv.x,uv.y)*18.)*rim;
 gl_FragColor=vec4(color*(.076*rim+exp(-6.*d)+glint),1.);
}`

export function motes(u) {
  let seed = 27163
  const random = () => (seed = (Math.imul(1103515245, seed) + 12345) >>> 0) / 4294967296
  const positions = [],
    vars = []
  for (let i = 0; i < 1860; i++) {
    const dust = i < 1480
    const band = i < 1110
    const k = dust ? 0.465 * random() : i < 1596 ? 1 : i < 1812 ? 2 : 3
    positions.push(
      ...(dust
        ? [
            124 * random() - 62,
            band ? 1.224 + 8.781 * random() : 3.87 + 52 * random(),
            band ? 88 * random() - 44 : 112 * random() - 84,
          ]
        : [i, 0, 0]),
    )
    vars.push(random(), random(), random(), k)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(vars, 4))
  u.dustSize = { value: 1 }
  const sprite = new T.ShaderMaterial({
    uniforms: u,
    defines: { COVERS: u.obstacles.value.length },
    vertexShader,
    fragmentShader,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const cloud = new T.Points(geo, sprite)
  cloud.frustumCulled = false
  return cloud
}
