import { rgb } from './paper.mjs'
import { stride, count, cutSails, trimSails } from './sails.mjs'
/** Share the camera basis and positive viewing depth with the study. */
import { focal, aspect, project } from './rig.mjs'
import background from './bay.frag'
import { coastline } from './hills.mjs'

const wide = `#version 300 es
out vec3 direction;
uniform vec3 right,up,forward;
uniform vec2 halfFrame;
void main(){
 vec2 clip=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 direction=forward+right*clip.x*halfFrame.x+up*clip.y*halfFrame.y;
 gl_Position=vec4(clip,1.,1.);
}`

const vertex = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 tint;
uniform vec3 right,up,forward,camera;
uniform vec2 halfFrame;
out vec3 dye;
out vec3 ray;
const float nearZ=.12;
const float farZ=5600.;
void main(){
 ray=point-camera;
 float depth=dot(ray,forward);
 vec2 xy=vec2(dot(ray,right),dot(ray,up))/halfFrame;
 gl_Position=vec4(xy,((farZ+nearZ)*depth-2.*nearZ*farZ)/(farZ-nearZ), depth);
 dye=tint;
}`

// One static sun map for the architecture. The horizon card is already painted.
const lightSpace = `
const vec3 sun=vec3(.2188,.13053,.96695);
const vec3 horizontal=vec3(.97534,0.,-.220697);
const vec3 vertical=vec3(-.028807,.991445,-.1273);
vec3 toSun(vec3 p){
 vec3 d=p-vec3(1.,0.,38.);
 return vec3(dot(horizontal,d)/77.,dot(vertical,d)/42.,-dot(sun,d)/105.);
}
`

function shadow(g, geom, count) {
  const program = g.createProgram()
  const code = [
    `#version 300 es
layout(location=0) in vec3 p;
${lightSpace}
void main(){gl_Position=vec4(toSun(p),1.);}`,
    `#version 300 es
