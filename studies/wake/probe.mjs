// Sample the vertex program where the rendered triangle crosses a vertical ray.
// No texture readback, color conversion, hidden surface removal or MSAA here.
import { makeProgram, seaGrid } from '../../web/wake/renderer.mjs'
import seaVertex from '../../web/wake/water.vert.glsl'
import { createTrial } from '../../web/wake/motion.mjs'
import { lens, mix } from '../../web/wake/space.mjs'
import { sectionScale } from '../../web/wake/section.mjs'

const original = seaVertex.replace('1.-outside*smoothstep(10.', '1.-smoothstep(10.')
const phases = [
  [0, 0],
  [65, 0],
  [90, 0],
  [0, 60],
  [65, 60],
  [90, 60],
  [72, 37],
  [90, 82],
]
const format = (mm) => +mm.toFixed(8)
function sensor(gl, pilot) {
  const code = makeProgram(gl, pilot ? original : seaVertex, 'void main(){}', ['pointV'])
  const input = gl.createBuffer()
  const output = gl.createBuffer()
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, input)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, output)
  gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, 1000000, gl.STREAM_READ)
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, output)
  gl.enable(gl.RASTERIZER_DISCARD)
  function capture(cam, scene, vertices) {
    const pos = new Float32Array(vertices.length)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW)
    code.start(cam, scene, 0)
    gl.beginTransformFeedback(gl.POINTS)
    gl.drawArrays(gl.POINTS, 0, vertices.length / 3)
    gl.endTransformFeedback()
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, pos)
    if (gl.isContextLost() || gl.getError()) throw Error('Feedback unavailable')
    return pos
  }
  function close() {
    code.destroy()
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
    gl.deleteBuffer(input)
    gl.deleteBuffer(output)
    gl.deleteVertexArray(vao)
    gl.disable(gl.RASTERIZER_DISCARD)
  }
  return { capture, close }
}
function mesh(density) {
  const { vertices, indices } = seaGrid(density)
  const w = Math.round(Math.sqrt(vertices.length / 3))
  const axis = Array.from({ length: w }, (_, i) => vertices[3 * i])
  // Keep the real index winding and diagonal while querying a neighborhood
  // of the preimage. Capture three more cells on both sides in case the pilot
  // shader sends a crest into the next cell.
  function pick(out, u, v) {
    const i = axis.findIndex((x) => x > u) - 1,
      j = axis.findIndex((z) => z > v) - 1
    for (let z = j - 3; z <= j + 3; z++)
      for (let x = i - 3; x <= i + 3; x++) {
        const offset = 6 * ((w - 2 - z) * (w - 1) + x)
        for (let r = 0; r < 6; r++) {
          const k = indices[offset + r] * 3
          out.push(vertices[k], vertices[k + 1], vertices[k + 2])
        }
      }
  }
  return pick
}
function atTriangle(pos, i, x) {
  const a = pos[i],
    c = pos[i + 2],
    r = pos[i + 3] - a,
    s = pos[i + 5] - c,
    t = pos[i + 6] - a,
    u = pos[i + 8] - c
  const d = r * u - s * t
  if (!(d < 0)) throw Error('Folded cell')
  const h = ((x - a) * u + c * t) / d,
    k = (-r * c - s * (x - a)) / d
  if (h < -1e-9 || k < -1e-9 || 1 - h - k < -1e-9) return
  return pos[i + 1] * (1 - h - k) + h * pos[i + 4] + k * pos[i + 7]
}
const W = 1152,
  H = 728
function section(scene, x) {
  const {px,mid}=sectionScale(W,H)
  const u = mid + px * (x - scene.camera)
  const i = 2 * Math.floor(u / 2)
  const edge = (j) => scene.sea.at(scene.camera + (j - mid) / px, 0, scene.t, { tolerance: 0.00004 })
  const a = edge(i),
    b = edge(i + 2)
  if (!a.ok || !b.ok) throw Error('Unresolved section')
  return mix(a.y, b.y, (u - i) * 0.5)
}
export function probe(pilot, density, count = 96) {
  const gl = document
    .createElement('canvas')
    .getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  if (original === seaVertex) throw Error('Pilot switch missing')
  const src = sensor(gl, pilot),
    pick = mesh(density)
  const frames = []
  for (const [s, angle] of phases) {
    const trial = createTrial({ s, angle, trial: 'camera', rate: 120 })
    const sea = trial.sea
    for (let tick = 0; tick < count; tick++) {
      const scene = trial.sample(((tick + 0.371) * 8) / count)
      // Keep the subject on the same horizontal coordinate for both cameras.
      const queries = [0, -0.34, 0.34].map((dx) => {
        const x = scene.body.p[0] + dx
        const q = sea.at(x, 0, scene.t, { tolerance: 1e-13, steps: 48 })
        if (!q.ok) throw Error('Reference failed')
        return { x, q, line: section(scene, x) }
      })
      const vertices = []
      for (const { q } of queries) pick(vertices, q.u, q.v)
      const input = new Float32Array(vertices)
      const idx = vertices.length / queries.length
      const values = []
      const cameras = [{}, { azimuth: -1.37, elevation: 0.49, distance: 6.7 }]
      const out = cameras.map((c) => src.capture(lens(W, H, scene.camera, c), scene, input))
      for (let j = 0; j < queries.length; j++) {
        const lo = idx * j,
          hi = lo + idx
        const { x, q, line } = queries[j]
        const ys = [],
          meshError = []
        for (const pos of out) {
          let y
          let vertex = 0
          for (let k = lo; k < hi; k += 9) {
            const yt = atTriangle(pos, k, x)
            if (yt !== undefined) {
              y = yt
              for (let u = k; u < k + 9; u += 3) {
                const v = sea.label(input[u], input[u + 2], scene.t)
                vertex = Math.max(vertex, Math.hypot(v.x - pos[u], v.y - pos[u + 1], v.z - pos[u + 2]))
              }
              break
            }
          }
          if (!Number.isFinite(y)) throw Error('No triangle at ' + [pilot, density, s, angle, tick, j])
          ys.push(y)
          meshError.push(vertex)
        }
        values.push(
          [
            Math.abs(line - q.y),
            Math.abs(ys[0] - q.y),
            Math.abs(ys[1] - q.y),
            Math.abs(ys[0] - ys[1]),
            ...meshError,
          ].map((m) => format(m * 1000)),
        )
      }
      frames.push([s, angle, tick, values])
    }
  }
  src.close()
  return frames
}
