/** One periodic scalar field, cell-centered, R32F. Shared by the timing study and the interactive exhibit. */
export function transport(gl, n) {
  if (!gl || !gl.getExtension('EXT_color_buffer_float'))
    throw Error('Floating-point render targets required')
  if (!Number.isSafeInteger(n) || n < 4 || n > 2048) throw Error('Unsupported field size')
  const vertex = `#version 300 es
  void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(2.0*p-1.0,0.0,1.0);
  }`
  const fragment = `#version 300 es
  #define MODE
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  uniform sampler2D src;
  uniform sampler2D aux;
  uniform int size;
  uniform int motion;
  uniform vec2 phases;
  out vec4 color;
  const float pi=3.14159265359;

  vec2 mapStart(vec2 p, float start, float end){
    if (motion==0){
      return p+vec2(-.742,.418)*(start-end);
    }
    float v=p.y-.491*end*sin(pi*(p.x+.14));
    float u=p.x+.346*(start-end)*sin(pi*(v+.1));
    return vec2(u,v+.491*start*sin(pi*(u+.14)));
  }

  vec4 donors(sampler2D field,vec2 xy,out vec2 w){
    // Pass departure in [-1,1], extend periodically over both axes.
    vec2 uv=fract(xy*.5+.5)*float(size)-.5;
    ivec2 a=ivec2(floor(uv));
    ivec2 b=a+1;
    a=ivec2(a.x<0 ? size-1 : a.x,a.y<0 ? size-1 : a.y);
    b=ivec2(b.x==size ? 0 : b.x,b.y==size ? 0 : b.y);
    w=fract(uv);
    return vec4(texelFetch(field,a,0).x,texelFetch(field,ivec2(b.x,a.y),0).x,
                texelFetch(field,ivec2(a.x,b.y),0).x,texelFetch(field,b,0).x);
  }

  float interpolate(vec4 f,vec2 w){
    return mix(mix(f.x,f.y,w.x),mix(f.z,f.w,w.x),w.y);
  }
  float bounded(float t,vec4 q){
    return clamp(t,min(min(q.x,q.y),min(q.z,q.w)),max(max(q.x,q.y),max(q.z,q.w)));
  }

  void main(){
    ivec2 ij=ivec2(gl_FragCoord.xy);
    vec2 xy=gl_FragCoord.xy*(2.0/float(size))-1.;
    vec2 w;
    vec2 back=mapStart(xy,phases.x,phases.y);
    float value;
    #if defined(PREDICT)
      vec4 q=donors(src,back,w);
      value=interpolate(q,w);
    #elif defined(FINISH)
      vec4 q=donors(src,back,w);
      vec4 corrected=donors(aux,back,w);
      value=bounded(interpolate(corrected,w),q);
    #else
      vec2 forwardXY=mapStart(xy,phases.y,phases.x);
      vec4 t=donors(aux,forwardXY,w);
      float error=.5*(texelFetch(src,ij,0).x-interpolate(t,w));
      #if defined(LIMITED)
        vec4 q=donors(src,back,w);
        value=bounded(texelFetch(aux,ij,0).x+error,q);
      #else
        value=texelFetch(src,ij,0).x+error;
      #endif
    #endif
    color=vec4(value,0.,0.,1.);
  }`
  function program(source) {
    const id = gl.createProgram()
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, source],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(id, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(id)
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(id))
    const loc = (name) => gl.getUniformLocation(id, name)
    gl.useProgram(id)
    gl.uniform1i(loc('size'), n)
    gl.uniform1i(loc('src'), 0)
    gl.uniform1i(loc('aux'), 1)
    return { id, phases: loc('phases'), motion: loc('motion') }
  }
  const shaders = Object.fromEntries(
    ['PREDICT', 'LIMITED', 'CORRECT', 'FINISH'].map((k) => [
      k,
      program(fragment.replace('#define MODE', '#define ' + k)),
    ]),
  )
  const targets = new Set()
  function field(data) {
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, n, n)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    const framebuffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('R32F framebuffer incomplete')
    const result = { tex, framebuffer }
    targets.add(result)
    if (data) upload(result, data)
    return result
  }
  function upload(dest, data) {
    if (!(data instanceof Float32Array) || data.length !== n * n) throw Error('Unexpected scalar field')
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, dest.tex)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RED, gl.FLOAT, data)
  }
  gl.disable(gl.DITHER)
  gl.disable(gl.BLEND)
  gl.disable(gl.DEPTH_TEST)
  const predicted = field()
  const corrected = field()
  function step(method, src, dest, index, count, motion = 'shear') {
    if (src === dest) throw Error('Input and output must differ')
    if (!['limited', 'bilinear', 'bfecc'].includes(method)) throw Error('Unknown method')
    if (!['shear', 'translation'].includes(motion)) throw Error('Unknown motion')
    const kind = motion === 'shear' ? 1 : 0
    const phase = (k) =>
      !kind ? k / count : k === 0 || k === count ? 0 : Math.sin((Math.PI * k) / count)
    const t0 = phase(index)
    const t1 = phase(index + 1)
    gl.viewport(0, 0, n, n)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, src.tex)
    function draw(pass, out, aux) {
      gl.useProgram(pass.id)
      gl.uniform1i(pass.motion, kind)
      gl.uniform2f(pass.phases, t0, t1)
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.framebuffer)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, aux?.tex ?? null)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    draw(shaders.PREDICT, method === 'bilinear' ? dest : predicted)
    if (method === 'limited') draw(shaders.LIMITED, dest, predicted)
    if (method === 'bfecc') {
      draw(shaders.CORRECT, corrected, predicted)
      draw(shaders.FINISH, dest, corrected)
    }
  }
  function read(src) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, src.framebuffer)
    const rgba = new Float32Array(4 * n * n)
    gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, rgba)
    if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('Failed to read the field')
    const scalar = new Float32Array(n * n)
    for (let i = 0; i < scalar.length; i++) scalar[i] = rgba[4 * i]
    return scalar
  }
  function dispose() {
    for (const p of Object.values(shaders)) gl.deleteProgram(p.id)
    for (const target of targets) {
      gl.deleteFramebuffer(target.framebuffer)
      gl.deleteTexture(target.tex)
    }
    targets.clear()
  }
  return { field, upload, read, step, dispose }
}
