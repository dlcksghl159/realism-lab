import { axes, xyz, lens, unit, cross, add, matrix, random } from './space.mjs'
import { buoy, pennant } from './buoy.mjs'
import { coast, birds } from './coast.mjs'
import uniforms from './uniforms.glsl'
import air from './atmosphere.glsl'
import film from './film.glsl'
import sky from './sky.glsl'
import modelVertex from './body.vert.glsl'
import modelPixel from './body.frag.glsl'
import seaVertex from './water.vert.glsl'
import seaPixel from './water.frag.glsl'

const quad = `out vec2 uv;
void main(){
 uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(uv,1.,1.);
}`
const depth = `in vec2 uvV;
flat in int typeV;
void main(){if(outsideTail(typeV,uvV))discard;}`
export function seaGrid(density = 64) {
  // Keep the small cells in place as the lens moves. Expand the last few
  // bands slowly so the short waves do not visibly change under a static eye.
  const steps = Array.from({ length: 2 * density + 1 }, (_, i) => i / density)
  let x = 2
  while (x < 141) {
    x += Math.min(7, (1 + (x - 2) * 2.58) / density)
    steps.push(x)
  }
  const axis = [
    ...steps
      .slice(1)
      .reverse()
      .map((n) => -n),
    ...steps,
  ]
  const w = axis.length,
    h = axis.length
  const vertices = new Float32Array(w * h * 3),
    indices = new Uint32Array((w - 1) * (h - 1) * 6)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i
      vertices[k * 3] = axis[i]
      vertices[k * 3 + 2] = axis[j]
      if (i && j)
        indices.set([k - w - 1, k - 1, k, k - w - 1, k, k - w], 6 * ((h - j - 1) * (w - 1) + i - 1))
    }
  return { vertices, indices }
}
export function makeProgram(gl, vs, fs, capture = null) {
  const make = (type, src) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, '#version 300 es\n' + uniforms + '\n' + src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      throw Error(message)
    }
    return shader
  }
  const a = make(gl.VERTEX_SHADER, vs),
    b = make(gl.FRAGMENT_SHADER, fs)
  const h = gl.createProgram()
  gl.attachShader(h, a)
  gl.attachShader(h, b)
  if (capture) gl.transformFeedbackVaryings(h, capture, gl.INTERLEAVED_ATTRIBS)
  gl.linkProgram(h)
  gl.deleteShader(a)
  gl.deleteShader(b)
  if (!gl.getProgramParameter(h, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(h))
  const ids = new Map()
  const id = (n) => {
    if (!ids.has(n)) ids.set(n, gl.getUniformLocation(h, n))
    return ids.get(n)
  }
  const sun = unit([0.029, 0.107, -1]),
    lx = unit(cross(axes.y, sun)),
    ly = cross(sun, lx)
  const vec = (k, v) => gl.uniform3fv(id(k), v)
  const transform = (pose) => gl.uniformMatrix4fv(id('model'), false, matrix(pose))
  function start(cam, scene, pass = 0) {
    gl.useProgram(h)
    gl.uniform1i(id('frame'), 3)
    gl.uniform2f(id('aperture'), 0.0061, 0)
    gl.uniform1i(id('seeds'), 0)
    gl.uniform1i(id('reflection'), 1)
    gl.uniform1i(id('shadowMap'), 2)
    gl.uniform1i(id('pass'), pass)
    gl.uniform1f(id('time'), scene.t)
    gl.uniform2f(id('extent'), cam.sx, cam.sy)
    vec('rightAxis', cam.x)
    vec('upAxis', cam.y)
    vec('viewZ', cam.z)
    vec('eye', cam.p)
    vec('core', scene.body.p)
    vec('lensCenter', xyz(scene.body, [0, 1.142, 0]))
    vec('sun', sun)
    vec('lightX', lx)
    vec('lightY', ly)
    vec('origin', add(scene.body.p, [0, 0.63, 0]))
    if (id('waves[0]') !== null) {
      const waves = scene.sea.waves
      for (let j = 0; j < 3; j++) {
        const w = waves[j]
        gl.uniform4fv(
          id('waves[' + j + ']'),
          w ? [w.k, w.amplitude, w.steepness, w.phase - w.omega * scene.t] : [1, 0, 0, 0],
        )
        gl.uniform2fv(id('directions[' + j + ']'), w ? [w.dx, w.dz] : [1, 0])
      }
    }
  }
  return { start, transform, destroy: () => gl.deleteProgram(h) }
}

