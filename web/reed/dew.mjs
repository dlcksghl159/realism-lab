import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  Scene,
  ShaderMaterial,
} from 'three'
import { rng } from './form.mjs'

// The angular extent of an out-of-focus specular point changes with the lens.
// Start at the actual blade tips. Use the bank depth before blurring it.
const vertexShader = `
 attribute vec3 variation;
 uniform sampler2D bankDepth;
 uniform vec2 planes,frame;
 uniform vec4 scales;
 uniform vec2 dotsFit,bankFit;
 uniform float wind,fStop,focal,focus,enabled,shortScale;
 varying vec3 energy;
 varying float rim;
 float blade(vec3 p){
   float phase=.006*p.x+.0051*p.z+wind*2.;
   return .66*sin(phase)+.24*cos(phase*1.5)+.10*sin(phase*.5+wind+.43*p.y*.009);
 }
 void main(){
   vec3 p=position;
   p.x+=variation.z*blade(p);
   vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
   vec2 uv=.5+clip.xy/clip.w*.5*bankFit/dotsFit;
   float d=textureLod(bankDepth,clamp(uv,0.,1.),0.).r;
   float visible=planes.x*planes.y/(planes.y-(planes.y-planes.x)*d);
   float gate=1.-smoothstep(85.,483.,clip.w-visible);
   float spot=.5*focal*focal*abs(clip.w-focus)/(24.*fStop*max(10.,clip.w)*max(1.,focus-focal));
   float radius=min(spot,.096)*enabled;
   float size=2.*radius*shortScale*ceil(frame.y*scales.z);
   float attn=1./(1.+radius*radius*1308.);
   float glint=.13+.87*pow(.5+.5*cos(wind*4.+variation.x*46.),3.);
   energy=vec3(.95,.76,.365)*glint*variation.y*gate*attn;
   rim=clamp(4./max(1.,size),.062,.9);
   gl_PointSize=max(2.,size);
   gl_Position=clip;
 }
`
const fragmentShader = `
 varying vec3 energy;
 varying float rim;
 void main(){
   vec2 uv=gl_PointCoord*2.-1.;
   float r=length(uv);
   float disc=1.-smoothstep(1.-rim,1.,r);
   disc*=.73+.44*smoothstep(.55,1.,r);
   gl_FragColor=vec4(energy*disc,1.);
 }`
export function lightSpots(shore, fields, wind) {
  const g = new BufferGeometry(),
    random = rng(10232411)
  const p = [],
    v = []
  const { position, ink, uv } = shore.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    if (ink.getX(i) !== 3 || uv.getY(i) < 0.999 || uv.getX(i) !== 0 || random() > 0.34) continue
    p.push(position.getX(i), position.getY(i), position.getZ(i))
    v.push(random(), random() ** 3 * 0.52 + 0.04, ink.getZ(i))
  }
  g.setAttribute('position', new Float32BufferAttribute(p, 3))
  g.setAttribute('variation', new Float32BufferAttribute(v, 3))
  const {
    bankDepth,
    planes,
    frame,
    scales,
    dotsFit,
    bankFit,
    focal,
    fStop,
    focus,
    enabled,
    shortScale,
  } = fields
  const m = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    vertexShader,
    fragmentShader,
    uniforms: {
      bankDepth,
      planes,
      frame,
      scales,
      dotsFit,
      bankFit,
      focal,
      fStop,
      focus,
      enabled,
      shortScale,
      wind,
    },
  })
  const layer = new Scene()
  layer.add(new Points(g, m))
  return layer
}
