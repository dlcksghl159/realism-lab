// Loaded in an empty page by measure.mjs. The build exposes the existing
// camera, scene, targets and set() routine on the renderer's return value.
import {
  Color, DepthTexture, DoubleSide, NoBlending, ShaderMaterial, UnsignedIntType,
  Vector3, WebGLRenderTarget,
} from 'three'
import { make } from '../../../web/glass/render.mjs'
import { MARK } from '../../../web/glass/mill.mjs'

const N = 96
const requireTrue = (condition, message) => { if (!condition) throw Error(message) }
const packed = buffers => btoa(buffers.map(b => String.fromCharCode(...b)).join(''))
const ink = new Color(0xfff0bb)

// The signs are merged meshes. Only the four cream boxes at the end of
// the arrow mesh belong to the glyph. Verify the tags and the band cut.
function chalkStart(geometry) {
  const ix = geometry.getIndex(), {position, tint, kind} = geometry.attributes
  const mark = i => Math.abs(tint.getX(i) - ink.r) + Math.abs(tint.getY(i) - ink.g) +
    Math.abs(tint.getZ(i) - ink.b) < 1e-5 && kind.getX(i) === MARK
  const first = ix.array.findIndex(mark)
  requireTrue(first > 0 && ix.count - first === 4*36, 'check the raised strokes')
  let end = -Infinity
  for (let j = first; j < ix.count; j++) {
    const i = ix.getX(j), x = position.getX(i)
    requireTrue(mark(i), 'non-glyph drawn after glyph')
    if (j < first + 72) requireTrue(x < .03, 'arrow shaft in tip band')
    end = Math.max(end, x)
  }
  requireTrue(end > .03, 'tip missing')
  return first
}

function idMaterial(target) {
  // Keep the position calculation in surface.vert. ID colors bypass
  // lighting, tone mapping, texture sampling and post-processing.
  const vertexShader = `
    attribute vec3 tint;
    attribute vec2 kind;
    varying float isInk, localX;
    uniform vec3 ink;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.);
      gl_Position = projectionMatrix * viewMatrix * world;
      localX = position.x;
      isInk = distance(tint, ink) < .00001 && abs(kind.x - ${MARK}.0) < .01 ? 1. : 0.;
    }`
  const fragmentShader = target ? `
    varying float isInk, localX;
    void main() {
      float pen = step(.5, isInk);
      gl_FragColor = vec4(1., pen, pen * step(.03, localX), 1.);
    }` : 'void main() { gl_FragColor = vec4(0.,0.,0.,1.); }'
  return new ShaderMaterial({vertexShader, fragmentShader, side: DoubleSide,
    uniforms: {ink: {value: ink}}, blending: NoBlending})
}

function surface(w, h) {
  return new WebGLRenderTarget(w, h, {
    samples: 0, depthTexture: new DepthTexture(w, h, UnsignedIntType),
  })
}

// Read a tile at integer top-left coordinates. The area outside the
// framebuffer remains zero. Both WebGL reads start at the lower left.
function read(renderer, target, x, y, width, height) {
  const gl = renderer.getContext()
  const left = Math.max(0, x), top = Math.max(0, y)
  const w = Math.min(width, x + N) - left, h = Math.min(height, y + N) - top
  const out = new Uint8Array(4*N*N)
  if (w <= 0 || h <= 0) return out
  const raw = new Uint8Array(4*w*h)
  if (target) renderer.readRenderTargetPixels(target, left, height - top - h, w, h, raw)
  else gl.readPixels(left, height - top - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, raw)
  for (let j = 0; j < h; j++) {
    const k = 4*w*(h - 1 - j)
    out.set(raw.subarray(k, k + 4*w), 4*((top + j - y)*N + left - x))
  }
  requireTrue(gl.getError() === gl.NO_ERROR, 'pixel read failed')
  return out
}

function ids(bytes) {
  const mask = new Uint8Array(N*N)
  for (let j = 0; j < mask.length; j++) {
    let code = 0
    for (let k = 0; k < 3; k++) {
      const v = bytes[j*4 + k]
      requireTrue(v === 0 || v === 255, 'unexpected ID blend')
      if (v) code |= 1 << k
    }
    requireTrue([0, 1, 3, 7].includes(code), 'inconsistent ID')
    mask[j] = code
  }
  return mask
}

