/** Runs inside a WebGL2 context. RGBA8UI, depth, no colour conversion or filtering. */
export function makePass(canvas, stage) {
  const { width: W, height: H, layers, focal } = stage
  const g = canvas.getContext('webgl2', { antialias: false })
  if (!g) throw Error('WebGL2 unavailable')
  const shader = (type, text) => {
    const s = g.createShader(type)
    g.shaderSource(s, text)
    g.compileShader(s)
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s))
    return s
  }
  const v = shader(
    g.VERTEX_SHADER,
    `#version 300 es
 uniform vec2 eye;
 uniform vec2 scale;
 uniform float depth;
 uniform vec4 box;
 out vec2 plane;
 void main(){
   vec2 corner=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);
   plane=mix(box.xy,box.zw,corner);
   // Perspective projection with +Z forward and near 1, far 17
   gl_Position=vec4((plane-eye)*scale,1.125*depth-2.125,depth);
 }`,
  )
  const f = shader(
    g.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 precision highp int;
 in vec2 plane;
 uniform vec4 opening[4];
 uniform uint id;
 layout(location=0) out uvec4 data;
 void main(){
    for(int j=0;j<4;j++){
      vec4 q=opening[j];
      if (all(greaterThanEqual(plane,q.xy))&&all(lessThan(plane,q.zw)))discard;
    }
    data=uvec4(id,0u,0u,255u);
 }`,
  )
  const program = g.createProgram()
  g.attachShader(program, v)
  g.attachShader(program, f)
  g.linkProgram(program)
  if (!g.getProgramParameter(program, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(program))
  g.useProgram(program)
  const loc = (k) => g.getUniformLocation(program, k)
  const eye = loc('eye'),
    box = loc('box'),
    depth = loc('depth'),
    opening = loc('opening[0]'),
    id = loc('id')
  g.uniform2f(loc('scale'), (focal * 2) / W, (focal * 2) / H)
  g.disable(g.BLEND)
  g.disable(g.DITHER)
  g.enable(g.DEPTH_TEST)
  g.depthFunc(g.LESS)
  const fb = g.createFramebuffer()
  g.bindFramebuffer(g.FRAMEBUFFER, fb)
  const color = g.createRenderbuffer(),
    z = g.createRenderbuffer()
  function attach(renderbuffer, format, attachment) {
    g.bindRenderbuffer(g.RENDERBUFFER, renderbuffer)
    g.renderbufferStorage(g.RENDERBUFFER, format, W, H)
    g.framebufferRenderbuffer(g.FRAMEBUFFER, attachment, g.RENDERBUFFER, renderbuffer)
  }
  attach(color, g.RGBA8UI, g.COLOR_ATTACHMENT0)
  attach(z, g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT)
  if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw Error('Bad FBO')
  const reversed = [...layers].reverse()
  function capture(w, h, cam, backwards = false) {
    g.viewport(0, 0, w, h)
    g.uniform2f(eye, cam.x, cam.y)
    g.clearBufferuiv(g.COLOR, 0, new Uint32Array([0, 0, 0, 0]))
    g.clear(g.DEPTH_BUFFER_BIT)
    for (const layer of backwards ? reversed : layers) {
      g.uniform1f(depth, layer.depth)
      g.uniform4fv(box, layer.box)
      g.uniform1ui(id, layer.id === -1 ? 255 : layer.id)
      const holes = new Float32Array(16)
      holes.set(layer.holes.flat())
      g.uniform4fv(opening, holes)
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
    }
    const px = new Uint8Array(w * h * 4)
    g.readPixels(0, 0, w, h, g.RGBA_INTEGER, g.UNSIGNED_BYTE, px)
    if (g.getError() !== g.NO_ERROR) throw Error('Read failed')
    const r = new Int32Array(w * h)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const value = px[((h - 1 - j) * w + i) * 4]
        r[j * w + i] = value === 255 ? -1 : value
      }
    return r
  }
  function release() {
    g.deleteFramebuffer(fb)
    g.deleteRenderbuffer(color)
    g.deleteRenderbuffer(z)
    g.deleteProgram(program)
    g.deleteShader(v)
    g.deleteShader(f)
  }
  return { capture, release }
}
