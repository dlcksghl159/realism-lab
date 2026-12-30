// A white receiver at the shadow map's resolution, seen from the light.
// This is binary coverage. It isolates holes with no visible object behind them.
import { geometry, makeProgram } from '../../web/wake/renderer.mjs'
import { lens, add, axes, mul, cross, unit } from '../../web/wake/space.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { pennant } from '../../web/wake/buoy.mjs'
import modelVertex from '../../web/wake/body.vert.glsl'
import { follow } from './mask.mjs'

const pigment = `
in vec2 uvV;
flat in int typeV;
out vec4 mark;
void main(){
 #ifdef CUT
 if(outsideTail(typeV,uvV))discard;
 #endif
 mark=vec4(0.,0.,0.,1.);
}`

function rotated(scene, mesh, slope) {
  const sun = unit([0.029, 0.107, -1])
  const x = unit(cross(axes.y, sun)),
    y = cross(sun, x)
  const base = add(scene.body.p, [0, 0.63, 0])
  const verts = mesh.vertices
  const w = add(mul(y, slope), mul(sun, Math.sqrt(1 - slope ** 2)))
  for (let i = 0; i < verts.length; i += 12) {
    const u = verts[i + 10],
      v = verts[i + 11]
    const p = add(base, add(mul(x, 0.72 * (u - 0.5)), mul(w, (v * 2 - 1) * (0.078 - 0.037 * u))))
    verts.set(p, i)
  }
  return mesh
}
export function receiver(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false })
  if (!gl) throw Error('WebGL 2 missing')
  const n = 1024,
    area = n * n
  const programs = [pigment, '#define CUT\n' + pigment].map((fs) => makeProgram(gl, modelVertex, fs))
  const mesh = geometry(gl)
  const buffers = programs.map(() => new Uint8Array(4 * area))
  let rows = [],
    figures = {}
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(1, 1, 1, 1)
  const challenge = {
    trial: 'cloth',
    hz: 15,
    azimuth: 1.476,
    elevation: 0.515,
    distance: 5.7,
    t: 2.951,
    s: 72,
    angle: 60,
  }
  for (const [name, options] of [
    ...follow,
    ['held', challenge],
    ['oblique', { ...challenge, slope: 0.41 }],
    ['edge', { ...challenge, slope: 0.00015 }],
  ]) {
    const q = createTrial(options).sample(options.t)
    const raw = pennant(q.ribbon, q.t)
    mesh.upload(options.slope ? rotated(q, raw, options.slope) : raw)
    const cam = lens(n, n, q.camera, options)
    for (const pass of [1, 3]) {
      for (const [k, p] of programs.entries()) {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        p.start(cam, q, pass)
        p.transform(axes)
        mesh.draw()
        gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, buffers[k])
        if (gl.getError() || gl.isContextLost()) throw Error('Readback failed')
      }
      let before = 0,
        after = 0,
        lost = 0,
        gained = 0
      const picture = (name === 'silk' || name === 'oblique' || name === 'held') && pass === 1
      let c, g, data
      if (picture) {
        c = document.createElement('canvas')
        c.width = c.height = n
        g = c.getContext('2d')
        data = g.createImageData(n, n)
      }
      for (let i = 0; i < area; i++) {
        const a = buffers[0][4 * i] === 0,
          b = buffers[1][4 * i] === 0
        before += +a
        after += +b
        lost += +(a && !b)
        gained += +(b && !a)
        if (picture && a) {
          const y = n - 1 - Math.floor(i / n)
          data.data.set(b ? [22, 94, 103, 255] : [225, 76, 19, 255], (y * n + (i % n)) * 4)
        }
      }
      if (picture) {
        g.putImageData(data, 0, 0)
        figures[name] = c.toDataURL()
      }
      rows.push([name, pass === 1 ? 'light' : 'eye', before, after, lost, gained])
    }
  }
  mesh.destroy()
  for (const p of programs) p.destroy()
  return { rows, figures }
}
