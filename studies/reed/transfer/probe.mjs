// Studies only. Keep diagnostics out of the viewer and off the critical path.
import {
  FloatType,
  GLSL3,
  Matrix3,
  NearestFilter,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { gallery, loadCharacter, sampleRate, views } from '../../../web/reed/mount.mjs'
import vertex from '../../../web/reed/mount.vert.glsl'

const order = ['Left wing', 'Right wing', 'Feet', 'Tail', 'Blink']
export async function load() {
  const data = await (await fetch('kingfisher.glb')).arrayBuffer()
  const actor = await loadCharacter(data)
  if (actor.textures.size !== 3) throw Error('Missing textures')
  return actor
}

export function plates(actor) {
  const stage = gallery(document.querySelector('canvas'), actor)
  return (id, options = {}) => {
    stage.resize(innerWidth, innerHeight, devicePixelRatio)
    stage.draw({ ...views[id], ...options })
  }
}

function header(head, out) {
  // Three uses column-major matrices. Undo the viewer's scene scale in all four columns.
  const m = head.matrixWorld.elements
  for (let c = 0; c < 4; ++c) for (let r = 0; r < 3; ++r) out[3 * c + r] = m[4 * c + r] * 0.001
}

function cpu(groups) {
  const n = new Vector3(),
    tmp = new Vector3(),
    normalMatrix = new Matrix3()
  return (out) => {
    let at = 12
    for (const { mesh, count } of groups) {
      const g = mesh.geometry
      normalMatrix.getNormalMatrix(mesh.matrixWorld)
      const targets = g.morphAttributes.normal || []
      if (mesh.isSkinnedMesh || (targets.length && !g.morphTargetsRelative))
        throw Error('Expected the unskinned download with relative targets')
      for (let i = 0; i < count; ++i) {
        mesh
          .getVertexPosition(i, tmp)
          .applyMatrix4(mesh.matrixWorld)
          .multiplyScalar(0.001)
          .toArray(out, at)
        at += 3
      }
      for (let i = 0; i < count; ++i) {
        n.fromBufferAttribute(g.attributes.normal, i)
        for (const [j, target] of targets.entries()) {
          const weight = mesh.morphTargetInfluences[j]
          if (weight) n.addScaledVector(tmp.fromBufferAttribute(target, i), weight)
        }
        n.applyNormalMatrix(normalMatrix).toArray(out, at)
        at += 3
      }
    }
  }
}

// Keep the viewer's entire vertex function. Replace projection at the end
// with one pixel per vertex so hidden surfaces have the same coverage.
function shader(groups, size, lock) {
  const renderer = new WebGLRenderer()
  const gl = renderer.getContext()
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('Float output is not available')
  const target = new WebGLRenderTarget(size, size, {
    type: FloatType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    count: 2,
    depthBuffer: false,
    generateMipmaps: false,
  })
  const scene = new Scene(),
    camera = new OrthographicCamera()
  const points = groups.map(({ mesh, offset }, i) => {
    const material = new ShaderMaterial({
      uniforms: { start: { value: offset }, locked: { value: lock } },
      defines: { SIDE: size, ...(i < 2 ? { WING: 1 } : {}) },
      glslVersion: GLSL3,
      vertexColors: true,
      depthTest: false,
      depthWrite: false,
      vertexShader:
        '#define main readPose\n' +
        vertex +
        `
        #undef main
        uniform int start;
        void main(){
          readPose();
          int id = start + gl_VertexID;
          vec2 xy = vec2(id % SIDE, id / SIDE);
          gl_Position = vec4((xy + 0.5) * (2.0 / float(SIDE)) - 1.0, 0., 1.);
          gl_PointSize = 1.0;
        }`,
      fragmentShader: `
        in vec3 at, normalWS;
        layout(location=0) out vec4 point;
        layout(location=1) out vec4 direction;
        void main() {
          point = vec4(at * 0.001, 1.);
          direction = vec4(normalWS, 1.);
        }`,
    })
    const geometry = mesh.geometry.clone()
    geometry.setIndex(null)
    geometry.clearGroups()
    const object = new Points(geometry, material)
    object.matrixAutoUpdate = false
    object.frustumCulled = false
    object.morphTargetInfluences = mesh.morphTargetInfluences
    scene.add(object)
    return object
  })
  const scratch = [0, 1].map(() => new Float32Array(size * size * 4))
  renderer.setRenderTarget(target)
  return (out) => {
    for (const [i, { mesh }] of groups.entries()) {
      points[i].matrix.copy(mesh.matrixWorld)
      points[i].matrixWorldNeedsUpdate = true
    }
    renderer.render(scene, camera)
    for (const [i, buffer] of scratch.entries())
      renderer.readRenderTargetPixels(target, 0, 0, size, size, buffer, undefined, i)
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('GL read failed')
    let at = 12
    for (const { offset, count } of groups) {
      for (const src of scratch) {
        for (let i = 4 * offset; i < 4 * (offset + count); i += 4) {
          if (src[i + 3] !== 1) throw Error('Missing vertex ' + i / 4)
          out[at++] = src[i]
          out[at++] = src[i + 1]
          out[at++] = src[i + 2]
        }
      }
    }
  }
}

export function measure(actor, times, kind) {
  if (new Uint8Array(new Uint16Array([1]).buffer)[0] !== 1) throw Error('Use a little-endian host')
  let total = 0
  const groups = order.map((name) => {
    const mesh = actor.indexed.get(name)
    const count = mesh.geometry.attributes.position.count
    total += count
    return { mesh, count, offset: total - count }
  })
  const write =
    kind === 'cpu' ? cpu(groups) : shader(groups, Math.ceil(Math.sqrt(total)), kind === 'fixed')
  const stride = 12 + total * 6
  const raw = new Float32Array(times.length * stride)
  for (const [i, t] of times.entries()) {
    actor.sample(t * sampleRate)
    const out = raw.subarray(i * stride, (i + 1) * stride)
    header(actor.indexed.get('Head'), out)
    write(out)
  }
  if (!raw.every(Number.isFinite)) throw Error('Invalid vertex')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([raw]))
  a.download = kind + '.bin'
  a.click()
  return { bytes: raw.byteLength, poses: times.length, vertices: total }
}
