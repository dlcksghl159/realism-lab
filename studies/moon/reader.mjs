/** Take the transforms back out of Three's glTF reader and animation mixer. */
import { AnimationMixer, LoopOnce, Quaternion, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'

export const work = new URL('../../.local/moon/', import.meta.url)
export function bind() {
  const raw = readFileSync(new URL('StaticRoot.glb', work))
  const length = raw.readUint32LE(12)
  const doc = JSON.parse(raw.subarray(20, 20 + length))
  return Object.fromEntries(doc.nodes.slice(1).map((n) => [n.name, n.translation.map((x) => x * 100)]))
}

export async function loaded(file, clip = 'Across') {
  const raw = readFileSync(file)
  const bytes = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)
  const model = await new GLTFLoader().parseAsync(bytes, '')
  const mixer = new AnimationMixer(model.scene)
  const animation = model.animations.find((x) => x.name === clip)
  const action = mixer.clipAction(animation)
  action.setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  const nodes = {}
  model.scene.traverse((obj) => {
    if (obj.name) nodes[obj.name] = obj
  })
  return {
    url: file,
    bytes: raw.length,
    sha256: createHash('sha256').update(raw).digest('hex'),
    nodes,
    animation,
    model,
    sample(seconds) {
      mixer.setTime(seconds)
      model.scene.updateMatrixWorld(true)
      return nodes
    },
  }
}

export async function imported(layout, rate) {
  const data = await loaded(new URL(layout + rate + '.glb', work))
  const base = statSync(new URL('Static' + layout + '.glb', work)).size
  return { ...data, layout, rate, base, scale: 100 }
}

export function frame(obj, scale) {
  const p = new Vector3(),
    q = new Quaternion()
  obj.matrixWorld.decompose(p, q, new Vector3())
  return { p: p.multiplyScalar(scale), q: q.normalize() }
}
