import { PerspectiveCamera, Vector3, Matrix4 } from 'three'
import { clippedWedges, warningTriangles } from '../../skills/realism-lab/scripts/footprint.mjs'
import { chart, solids, barriers, eye, cone, iris, degrees } from '../../web/moon/dial.js'
import footprint from '../../web/moon/warning.glsl'

const views = [
  [512, 344, [0, 83, 0.5], [0, 0, 0], 46],
  [544, 360, [13, 46, 53], [0, 0, -3], 48],
  [301, 543, [-19, 31, 33], [-18, 0, 2], 57],
]

function ray(x, z, dx, dz) {
  let first = Infinity
  for (const [l, b, r, t] of solids) {
    if ((!dx && (x <= l || x >= r)) || (!dz && (z <= b || z >= t))) continue
    const a = dx ? (l - x) / dx : -Infinity,
      aa = dx ? (r - x) / dx : Infinity
    const c = dz ? (b - z) / dz : -Infinity,
      cc = dz ? (t - z) / dz : Infinity
    const near = Math.max(Math.min(a, aa), Math.min(c, cc))
    if (near > 0 && near < Math.min(Math.max(a, aa), Math.max(c, cc))) first = Math.min(first, near)
  }
  return first
}

function fan(s, n) {
  const origin = [s.x, s.z]
  const vertices = []
  let last = null
  for (let i = 0; i <= n; i++) {
    const a = s.angle + degrees * s.spread * ((2 * i) / n - 1)
    const x = Math.sin(a),
      z = -Math.cos(a)
    const r = Math.min(s.reach, ray(s.x, s.z, x, z))
    const p = [s.x + x * r, s.z + z * r]
    if (i) vertices.push(origin, p, last)
    last = p
  }
  return vertices
}

function points(width, height, cam) {
  const include = []
  const p = new Vector3()
  const [l, b, r, t] = chart.rim
  const excluded = [...solids, ...barriers]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      p.set(((x + 0.5) / width) * 2 - 1, ((y + 0.5) / height) * 2 - 1, 0.5).unproject(cam)
      p.sub(cam.position)
      if (p.y >= 0) continue
      p.multiplyScalar(-cam.position.y / p.y).add(cam.position)
      if (p.x <= l || p.x >= r || p.z <= b || p.z >= t) continue
      if (excluded.some(([a, c, d, e]) => a <= p.x && p.x <= d && c <= p.z && p.z <= e)) continue
      include.push({ id: y * width + x, x: p.x, z: p.z })
    }
  return include
}

function eligible(s, points, mask) {
  mask.fill(-1)
  let lit = 0
  for (const p of points) {
    mask[p.id] = Number(cone(s, p.x, p.z))
    lit += mask[p.id]
  }
  return lit
}

function compare(pixels, mask, w, h, channel) {
  const misses = [],
    extra = [],
    inside = []
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] < 0) continue
    const v = pixels[i * 4 + channel]
    if (v !== 0 && v !== 255) throw Error('Nonbinary readback')
    if (mask[i] === (v ? 1 : 0)) continue
    if (mask[i]) misses.push(i)
    else extra.push(i)
    if (!i || i % w === 0 || i % w === w - 1 || i < w || i >= w * (h - 1)) continue
    let ok = true
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) if (mask[i] !== mask[i + u + v * w]) ok = false
    if (ok) inside.push(i)
  }
  return { misses, extra, inside }
}

function shader(gl, kind, src) {
  const shader = gl.createShader(kind)
  gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
  return shader
}