precision highp float;
void main(){}`,
  ]
  for (let i = 0; i < 2; i++) {
    const sh = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER)
    g.shaderSource(sh, code[i])
    g.compileShader(sh)
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(sh))
    g.attachShader(program, sh)
    g.deleteShader(sh)
  }
  g.linkProgram(program)
  if (!g.getProgramParameter(program, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(program))
  const frame = g.createFramebuffer()
  const map = g.createTexture(),
    r = 2048
  g.bindFramebuffer(g.FRAMEBUFFER, frame)
  g.activeTexture(g.TEXTURE3)
  g.bindTexture(g.TEXTURE_2D, map)
  g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, r, r, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null)
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE)
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL)
  for (const key of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T])
    g.texParameteri(g.TEXTURE_2D, key, g.CLAMP_TO_EDGE)
  for (const key of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
    g.texParameteri(g.TEXTURE_2D, key, g.LINEAR)
  g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, map, 0)
  g.drawBuffers([g.NONE])
  g.readBuffer(g.NONE)
  if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw Error('No sun map')
  g.viewport(0, 0, r, r)
  g.clear(g.DEPTH_BUFFER_BIT)
  g.enable(g.DEPTH_TEST)
  g.enable(g.POLYGON_OFFSET_FILL)
  g.polygonOffset(1.35, 2)
  g.bindVertexArray(geom)
  g.useProgram(program)
  g.drawArrays(g.TRIANGLES, 0, count)
  g.disable(g.POLYGON_OFFSET_FILL)
  g.bindFramebuffer(g.FRAMEBUFFER, null)
  g.deleteProgram(program)
  g.deleteFramebuffer(frame)
  return map
}

const fragment = `#version 300 es
precision highp float;
in vec3 dye;
in vec3 ray;
uniform vec3 camera;
uniform highp sampler2DShadow illumination;
${lightSpace}
out vec4 color;
void main(){
 float dist=length(ray);
 vec3 view=ray/dist;
 float sep=length(view-vec3(.2188,.13053,.9669));
 float sunlit=exp(-4.6*sep);
 vec3 c=dye;
 vec3 world=ray+camera;
 vec3 uv=toSun(world);
 float ll=1.-smoothstep(.85,.99,max(max(abs(uv.x),abs(uv.y)),abs(uv.z)));
 ll*=1.-smoothstep(84.,110.,dist);
 if(ll>0.) {
   vec3 n=normalize(cross(dFdx(ray),dFdy(ray)));
   n*=sign(-dot(n,view));
   float lit=max(0.,dot(n,sun));
   vec3 taps=.5+.5*uv;
   taps.z-=.00046+(1.-lit)*.00016;
   float v=texture(illumination,taps);
   vec3 warm=vec3(1.,.74,.375);
   vec3 lamplit=dye*(.62+.23*max(0.,n.y))*vec3(.95,.95,1.20)+vec3(.036,.026,.066);
   float shine=smoothstep(.70,1.,dye.r)*smoothstep(.54,.95,dye.g);
   lamplit=mix(lamplit,dye,shine);
   lamplit+=warm*(.23*pow(lit,.39)+.28*lit)*v*(vec3(.56)+dye*.65);
   c=mix(c,lamplit,ll);
 }
 float mist=1.-exp(-dist*.00268);
 vec3 air=mix(vec3(.58,.586,.76),vec3(1.,.726,.55),sunlit);
 c=mix(c,air,mist*.69);
 c+=vec3(.97,.58,.32)*sunlit*min(.29,dist*.0012);
 float speckle = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))) - .5;
 color=vec4(c+speckle*.015,1.);
}`

function program(g, vs, fs) {
  const p = g.createProgram()
  for (const [type, code] of [
    [g.VERTEX_SHADER, vs],
    [g.FRAGMENT_SHADER, fs],
  ]) {
    const s = g.createShader(type)
    g.shaderSource(s, code)
    g.compileShader(s)
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s))
    g.attachShader(p, s)
    g.deleteShader(s)
  }
  g.linkProgram(p)
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p))
  const loc = (k) => g.getUniformLocation(p, k)
  const uniforms = Object.fromEntries(
    [
      'camera',
      'right',
      'up',
      'forward',
      'halfFrame',
      'seconds',
      'size',
      'printSky',
      'rain',
      'harbor',
      'illumination',
      'sails',
      'matte',
    ].map((k) => [k, loc(k)]),
  )
  g.useProgram(p)
  g.uniform2f(uniforms.halfFrame, 0.5 / focal, 0.5 / (focal * aspect))
  g.uniform1i(uniforms.printSky, 0)
  g.uniform1i(uniforms.rain, 1)
  g.uniform1i(uniforms.harbor, 2)
  g.uniform1i(uniforms.illumination, 3)
  g.uniform1i(uniforms.sails, 4)
  return (view, seconds, matte = false) => {
    g.useProgram(p)
    g.uniform3fv(uniforms.camera, view.eye)
    g.uniform3fv(uniforms.right, view.right)
    g.uniform3fv(uniforms.up, view.up)
    g.uniform3fv(uniforms.forward, view.forward)
    g.uniform2f(uniforms.size, g.drawingBufferWidth, g.drawingBufferHeight)
    g.uniform1f(uniforms.seconds, seconds)
    g.uniform1i(uniforms.matte, matte ? 1 : 0)
  }
}

function texture(g, index, image) {
  g.activeTexture(g.TEXTURE0 + index)
  g.bindTexture(g.TEXTURE_2D, g.createTexture())
  const mode = index === 1 ? g.REPEAT : g.CLAMP_TO_EDGE
  for (const dir of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, dir, mode)
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
  if (image) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, image)
  else {
    const blob = new Uint8Array(256 * 256)
    let x = 104
    for (let i = 0; i < blob.length; i++) {
      x = (Math.imul(1664525, x) + 1013904223) >>> 0
      blob[i] = x >>> 24
    }
    g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 256, 0, g.RED, g.UNSIGNED_BYTE, blob)
  }
  g.generateMipmap(g.TEXTURE_2D)
}

// Reflection uses the actual town. A thinner texture is enough after wave distortion.
function mirror(g) {
  const buffer = g.createFramebuffer()
  g.bindFramebuffer(g.FRAMEBUFFER, buffer)
  const image = g.createTexture(),
    plane = g.createRenderbuffer()
  g.activeTexture(g.TEXTURE2)
  g.bindTexture(g.TEXTURE_2D, image)
  const w = 800,
    h = 450
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
  for (const dir of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T])
    g.texParameteri(g.TEXTURE_2D, dir, g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
  g.bindRenderbuffer(g.RENDERBUFFER, plane)
  g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, w, h)
  g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, image, 0)
  g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, plane)
  if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw Error('No reflection')
  g.bindFramebuffer(g.FRAMEBUFFER, null)
  const flip = ([x, y, z]) => [x, -y, z]
  return (view, draw) => {
    g.bindFramebuffer(g.FRAMEBUFFER, buffer)
    g.viewport(0, 0, w, h)
    g.clearColor(0, 0, 0, 0)
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
    const eye = flip(view.eye)
    eye[1] -= 32
    draw({ eye, right: flip(view.right), up: flip(view.up), forward: flip(view.forward) })
    g.bindFramebuffer(g.FRAMEBUFFER, null)
  }
}

const kiteVertex = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec2 tex;
layout(location=2) in float id;
layout(location=3) in float pigment;
uniform vec3 right,up,forward,camera;
uniform vec2 halfFrame;
out vec2 uv;
flat out float tag;
out float tone;
const float nearZ=.12;
const float farZ=5600.;
void main(){
 vec3 ray=point-camera;
 float depth=dot(ray,forward);
 vec2 xy=vec2(dot(ray,right),dot(ray,up))/halfFrame;
 gl_Position=vec4(xy,((farZ+nearZ)*depth-2.*nearZ*farZ)/(farZ-nearZ),depth);
 uv=tex;
 tag=id;
 tone=pigment;
}`
const kiteFragment = `#version 300 es
precision highp float;
in vec2 uv;
flat in float tag;
in float tone;
uniform sampler2D sails;
uniform bool matte;
out vec4 color;
void main(){
 vec4 ink=texture(sails,uv);
 if(ink.a<.5)discard;
 color=matte?vec4(tag*.2,0.,0.,1.):vec4(ink.rgb*tone,1.);
}`

