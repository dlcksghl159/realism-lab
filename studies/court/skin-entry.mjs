/** Unmodified Three GLTFLoader, including textures and skeleton binding. */
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { booth } from '../../web/court/booth.js'
let light
function photo({ t = 0, clip = 0, ...view }) {
  if (!light) light = booth(document.querySelector('canvas'), bundle.f.scene)
  seek(t / 120, clip)
  return light.show(view)
}
const loader = new GLTFLoader()
let bundle
export async function read(tag) {
  if (light) {
    light.dispose()
    light = null
  }
  const f = await loader.loadAsync('kit/' + tag + '.glb')
  const meshes = []
  f.scene.traverse((o) => {
    if (o.isSkinnedMesh) meshes.push(o)
  })
  const mixer = new T.AnimationMixer(f.scene)
  const clips = f.animations.map((clip) => mixer.clipAction(clip))
  const result = {
    meshes: meshes.length,
    joints: new Set(meshes.flatMap((o) => o.skeleton.bones.map((b) => b.name))).size,
    animations: f.animations.map((c) => ({ name: c.name, time: c.duration })),
    triangles: meshes.reduce((s, m) => s + m.geometry.index.count / 3, 0),
    vertices: meshes.reduce((s, m) => s + m.geometry.attributes.position.count, 0),
    maps: new Set(
      meshes
        .flatMap((o) => [o.material.normalMap?.image, o.material.roughnessMap?.image])
        .filter(Boolean),
    ).size,
  }
  bundle = { f, meshes, mixer, clips }
  return result
}
function seek(t, clip = 0) {
  const { f, mixer, clips } = bundle
  for (const [i, c] of clips.entries()) if (i !== clip && c.isScheduled()) c.stop()
  const action = clips[clip]
  if (!action.isScheduled()) {
    action.setLoop(T.LoopOnce, 1).play()
    action.clampWhenFinished = true
  }
  action.paused = false
  action.time = Math.min(t, action.getClip().duration)
  mixer.update(0)
  f.scene.updateMatrixWorld(true)
}
function record({ actors, times, rate }, clip = 0) {
  const { meshes } = bundle
  const points = actors.flatMap(({ probes, name }) => {
    const list = meshes.filter((o) => o.skeleton.bones[0].name === name + '_hips')
    return probes.map((mark) => {
      const mesh = list[mark.piece]
      if (!mesh || mesh.material.name !== mark.material)
        throw Error('Mismatched primitive ' + name + ' ' + mark.name)
      const k = mark.vertex
      const bind = new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, k)
      if (bind.distanceTo(new T.Vector3(...mark.position)) > 1e-7) throw Error('Wrong rest point')
      return (p) => mesh.localToWorld(mesh.getVertexPosition(k, p))
    })
  })
  const data = new Float32Array(times.length * points.length * 3),
    q = new T.Vector3()
  let offset = 0
  for (const t of times) {
    seek(t / rate, clip)
    for (const fn of points) {
      fn(q).toArray(data, offset)
      offset += 3
    }
  }
  return encode(data)
}
function encode(data) {
  const bytes = new Uint8Array(data.buffer)
  let out = ''
  for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(out)
}
function palette(times, clip = 0) {
  const { meshes } = bundle
  const rigs = Array.from(new Set(meshes.map((m) => m.skeleton)))
  for (const m of meshes)
    if (!m.bindMatrix.equals(new T.Matrix4()) || m.bindMode !== 'attached')
      throw Error('Only attached skins and identity binds in this fixture')
  const joints = rigs.flatMap((skeleton) =>
    skeleton.bones.map((bone, i) => [bone, skeleton.boneInverses[i]]),
  )
  const out = new Float64Array(times.length * joints.length * 12)
  const transform = new T.Matrix4()
  let j = 0
  for (const sec of times) {
    seek(sec, clip)
    for (const [bone, inv] of joints) {
      const a = transform.multiplyMatrices(bone.matrixWorld, inv).elements
      for (const k of [0, 4, 8, 12, 1, 5, 9, 13, 2, 6, 10, 14]) out[j++] = a[k]
    }
  }
  return encode(out)
}
async function layout() {
  async function digest(a) {
    const data = new Uint8Array(a.buffer, a.byteOffset, a.byteLength)
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  return Promise.all(
    bundle.meshes.map(async (m) => {
      const a = m.geometry.attributes
      return {
        name: m.material.name,
        bones: m.skeleton.bones.map((b) => b.name),
        hash: await Promise.all(
          [
            m.geometry.index,
            a.position,
            a.normal,
            a.tangent,
            a.uv,
            a.color,
            a.skinIndex,
            a.skinWeight,
          ].map((v) => digest(v.array)),
        ),
      }
    }),
  )
}
window.studio = {
  palette,
  layout,
  read,
  record,
  photo,
  seek,
  get current() {
    return bundle
  },
}