function delta(a, b) {
  const out = new Uint8Array(N*N)
  for (let i = 0; i < out.length; i++) {
    for (let k = 0; k < 3; k++) {
      const j = i*4 + k
      out[i] = Math.max(out[i], Math.abs(a[j] - b[j]))
    }
  }
  return out
}

export function open() {
  const setup = make(document.createElement('canvas'), true)
  const {renderer, scene, signs, film, camera, set} = setup
  const gl = renderer.getContext()
  requireTrue(gl instanceof WebGL2RenderingContext, 'expected WebGL 2')
  requireTrue(film.samples === 0, 'low mode already uses multisampling')
  const plate = idMaterial(true), obstruction = idMaterial(false)
  const original = [], background = scene.background, black = new Color(0)
  scene.traverse(m => { if (m.isMesh) original.push([m, m.material]) })
  const native = surface(8, 8), padded = surface(N, N)
  const offsets = new Map()
  for (const item of signs) {
    if (item.userData.turn) offsets.set(item, chalkStart(item.geometry))
  }

  function start(row) {
    const {side, w, h, dx, dy} = row
    const state = {...row, side: side || 1, repeat: !side, turn: true, press: null, view: 'lens'}
    camera.clearViewOffset()
    set(state, w, h)
    if (dx || dy) camera.setViewOffset(w, h, dx, dy, w, h)
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    const target = signs.find(m => m.visible && m.userData.side === side)
    requireTrue(offsets.has(target), row.id + ' target missing')
    const point = new Vector3().setFromMatrixPosition(target.matrixWorld).project(camera)
    const left = Math.floor((.5 + .5*point.x)*w) - N/2
    const top = Math.floor((.5 - .5*point.y)*h) - N/2
    return {target, state, left, top}
  }

  function mask(row) {
    const {w, h, dx, dy} = row
    const {target, left, top} = start(row)
    const active = scene.children.map(m => m.visible)
    for (const [m] of original) m.material = m === target ? plate : obstruction
    scene.background = black
    native.setSize(w, h)
    function draw(rt, x, y) {
      renderer.setRenderTarget(rt)
      renderer.render(scene, camera)
      return ids(read(renderer, rt, x, y, rt.width, rt.height))
    }
    scene.children.forEach(m => { m.visible = m === target })
    const frame = draw(native, left, top)
    scene.children.forEach((m, i) => { m.visible = active[i] })
    const visible = draw(native, left, top)
    scene.children.forEach(m => { m.visible = m === target })
    camera.setViewOffset(w, h, left + dx, top + dy, N, N)
    const tile = draw(padded, 0, 0)
    camera.clearViewOffset()
    scene.children.forEach((m, i) => { m.visible = active[i] })
    scene.background = background
    for (const [m, material] of original) m.material = material
    renderer.setRenderTarget(null)
    return {id: row.id, left, top, data: packed([tile, frame, visible])}
  }

  function color(row, samples) {
    const {w, h} = row
    if (samples !== film.samples) {
      film.dispose()
      film.samples = samples
    }
    const {target, state, left, top} = start(row)
    renderer.setRenderTarget(film)
    const actual = gl.getParameter(gl.SAMPLES)
    requireTrue(gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE, 'incomplete film')
    requireTrue(actual === samples, 'film uses ' + actual + ' samples, requested ' + samples)
    renderer.setRenderTarget(null)
    function draw(turn) {
      setup.render({...state, turn}, w, h)
      return read(renderer, null, left, top, w, h)
    }
    const hero = draw(true)
    // The second draw has the same shadow key. Trim just the target's
    // glyph index suffix, leaving the surrounding plate and depth intact.
    const geometry = target.geometry
    const {start: from, count} = geometry.drawRange
    geometry.setDrawRange(0, offsets.get(target))
    const bare = draw(true)
    geometry.setDrawRange(from, count)
    const repeat = draw(true)
    requireTrue(repeat.every((x, i) => x === hero[i]), 'unstable color render')
    const other = draw(false)
    return {id: row.id, samples, left, top, data: packed([delta(hero, bare), delta(hero, other)])}
  }

  renderer.setRenderTarget(padded)
  const info = {
    hdr: setup.hdr, bits: gl.getParameter(gl.DEPTH_BITS),
    samples: gl.getParameter(gl.SAMPLES), maxSamples: gl.getParameter(gl.MAX_SAMPLES),
  }
  renderer.setRenderTarget(null)
  return {info, mask, color}
}