function array(g, lengths, points) {
  const vao = g.createVertexArray(),
    buffer = g.createBuffer()
  const stride = lengths.reduce((a, b) => a + b, 0)
  g.bindVertexArray(vao)
  g.bindBuffer(g.ARRAY_BUFFER, buffer)
  let offset = 0
  for (const [i, n] of lengths.entries()) {
    g.enableVertexAttribArray(i)
    g.vertexAttribPointer(i, n, g.FLOAT, false, 4 * stride, 4 * offset)
    offset += n
  }
  if (points) g.bufferData(g.ARRAY_BUFFER, points, g.STATIC_DRAW)
  let length = points ? points.length / stride : 0
  return {
    vao,
    get length() {
      return length
    },
    load(values) {
      g.bindBuffer(g.ARRAY_BUFFER, buffer)
      g.bufferData(g.ARRAY_BUFFER, values, g.STREAM_DRAW)
      length = values.length / stride
    },
    draw(start = 0, n = length) {
      g.bindVertexArray(vao)
      g.drawArrays(g.TRIANGLES, start, n)
    },
  }
}

function silks() {
  const data = new Float32Array(18 * 4 * 2 * (24 + 2 * 36 * 3))
  let head = 0
  const vertex = (p, tint) => {
    const col = rgb(tint)
    for (let i = 0; i < 3; i++) data[head++] = p[i]
    for (let i = 0; i < 3; i++) data[head++] = col[i]
  }
  const mesh = {
    quad(a, b, c, d, w, x = w, y = w, z = w) {
      vertex(a, w)
      vertex(b, x)
      vertex(c, y)
      vertex(c, y)
      vertex(d, z)
      vertex(a, w)
    },
  }
  return (flight, frame) => {
    head = 0
    trimSails(mesh, flight, frame)
    if (head > data.length) throw Error('Ribbon capacity')
    return data.subarray(0, head)
  }
}

