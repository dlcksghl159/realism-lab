import * as T from 'three'
import { createAdvection } from '../../skills/realism-lab/scripts/advect.mjs'
import { drop, rise, emitted, flowAt, radius } from './shot.js'

// The forcing field is computed on the same grid as the portable solver.
// Each tick at 30 Hz writes a backtrace displacement (texels), gain and source.
const force = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform float time,side,drive;
uniform vec2 offset;
uniform sampler2D table;
out vec4 transport;
vec2 eddy(vec2 p,vec2 center,float r,float omega,float f){
  float a=f*time;
  vec2 q=p-mat2(cos(a),sin(a),-sin(a),cos(a))*center;
  return vec2(-q.y,q.x)*omega*exp(-dot(q,q)/(r*r));
}
void main(){
  vec2 point=2.*gl_FragCoord.xy/side-1.;
  vec2 p=point-offset;
  float edge=clamp((.977-length(point))*12.4,0.,1.);
  float rr=dot(p,p);
  float s=(.042+.007*cos(8.61*time))/(.013+rr);
  vec2 flow=p*s+.169*vec2(-p.y,p.x);
  flow+=eddy(p,vec2(.45,.13),.23,1.96,.61);
  flow+=eddy(p,vec2(-.14,.31),.18,-2.41,.86);
  flow+=eddy(p,vec2(-.57,-.15),.23,1.37,-.45);
  flow+=eddy(p,vec2(.18,-.46),.174,-1.81,.27);
  flow+=eddy(p,vec2(.12,.086),.096,3.85,-1.4);
  flow+=eddy(p,vec2(-.172,-.043),.087,-3.2,.9);
  flow.x+=.021*cos(15.2*p.y+4.73*time)*sin(8.*p.x-3.27*time);
  flow.y+=.032*sin(13.*p.x-3.44*time)*cos(12.2*p.y+6.21*time);
  float inject=exp(-rr/.0138)*drive;
  float dye=.241+.14*sin(6.2*time+1.61)+.096*sin(38.*p.y+9.*p.x+5.56*time)+.081*sin(42.*p.x+4.1*time);
  float base=texelFetch(table,ivec2(gl_FragCoord.xy),0).g;
  const float fade=.17/30.;
  transport=vec4(flow*(side/60.)*edge*drive,(1.-inject)*(1.-fade),inject*dye*(1.-fade)+fade*base);
}`

const sheet = `#version 300 es
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(2.*p-1.,0.,1.);
}`

function driver(gl) {
  const program = gl.createProgram()
  for (const [type, text] of [
    [gl.VERTEX_SHADER, sheet],
    [gl.FRAGMENT_SHADER, force],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  return program
}

export async function fluid(renderer, software) {
  const response = await fetch('./bar/foam.rgba')
  if (!response.ok) throw Error('Missing dye field')
  const input = new Uint8Array(await response.arrayBuffer())
  if (input.length !== 512 * 512 * 4) throw Error('Invalid dye field')
  const gl = renderer.getContext()
  const n = software ? 96 : 512
  const table = new Uint8Array(n * n * 4)
  const initial = new Float32Array(n * n)
  for (let i = 0; i < n * n; i++) {
    const k =
      Math.floor((((i % n) + 0.5) * 512) / n) + 512 * Math.floor(((Math.floor(i / n) + 0.5) * 512) / n)
    for (let j = 0; j < 4; j++) table[i * 4 + j] = input[k * 4 + j]
    initial[i] = table[i * 4] / 255
  }
  const staticData = new T.DataTexture(table, n, n, T.RGBAFormat)
  staticData.magFilter = staticData.minFilter = T.LinearFilter
  staticData.needsUpdate = true
  const dyeMap = new T.FramebufferTexture(n, n)
  dyeMap.format = T.RedFormat
  dyeMap.type = T.FloatType
  dyeMap.needsUpdate = true
  renderer.initTexture(dyeMap)
  renderer.resetState()
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  const shader = driver(gl)
  const uniforms = Object.fromEntries(
    ['time', 'offset', 'side', 'drive', 'table'].map((k) => [k, gl.getUniformLocation(shader, k)]),
  )
  const vao = gl.createVertexArray()
  const bed = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, bed)
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, n, n)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, table)
  const advect = createAdvection(gl, n)
  const move = advect.forcing()
  let src = advect.scalar(initial),
    dest = advect.scalar(),
    step = 0,
    limit = Infinity
  function advance(velocity, time) {
    const pos = flowAt(drop - rise(emitted(time)), time)
    gl.useProgram(shader)
    gl.viewport(0, 0, n, n)
    gl.bindVertexArray(vao)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.disable(gl.CULL_FACE)
    gl.disable(gl.SCISSOR_TEST)
    gl.colorMask(true, true, true, true)
    gl.uniform1f(uniforms.time, time)
    gl.uniform1f(uniforms.side, n)
    gl.uniform1f(uniforms.drive, velocity)
    gl.uniform2f(uniforms.offset, pos.x / radius, pos.y / radius)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, bed)
    gl.uniform1i(uniforms.table, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, move.framebuffer)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    advect.update('inverse', src, move, dest)
    ;[src, dest] = [dest, src]
  }
  function transfer() {
    // The renderer and the solver own their respective textures. No CPU readback.
    renderer.resetState()
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src.framebuffer)
    renderer.copyFramebufferToTexture(dyeMap)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null)
    renderer.resetState()
  }
  transfer()
  function show(shot) {
    const goal = shot.delivered > 0 ? Math.floor(30 * (shot.delivered + shot.water) + 1e-7) : 0
    // A delayed input may revise a display prediction, even within one grid tick.
    const rewind = (step - 0.5) / 30 > Math.min(limit, shot.held) && limit !== shot.held
    limit = shot.held
    if (goal === step && !rewind) return step
    renderer.resetState()
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    if (rewind || goal < step) {
      advect.upload(src, initial)
      step = 0
    }
    for (; step < goal; step++) {
      const t = (step + 0.5) / 30
      const dt = Math.max(0, t - shot.held)
      advance(Math.exp(-dt * 7), t)
    }
    transfer()
    return step
  }
  return {
    show,
    dyeMap,
    staticData,
    n,
    snapshot() {
      const out = advect.read(src)
      renderer.resetState()
      return out
    },
    dispose() {
      advect.dispose()
      dyeMap.dispose()
      staticData.dispose()
      gl.deleteTexture(bed)
      gl.deleteProgram(shader)
      gl.deleteVertexArray(vao)
      renderer.resetState()
    },
  }
}

export const dyeCode = `
uniform sampler2D concentration,staticLayer;
uniform float moving;
vec3 creamColor(float x){
  vec3 a=vec3(.038,.006,.002),b=vec3(.175,.043,.009),c=vec3(.423,.133,.026);
  vec3 d=vec3(.685,.341,.118),e=vec3(.737,.543,.316),f=vec3(.852,.757,.592),g=vec3(.993,.947,.822);
  if(x<.15)return mix(a,b,x/.15);
  if(x<.303)return mix(b,c,(x-.15)/.153);
  if(x<.55)return mix(c,d,(x-.303)/.247);
  if(x<.746)return mix(d,e,(x-.55)/.196);
  if(x<.87)return mix(e,f,(x-.746)/.124);
  return mix(f,g,(x-.87)/.13);
}
vec3 coffee(vec2 uv){
  ivec2 dim=textureSize(concentration,0);
  vec2 p=uv*vec2(dim)-.5;
  vec2 f=fract(p);
  ivec2 i=clamp(ivec2(floor(p)),ivec2(0),dim-2);
  float dye=mix(mix(texelFetch(concentration,i,0).r,texelFetch(concentration,i+ivec2(1,0),0).r,f.x),
                mix(texelFetch(concentration,i+ivec2(0,1),0).r,texelFetch(concentration,i+1,0).r,f.x),f.y);
  vec2 aux=texture(staticLayer,uv).ba;
  float value=clamp((dye+.035+(aux.x-.5)*.25)*(.327+.673*aux.y),0.,1.);
  return creamColor(value);
}
`
