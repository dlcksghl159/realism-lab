/**
 * Periodic scalar transport in a dedicated WebGL 2 context. MIT.
 * RG = displacement per update in texels (+right, +up). BA = multiplier, addend.
 * Call update(mode, source, forcing, target). The returned target.texture is R32F.
 * Raw GL pass. Owns framebuffer, program, vertex array, viewport, units 0..2 and
 * raster state on this context. Reset the renderer state before mixing with an engine.
 */
export function createAdvection(gl, width, height = width) {
  if (!gl?.getExtension('EXT_color_buffer_float')) throw Error('WebGL 2 float targets required')
  const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE)
  if (![width, height].every((n) => Number.isSafeInteger(n) && n >= 2 && n <= limit))
    throw RangeError('Invalid grid dimensions')
  const vertex = `#version 300 es
  void main(){
    vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(2.*corner-1.,0.,1.);
  }`
  const fragment = `#version 300 es
  #define PASS
  precision highp float;
  precision highp int;
  precision highp sampler2D;
  uniform ivec2 dims;
  uniform sampler2D src;
  uniform sampler2D aux;
  uniform sampler2D flow;
  out vec4 result;

  // Fractional offsets stay separate from large pixel indices. Near-stationary
  // samples must not mix a rounded donor index with an unrounded fraction.
  ivec4 cells(vec2 p){
    ivec2 base=ivec2(gl_FragCoord.xy)+ivec2(floor(p));
    ivec2 lo=ivec2(round(mod(vec2(base),vec2(dims))));
    if(lo.x==dims.x)lo.x=0;
    if(lo.y==dims.y)lo.y=0;
    ivec2 hi=lo+1;
    if(hi.x==dims.x)hi.x=0;
    if(hi.y==dims.y)hi.y=0;
    return ivec4(lo,hi);
  }
  vec4 neighbors(sampler2D image,vec2 p){
    ivec4 a=cells(p);
    return vec4(texelFetch(image,a.xy,0).x,texelFetch(image,a.zy,0).x,
                texelFetch(image,a.xw,0).x,texelFetch(image,a.zw,0).x);
  }
  float interp(vec4 values,vec2 p){
    vec2 t=fract(p);
    return mix(mix(values.x,values.y,t.x),mix(values.z,values.w,t.x),t.y);
  }
  vec2 motion(vec2 p){
    ivec4 a=cells(p);
    vec2 t=fract(p);
    return mix(mix(texelFetch(flow,a.xy,0).rg,texelFetch(flow,a.zy,0).rg,t.x),
               mix(texelFetch(flow,a.xw,0).rg,texelFetch(flow,a.zw,0).rg,t.x),t.y);
  }
  void main(){
    ivec2 ij=ivec2(gl_FragCoord.xy);
    vec4 f=texelFetch(flow,ij,0);
    float x;
    #if defined(REVERSE) || defined(REFINE)
      vec2 q=f.xy;
      #ifdef REFINE
        q=motion(q);
        q=motion(q);
      #endif
      float back=interp(neighbors(aux,q),q);
      float a=texelFetch(src,ij,0).x;
      x=a+.5*(a-back);
    #else
      vec2 q=-f.xy;
      vec4 donor=neighbors(src,q);
      #ifdef FINISH
        float raw=interp(neighbors(aux,q),q);
        float lo=min(min(donor.x,donor.y),min(donor.z,donor.w));
        float hi=max(max(donor.x,donor.y),max(donor.z,donor.w));
        x=clamp(raw,lo,hi);
      #else
        x=interp(donor,q);
      #endif
      #if defined(BASE) || defined(FINISH)
        x=f.z*x+f.w;
      #endif
    #endif
    result=vec4(x,0.,0.,1.);
  }`
  const programs = new Map(),
    fields = new Set(),
    vao = gl.createVertexArray()
  let closed = false
  function compile(pass) {
    const program = gl.createProgram()
    programs.set(pass, program)
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment.replace('#define PASS', '#define ' + pass)],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      const ok = gl.getShaderParameter(shader, gl.COMPILE_STATUS)
      if (ok) gl.attachShader(program, shader)
      const reason = ok ? '' : gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      if (!ok) throw Error('Advection shader failed for ' + pass + ' ' + reason)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    for (const [k, key] of ['src', 'aux', 'flow'].entries())
      gl.uniform1i(gl.getUniformLocation(program, key), k)
    gl.uniform2i(gl.getUniformLocation(program, 'dims'), width, height)
  }
  function allocate(channels, data) {
    if (closed) throw Error('Disposed solver')
    const texture = gl.createTexture()
    const framebuffer = gl.createFramebuffer()
    const field = Object.freeze({ width, height, channels, texture, framebuffer })
    fields.add(field)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texStorage2D(gl.TEXTURE_2D, 1, channels === 1 ? gl.R32F : gl.RGBA32F, width, height)
    for (const param of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, param, gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    const status=gl.checkFramebufferStatus(gl.FRAMEBUFFER)
    if (status !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('Invalid '+width+'x'+height+' float framebuffer, status '+status+', error '+gl.getError()+', lost '+gl.isContextLost())
    if (data !== undefined) upload(field, data)
    return field
  }
  function upload(f, data) {
    if (!fields.has(f) || !(data instanceof Float32Array) || data.length !== width * height * f.channels)
      throw TypeError('Expected matching Float32Array')
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, f.texture)
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      width,
      height,
      f.channels === 1 ? gl.RED : gl.RGBA,
      gl.FLOAT,
      data,
    )
  }
  function scalar(data) {
    return allocate(1, data)
  }
  function forcing(data) {
    return allocate(4, data)
  }
  function dispose() {
    if (closed) return
    closed = true
    for (const f of fields) {
      gl.deleteTexture(f.texture)
      gl.deleteFramebuffer(f.framebuffer)
    }
    for (const p of programs.values()) gl.deleteProgram(p)
    gl.deleteVertexArray(vao)
    fields.clear()
    programs.clear()
  }
  let estimate, corrected
  try {
    for (const key of ['BASE', 'PREDICT', 'REVERSE', 'REFINE', 'FINISH']) compile(key)
    estimate = scalar()
    corrected = scalar()
  } catch (e) {
    dispose()
    throw e
  }
  function update(method, source, flow, out) {
    if (!['bilinear', 'bfecc', 'inverse'].includes(method)) throw RangeError('Unknown advection method')
    if (
      source === out ||
      !fields.has(source) ||
      !fields.has(flow) ||
      !fields.has(out) ||
      source.channels !== 1 ||
      flow.channels !== 4 ||
      out.channels !== 1
    )
      throw TypeError(
        'Use different scalar input and output plus one RGBA forcing field from this solver',
      )
    gl.bindVertexArray(vao)
    gl.viewport(0, 0, width, height)
    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.DITHER)
    gl.disable(gl.SCISSOR_TEST)
    gl.disable(gl.CULL_FACE)
    gl.colorMask(true, true, true, true)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, source.texture)
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, flow.texture)
    gl.activeTexture(gl.TEXTURE1)
    function pass(program, target, secondary) {
      gl.bindTexture(gl.TEXTURE_2D, secondary?.texture ?? null)
      gl.useProgram(programs.get(program))
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (method === 'bilinear') pass('BASE', out)
    else {
      pass('PREDICT', estimate)
      pass(method === 'inverse' ? 'REFINE' : 'REVERSE', corrected, estimate)
      pass('FINISH', out, corrected)
    }
    return out
  }
  function read(f) {
    if (!fields.has(f) || f.channels !== 1) throw TypeError('Expected a scalar from this solver')
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.framebuffer)
    const rgba = new Float32Array(width * height * 4)
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, rgba)
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Advection readback failed')
    const data = new Float32Array(width * height)
    for (let k = 0; k < data.length; k++) data[k] = rgba[k * 4]
    return data
  }
  return { scalar, forcing, upload, update, read, dispose }
}
