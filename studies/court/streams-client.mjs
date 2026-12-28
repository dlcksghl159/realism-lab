/** Trace only allocations owned by this test context. No replacement engine code. */
import { original } from './streams-base.mjs'
import { streams } from '../../web/court/mesh.js'
const store = new Map(),
  sources = new WeakMap(),
  duplicates = []
const gl2 = WebGL2RenderingContext.prototype
const upload = gl2.bufferData,
  remove = gl2.deleteBuffer
gl2.bufferData = function (target, src, usage, ...args) {
  const result = upload.call(this, target, src, usage, ...args)
  if (target === this.ARRAY_BUFFER || target === this.ELEMENT_ARRAY_BUFFER) {
    const id = this.getParameter(
      target === this.ARRAY_BUFFER ? this.ARRAY_BUFFER_BINDING : this.ELEMENT_ARRAY_BUFFER_BINDING,
    )
    const n = typeof src === 'number' ? src : src.byteLength
    if (args.length) throw Error('Unexpected partial upload')
    if (src.buffer) {
      const ranges = sources.get(src.buffer) || []
      if (ranges.some((row) => row.id !== id && row.start === src.byteOffset && row.n === n))
        duplicates.push(n)
      ranges.push({ id, n, start: src.byteOffset })
      sources.set(src.buffer, ranges)
    }
    store.set(id, { n, vertex: target === this.ARRAY_BUFFER })
  }
  return result
}
gl2.deleteBuffer = function (id) {
  store.delete(id)
  return remove.call(this, id)
}

const mode = new URLSearchParams(location.search).get('streams') || 'original'
window.beforeAssembly = (base) => {
  base.pack =
    mode === 'original' ? original : mode === 'tight' ? (v, t, s) => streams(v, t, s, false) : streams
}
await import('./lens.mjs')
const { show, stage, world } = window.studio
const { renderer: r, figures, lights, director: d } = stage
const { bath } = world
const gl = r.getContext()
const wait = () => new Promise(requestAnimationFrame)
const shots = [
  { w: 1280, h: 720, t: 149 },
  { w: 1280, h: 720, t: 183, flashes: true },
  { w: 390, h: 844, t: 443 },
  { w: 568, h: 320, t: 498 },
  { w: 962, h: 557, t: 793, flashes: true },
  { w: 912, h: 512, t: 164, eye: [-1.17, 1.4, 0.271], focus: [0.28, 1.5, 0.73], fov: 33, aperture: 3.9 },
]
async function pixels() {
  const views = []
  for (const [i, shot] of shots.entries()) {
    const msaa = i === 2 || i === 3 ? 0 : 4
    if (bath.eye.samples !== msaa) {
      bath.eye.dispose()
      bath.eye.samples = msaa
    }
    bath.ratio = msaa ? 0.62 : 0
    bath.settle.value = msaa ? 0.33 : 0.47
    bath.glare.value = msaa ? 0.17 : 0.053
    lights.polish.value = +!!msaa
    for (const a of figures) a.costume.uniforms.coarse.value = 1
    show({ ...shot, fitted: true })
    const bytes = new Uint8Array(shot.w * shot.h * 4)
    gl.readPixels(0, 0, shot.w, shot.h, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
    if (gl.getError()) throw Error('GL error')
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('')
    views.push({ shot, hash })
  }
  const total = (f) => [...store.values()].reduce((s, v) => s + (f(v) ? v.n : 0), 0)
  return {
    mode,
    views,
    vertex: total((v) => v.vertex),
    index: total((v) => !v.vertex),
    buffers: store.size,
    duplicateBytes: duplicates.reduce((s, v) => s + v, 0),
  }
}
async function costs() {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if (!ext) return null
  show({ w: 1280, h: 720, t: 164, fitted: true })
  const anchor = lights.centres.value[0].clone().lerp(lights.centres.value[1], 0.5)
  const draw = () => {
    stage.cast.draw(r, stage.scene, anchor, 5.6)
    world.draw(d.camera)
  }
  for (let i = 0; i < 24; i++) {
    await wait()
    draw()
  }
  const qs = []
  gl.getParameter(ext.GPU_DISJOINT_EXT)
  for (let i = 0; i < 90; i++) {
    await wait()
    const q = gl.createQuery()
    gl.beginQuery(ext.TIME_ELAPSED_EXT, q)
    draw()
    gl.endQuery(ext.TIME_ELAPSED_EXT)
    qs.push(q)
  }
  const us = []
  for (const q of qs) {
    let attempt = 0
    while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
      await wait()
      if (++attempt > 360) throw Error('Timeout')
    }
    us.push(Math.round(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1000))
    gl.deleteQuery(q)
  }
  if (gl.getParameter(ext.GPU_DISJOINT_EXT) || gl.getError()) throw Error('Disjoint')
  return us
}
Object.assign(window.studio, { pixels, costs })