export function seascape(canvas, image, atlas, { full = true, inspect = false } = {}) {
  const g = canvas.getContext('webgl2', {
    alpha: false,
    antialias: !inspect,
    preserveDrawingBuffer: true,
  })
  if (!g || g.getParameter(g.MAX_TEXTURE_SIZE) < image.naturalWidth) return null
  const clear = program(g, wide, background),
    solid = program(g, vertex, fragment),
    paper = program(g, kiteVertex, kiteFragment)
  texture(g, 0, image)
  texture(g, 1)
  texture(g, 4, atlas)
  const reflection = mirror(g)
  const geom = array(g, [3, 3], coastline(full))
  const other = inspect ? array(g, [3, 3], coastline(!full)) : null
  const silk = array(g, [3, 3]),
    sails = array(g, [3, 2, 1, 1])
  const stream = silks(),
    bodies = new Float32Array(stride * count * 4)
  let sunlight = shadow(g, geom.vao, geom.length)
  if (g.getError() !== g.NO_ERROR) throw Error('Bay could not load')
  function prepare(frame, flight) {
    sails.load(cutSails(flight, frame, bodies))
  }
  return {
    get triangles() {
      return geom.length / 3
    },
    canopy(long) {
      if (full === long) return
      if (inspect) throw Error('Use the paired masks during inspection')
      geom.load(coastline(long))
      g.deleteTexture(sunlight)
      sunlight = shadow(g, geom.vao, geom.length)
      full = long
    },
    draw(frame, flight) {
      const { view, t } = frame
      g.enable(g.DEPTH_TEST)
      reflection(view, (v) => {
        solid(v, t)
        geom.draw()
      })
      g.viewport(0, 0, g.drawingBufferWidth, g.drawingBufferHeight)
      g.clear(g.DEPTH_BUFFER_BIT)
      g.disable(g.DEPTH_TEST)
      clear(view, t)
      g.bindVertexArray(null)
      g.drawArrays(g.TRIANGLES, 0, 3)
      g.enable(g.DEPTH_TEST)
      solid(view, t)
      geom.draw()
      silk.load(stream(flight, frame))
      silk.draw()
      paper(view, t)
      prepare(frame, flight)
      sails.draw()
    },
    extended(frame, flight) {
      const w = g.drawingBufferWidth,
        h = g.drawingBufferHeight
      if (!inspect || w !== 2880 || h !== 1620 || g.getContextAttributes().antialias)
        throw Error('Expected a 3×3 single-sample canvas')
      const pixels = new Uint8Array(w * h * 4)
      const { view, t } = frame
      const wide = { ...view, right: view.right.map((x) => x / 3), up: view.up.map((x) => x / 3) }
      prepare(frame, flight)
      for (let i = 0; i < bodies.length; i += stride) {
        const p = project(wide, bodies.subarray(i, i + 3))
        if (!p || p.x < 0.01 || p.x > 0.99 || p.y < 0.01 || p.y > 0.99)
          throw Error('Body might be clipped')
      }
      g.viewport(0, 0, w, h)
      g.clearColor(0, 0, 0, 1)
      g.disable(g.DITHER)
      g.enable(g.DEPTH_TEST)
      paper(wide, t, true)
      const counts = []
      for (let i = 0; i < 4; i++) {
        g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
        sails.draw(i * count, count)
        g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, pixels)
        let all = 0,
          inside = 0
        for (let j = 0; j < pixels.length; j += 4) {
          if (pixels[j] === 0) continue
          const y = Math.floor(j / (4 * w)),
            x = j / 4 - y * w
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) throw Error('Body on border')
          all++
          if (x >= 960 && x < 1920 && y >= 540 && y < 1080) inside++
        }
        if (all === 0 || g.getError() !== g.NO_ERROR) throw Error('Could not render the full body')
        counts.push([all, inside])
      }
      g.enable(g.DITHER)
      return counts
    },
    masks(frame, flight) {
      if (!inspect || g.getContextAttributes().antialias)
        throw Error('Request a single-sample study buffer')
      const { view, t } = frame
      const w = g.drawingBufferWidth,
        h = g.drawingBufferHeight
      const pixels = new Uint8Array(w * h * 4)
      g.disable(g.DITHER)
      g.enable(g.DEPTH_TEST)
      g.viewport(0, 0, w, h)
      g.clearColor(0, 0, 0, 1)
      prepare(frame, flight)
      const capture = (scenery, i = -1) => {
        g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
        if (scenery) {
          g.colorMask(false, false, false, false)
          solid(view, t)
          scenery.draw()
          g.colorMask(true, true, true, true)
        }
        paper(view, t, true)
        if (i < 0) sails.draw()
        else sails.draw(i * count, count)
        g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, pixels)
        const bins = [0, 0, 0, 0, 0]
        for (let j = 0; j < pixels.length; j += 4) bins[pixels[j] / 51]++
        if (g.getError() !== g.NO_ERROR || bins.reduce((a, b) => a + b, 0) !== w * h)
          throw Error('Invalid owner')
        return bins.slice(1)
      }
      const alone = [0, 1, 2, 3].map((i) => capture(null, i)[i])
      const bodies = capture(null)
      const long = capture(full ? geom : other)
      const short = capture(full ? other : geom)
      g.enable(g.DITHER)
      return { alone, bodies, long, short }
    },
  }
}
