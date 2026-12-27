// Two compact visibility buffers let the split, lighting and highlights update
// without drawing the geometry again. The source mesh is loaded only on demand.
import { surface, store, screen, reveal } from './mesh-shaders.js'

const width = 2048
const norm = (v) => v.map((x) => x / Math.hypot(...v))
const sub = (a, b) => a.map((x, i) => x - b[i])
const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a]
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export function view([eye, target, mm], yaw, pitch, zoom) {
  const [x, y, z] = sub(eye, target)
  const r = Math.hypot(x, y, z)
  const a = Math.atan2(x, z) + yaw,
    b = clamp(Math.asin(y / r) + pitch, -1.54, 1.54)
  const forward = [-Math.sin(a) * Math.cos(b), -Math.sin(b), -Math.cos(a) * Math.cos(b)]
  const right = norm(cross(forward, [0, 1, 0]))
  const up = norm(cross(right, forward))
  const near = 0.012,
    far = 60
  const f = (mm / 18) * zoom
  return {
    eye: target.map((v, i) => v - forward[i] * r),
    forward,
    right,
    up,
    camera: [f, (f * 16) / 9, (far + near) / (far - near), (-2 * far * near) / (far - near)],
  }
}

async function unpack(key, expected, stride) {
  const r = await fetch('media/mesh/' + key + '.bin')
  if (!r.ok) throw Error('Could not fetch ' + key)
  const raw = await r.arrayBuffer()
  const header = new DataView(raw, 0, 12)
  const n = header.getUint32(4, true)
  if (
    header.getUint32(0, false) !== 0x54524931 ||
    header.getUint32(8, true) !== stride ||
    n !== expected ||
    n > width ** 2
  )
    throw Error('Unrecognized geometry header')
  const stream = new Blob([new Uint8Array(raw, 12)])
    .stream()
    .pipeThrough(new DecompressionStream('deflate'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  if (bytes.length !== n * stride * 4) throw Error('Incomplete triangle stream')
  const height = Math.ceil(n / width)
  const buffer = new Uint32Array(height * width * stride)
  for (let field = 0; field < stride; field++) {
    const i = field * 4 * n
    let value = 0
    for (let row = 0, j = field; row < n; row++, j += stride) {
      const k = i + row
      value =
        (value +
          (bytes[k] | (bytes[k + n] << 8) | (bytes[k + n * 2] << 16) | (bytes[k + n * 3] << 24))) >>>
        0
      buffer[j] = value
    }
  }
  return { height, buffer, n }
}

export function openMesh(canvas, meta, depthMethod = 'plane') {
  const route = { native: 0, adjusted: 1, plane: 2 }[depthMethod]
  if (route == null) throw Error('Unknown depth method')
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  })
  if (!gl || !globalThis.DecompressionStream)
    throw Error('WebGL 2 and compressed data streams are required.')
  const objects = new Map(),
    loaders = new Map(),
    targets = new Map()
  function program(v, f, depth = route) {
    const p = gl.createProgram()
    function attach(kind, source) {
      const shader = gl.createShader(kind)
      gl.shaderSource(
        shader,
        source.replace('#version 300 es', '#version 300 es\n#define DEPTH_PATH ' + depth),
      )
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p, shader)
      gl.deleteShader(shader)
    }
    attach(gl.VERTEX_SHADER, v)
    attach(gl.FRAGMENT_SHADER, f)
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const args = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(p, i).name
      args[name] = gl.getUniformLocation(p, name)
    }
    return { p, ...args }
  }
  const exact = program(surface, store)
  const quick = route === 2 ? program(surface, store, 1) : exact
  const final = program(screen, reveal)
  function make(w, h, format, kind, type, data = null) {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, kind, type, data)
    return t
  }
  const count = meta.groups.reduce((a, b) => a + b.vertices, 0)
  function load(key) {
    if (!loaders.has(key)) {
      const multi = key === 'vertices'
      const request = unpack(key, multi ? count : meta.drawn[key] * 3, multi ? 4 : 1)
        .then(({ n, height, buffer }) => {
          const texture = make(
            width,
            height,
            multi ? gl.RGBA32UI : gl.R32UI,
            multi ? gl.RGBA_INTEGER : gl.RED_INTEGER,
            gl.UNSIGNED_INT,
            buffer,
          )
          if (gl.getError() !== gl.NO_ERROR) throw Error('Could not upload mesh')
          objects.set(key, { n, texture })
        })
        .catch((e) => {
          loaders.delete(key)
          throw e
        })
      loaders.set(key, request)
    }
    return loaders.get(key)
  }
  const assign = (unit, loc, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.uniform1i(loc, unit)
  }
  function discard(key) {
    const item = targets.get(key)
    gl.deleteFramebuffer(item.fbo)
    gl.deleteTexture(item.data)
    gl.deleteTexture(item.depth)
    targets.delete(key)
  }
  function target(key) {
    if (targets.has(key)) return targets.get(key)
    const data = make(canvas.width, canvas.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE)
    const depth = make(
      canvas.width,
      canvas.height,
      gl.DEPTH_COMPONENT24,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
    )
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, data, 0)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('Insufficient graphics memory')
    const out = { fbo, data, depth }
    targets.set(key, out)
    return out
  }
  const colors = new Uint8Array(4)
  function pick(key, x, y) {
    if (!targets.has(key)) return 0
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.get(key).fbo)
    gl.readPixels(
      clamp(Math.floor(x * canvas.width), 0, canvas.width - 1),
      clamp(Math.floor((1 - y) * canvas.height), 0, canvas.height - 1),
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      colors,
    )
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return colors[2] + 256 * (colors[3] & 3)
  }
  const keys = (s) => [...new Set([s.left, s.right, ...(s.mode === 2 ? ['source'] : [])])]
  function ready(s) {
    return objects.has('vertices') && keys(s).every((k) => objects.has(k))
  }
  const prepare = (s) => Promise.all(['vertices', ...keys(s)].map(load))
  function draw(state, w, quality) {
    if (!ready(state)) return false
    if (canvas.width !== w) {
      for (const k of targets.keys()) discard(k)
      canvas.width = w
      canvas.height = Math.round((w * 9) / 16)
    }
    gl.disable(gl.DITHER)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const used = keys(state)
    for (const k of targets.keys()) if (!used.includes(k)) discard(k)
    const args = view(meta.cameras[state.pose].shot, state.yaw, state.pitch, state.zoom)
    const first = state.mode === 2 ? exact : quick
    const pose = JSON.stringify([args, state.mode === 2])
    gl.useProgram(first.p)
    gl.enable(gl.DEPTH_TEST)
    for (const k of used) {
      const output = target(k)
      if (output.pose === pose) continue
      gl.bindFramebuffer(gl.FRAMEBUFFER, output.fbo)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      for (const name of ['forward', 'right', 'up', 'eye']) gl.uniform3fv(first[name], args[name])
      gl.uniform4fv(first.camera, args.camera)
      if (first.size) gl.uniform2f(first.size, canvas.width, canvas.height)
      assign(0, first.points, objects.get('vertices').texture)
      assign(1, first.corners, objects.get(k).texture)
      gl.drawArrays(gl.TRIANGLES, 0, objects.get(k).n)
      output.pose = pose
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.useProgram(final.p)
    gl.disable(gl.DEPTH_TEST)
    const buffers = [
      targets.get(state.left),
      targets.get(state.right),
      targets.get('source') || targets.get(state.left),
    ]
    buffers.forEach(({ data, depth }, i) => {
      const k = ['a', 'b', 'ref'][i]
      assign(i * 2, final[k + 'Data'], data)
      assign(i * 2 + 1, final[k + 'Depth'], depth)
    })
    gl.uniform2f(final.size, canvas.width, canvas.height)
    gl.uniform4fv(final.camera, args.camera)
    gl.uniform1i(final.mode, state.mode)
    gl.uniform1i(final.quality, quality)
    gl.uniform1i(final.focusId, state.group)
    gl.uniform1f(final.cut, state.cut)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (gl.getError() !== gl.NO_ERROR) throw Error('Graphics resources unavailable')
    return true
  }
  return { draw, pick, prepare, ready }
}