function painter(gl) {
  const vertex = shader(
    gl,
    gl.VERTEX_SHADER,
    `
  in vec2 xz;
  uniform mat4 clip;
  out vec2 world;
  void main(){
    world=xz;
    gl_Position=clip*vec4(xz.x,0.,xz.y,1.);
  }`,
  )
  const fragment = shader(
    gl,
    gl.FRAGMENT_SHADER,
    '#define COVERS ' +
      solids.length +
      '\n' +
      `
  uniform vec4 birds[2];
  uniform vec4 theatre[2];
  uniform vec4 obstacles[COVERS];
  uniform int mode;
  in vec2 world;
  out vec4 pixel;
  const float seconds=0.;
  float lineAt(float x,float a,float b,float c){return 0.;}
 ` +
      footprint +
      `
  void main(){
    vec2 readings;
    if(mode==2){
      warning(world,.001,readings);
      pixel=vec4(readings,0.,1.);
    } else {
      if(mode==1&&length(world-birds[0].xy)>theatre[0].x)discard;
      pixel=vec4(1.);
    }
  }`,
  )
  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.bindAttribLocation(program, 0, 'xz')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.disable(gl.DITHER)
  const stream = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, stream)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)
  const loc = (k) => gl.getUniformLocation(program, k)
  gl.uniform4fv(loc('obstacles[0]'), new Float32Array(solids.flat()))
  const clip = loc('clip'),
    birds = loc('birds[0]'),
    theatre = loc('theatre[0]'),
    mode = loc('mode')
  return (matrix, s, vertices, method, w, h, pixels) => {
    gl.viewport(0, 0, w, h)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniformMatrix4fv(clip, false, matrix)
    gl.uniform4fv(birds, [s.x, s.z, s.fx, s.fz, 0, 0, 0, 0])
    gl.uniform4fv(theatre, [s.reach, s.cosine, 0, 1, 0, 0, 0, 0])
    gl.uniform1i(mode, method)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices.flat()), gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    if (gl.getError() !== gl.NO_ERROR || gl.isContextLost()) throw Error('Readback failed')
  }
}

function unjoined(parameters) {
  const vertices = []
  for (const wedge of clippedWedges(parameters)) {
    for (let k = 2; k < wedge.length; k++)
      vertices.push(wedge[0].slice(), wedge[k - 1].slice(), wedge[k].slice())
  }
  return vertices
}

window.readFootprints = (seams = false) => {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
  })
  if (!gl) throw Error('WebGL 2 required')
  const paint = painter(gl)
  const sheet = [
    [-48, -34],
    [-48, 34],
    [48, 34],
    [-48, -34],
    [48, 34],
    [48, -34],
  ]
  const trials = []
  for (const [w, h, eyePos, aim, fov] of views) {
    canvas.width = w
    canvas.height = h
    if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) throw Error('Wrong drawing buffer')
    const cam = new PerspectiveCamera(fov, w / h, 0.12, 310)
    cam.position.fromArray(eyePos)
    cam.lookAt(...aim)
    cam.updateMatrixWorld()
    const clip = new Float32Array(
      new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements,
    )
    const positions = points(w, h, cam)
    const reference = new Int8Array(w * h)
    const pixels = new Uint8Array(w * h * 4)
    for (const info of chart.eyes)
      for (let yaw = 5; yaw < 360; yaw += seams ? 10 : 20) {
        const s = iris(eye(info, 162), yaw * degrees)
        const positive = eligible(s, positions, reference)
        const options = {
          origin: [s.x, s.z],
          forward: [s.fx, s.fz],
          halfAngle: s.spread * degrees,
          range: s.reach,
          boxes: solids,
        }
        const row = { w, h, who: s.name, yaw, n: positions.length, positive }
        for (const [id, vertices, mode] of [
          ...(seams
            ? [['joined', warningTriangles(options), 1]]
            : [
                ['coarse', fan(s, 12), 0],
                ['fine', fan(s, 48), 0],
              ]),
          ['split', unjoined(options), 1],
          ['direct', sheet, 2],
        ]) {
          paint(clip, s, vertices, mode, w, h, pixels)
          row[id] = { tri: vertices.length / 3, ...compare(pixels, reference, w, h, 0) }
        }
        trials.push(row)
      }
  }
  return trials
}