export function geometry(gl, shape, isSurface = false) {
  const vao = gl.createVertexArray(),
    v = gl.createBuffer(),
    e = gl.createBuffer()
  let count = 0
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, v)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e)
  const layout = isSurface ? [3] : [3, 3, 3, 1, 2]
  let stride = layout.reduce((a, b) => a + b) * 4,
    offset = 0
  layout.forEach((size, i) => {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, offset)
    offset += 4 * size
  })
  const upload = (data, usage = gl.DYNAMIC_DRAW) => {
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, v)
    gl.bufferData(gl.ARRAY_BUFFER, data.vertices, usage)
    if (count !== data.indices.length) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, usage)
    count = data.indices.length
    gl.bindVertexArray(null)
  }
  if (shape) upload(shape, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  return {
    upload,
    draw() {
      gl.bindVertexArray(vao)
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0)
    },
    destroy() {
      gl.deleteBuffer(v)
      gl.deleteBuffer(e)
      gl.deleteVertexArray(vao)
    },
  }
}
function texture(gl, filter, wrap) {
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
  return t
}
function buffer(gl, w, h, isShadow) {
  const t = texture(gl, isShadow ? gl.NEAREST : gl.LINEAR, gl.CLAMP_TO_EDGE)
  const f = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, f)
  let rb
  if (isShadow) {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT24,
      w,
      h,
      0,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
    )
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0)
    gl.drawBuffers([gl.NONE])
    gl.readBuffer(gl.NONE)
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    rb = gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb)
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Incomplete depth or reflection target')
  gl.bindTexture(gl.TEXTURE_2D, null)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  return {
    w,
    h,
    t,
    blit() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null)
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    },
    bind() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f)
      gl.viewport(0, 0, w, h)
    },
    destroy() {
      gl.deleteFramebuffer(f)
      gl.deleteTexture(t)
      if (rb) gl.deleteRenderbuffer(rb)
    },
  }
}
function filmTarget(gl, w, h, samples) {
  const capture = buffer(gl, w, h, false)
  gl.bindTexture(gl.TEXTURE_2D, capture.t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.bindTexture(gl.TEXTURE_2D, null)
  if (!samples) return { ...capture, resolve() {} }
  const fb = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  const layers = [gl.RGBA8, gl.DEPTH_COMPONENT24].map((fmt, i) => {
    const obj = gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER, obj)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, fmt, w, h)
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
      gl.RENDERBUFFER,
      obj,
    )
    return obj
  })
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Unavailable multisample target')
  return {
    ...capture,
    bind() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
      gl.viewport(0, 0, w, h)
    },
    resolve() {
      capture.bind()
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb)
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST)
    },
    destroy() {
      capture.destroy()
      for (const obj of layers) gl.deleteRenderbuffer(obj)
      gl.deleteFramebuffer(fb)
    },
  }
}
export const full = {
  density: 64,
  detail: 1,
  shadow: 1024,
  mirror: 0.56,
  lens: 17,
  samples: 4,
  quick: false,
}
export const small = {
  density: 15,
  detail: 0.47,
  shadow: 0,
  mirror: 0,
  lens: 0,
  samples: 0,
  quick: true,
}
export function renderer(canvas, quality = 1, casterFragment = depth) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('This view uses WebGL 2')
  const opt = quality === 0 ? small : { ...full, ...(typeof quality === 'object' ? quality : {}) }
  const shade =
    (opt.quick ? '#define ECONOMY\n' : '') +
    (opt.shadow ? '' : '#define SIMPLE_SHADOW\n') +
    (opt.mirror ? '' : '#define SIMPLE_REFLECTION\n') +
    air
  const finish =
    opt.lens || opt.glow
      ? makeProgram(
          gl,
          quad,
          '#define TAPS ' + opt.lens + '\n' + (opt.axial ? '#define AXIAL\n' : '') + film,
        )
      : null
  const bg = makeProgram(gl, quad, shade + sky),
    object = makeProgram(gl, modelVertex, shade + modelPixel)
  const caster = opt.shadow ? makeProgram(gl, modelVertex, casterFragment) : null,
    surface = makeProgram(gl, seaVertex, shade + seaPixel)
  const vessel = geometry(gl, buoy(opt.detail)),
    island = geometry(gl, coast(opt.detail)),
    strip = geometry(gl),
    flock = geometry(gl)
  const ocean = geometry(gl, seaGrid(opt.density), true)
  const shadow = opt.shadow ? buffer(gl, opt.shadow, opt.shadow, true) : null
  const noise = texture(gl, gl.LINEAR, gl.REPEAT)
  const randomValue = random(73959)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RG8,
    256,
    256,
    0,
    gl.RG,
    gl.UNSIGNED_BYTE,
    Uint8Array.from({ length: 256 * 256 * 2 }, () => Math.floor(randomValue() * 256)),
  )
  gl.clearColor(0, 0, 0, 0)
  gl.enable(gl.DEPTH_TEST)
  const samples = Math.min(opt.samples, gl.getParameter(gl.MAX_SAMPLES))
  let screen, reflected
  const slot = (id, obj) => {
    gl.activeTexture(gl.TEXTURE0 + id)
    gl.bindTexture(gl.TEXTURE_2D, obj)
  }
  function draw(scene, controls = {}) {
    if (gl.isContextLost()) return
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight
    const cam = lens(w, h, scene.camera, controls)
    const wd = Math.max(1, Math.round(w * opt.mirror)),
      ht = Math.max(1, Math.round(h * opt.mirror))
    if (opt.mirror && (!reflected || reflected.w !== wd || reflected.h !== ht)) {
      if (reflected) reflected.destroy()
      reflected = buffer(gl, wd, ht, false)
    }
    if ((finish || samples) && (!screen || screen.w !== w || screen.h !== h)) {
      screen?.destroy()
      screen = filmTarget(gl, w, h, samples)
    }
    strip.upload(pennant(scene.ribbon, scene.t))
    flock.upload(birds(scene.t))
    const objects = (shader, pass) => {
      shader.start(cam, scene, pass)
      shader.transform(scene.body)
      vessel.draw()
      shader.transform(axes)
      strip.draw()
      if (pass !== 1) {
        island.draw()
        if (!pass) flock.draw()
      }
    }
    slot(0, noise)
    slot(1, null)
    slot(2, null)
    slot(3, null)
    if (shadow) {
      shadow.bind()
      gl.clear(gl.DEPTH_BUFFER_BIT)
      objects(caster, 1)
      slot(2, shadow.t)
    }
    if (reflected) {
      reflected.bind()
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      objects(object, 2)
      slot(1, reflected.t)
    }
    if (screen) screen.bind()
    else gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    objects(object, 0)
    surface.start(cam, scene)
    ocean.draw()
    gl.bindVertexArray(null)
    gl.depthFunc(gl.LEQUAL)
    bg.start(cam, scene)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.depthFunc(gl.LESS)
    if (!screen) return cam
    screen.resolve()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    if (!finish) {
      screen.blit()
      return cam
    }
    slot(3, screen.t)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.bindVertexArray(null)
    gl.disable(gl.DEPTH_TEST)
    finish.start(cam, scene)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.DEPTH_TEST)
    return cam
  }
  function destroy() {
    for (const a of [
      screen,
      finish,
      reflected,
      shadow,
      ocean,
      vessel,
      island,
      strip,
      flock,
      bg,
      object,
      caster,
      surface,
    ])
      a?.destroy()
    gl.deleteTexture(noise)
  }
  return { draw, destroy, gl }
}
