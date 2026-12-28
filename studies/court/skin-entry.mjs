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
  const bytes = new Uint8Array(data.buffer)
  let out = ''
  for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(out)
}
window.studio = {
  read,
  record,
  photo,
  seek,
  get current() {
    return bundle
  },
}
