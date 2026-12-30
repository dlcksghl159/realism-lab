// Optional audit of the marker rig produced by rig.py. No renderer or external files.
import { readFileSync } from 'node:fs'
import { AnimationMixer, LoopOnce, Matrix4, REVISION, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import validator from 'gltf-validator'

const bytes = readFileSync(0)
const validation = await validator.validateBytes(bytes)
const { numErrors, numWarnings, numInfos, messages } = validation.issues
if (numErrors || numWarnings) throw new Error(JSON.stringify(messages))

const { scene, animations } = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '',
)
const rate = 768
const grid = Array.from({ length: rate + 1 }, (_, i) => i / rate)
const rows = []

for (const clip of animations) {
  const [name, density] = clip.name.split('_')
  const mixer = new AnimationMixer(scene)
  const action = mixer.clipAction(clip).setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  const keys = new Set(clip.tracks.flatMap(track => Array.from(track.times)))
  const times = [...new Set([...grid, ...keys])].sort((a, b) => a - b)
  const lamp = scene.getObjectByName(name + '_lamp')
  const hands = [0, 1].map(h => ['palm', 'edge', 'seat'].map(marker =>
    scene.getObjectByName(name + '_' + h + '_' + marker)))
  const inverse = new Matrix4()
  const local = node => new Vector3().setFromMatrixPosition(node.matrixWorld)
    .applyMatrix4(inverse).multiplyScalar(1000)
  let saved = 0, played = 0, gap = Infinity, low = Infinity, high = -Infinity
  let peakTime = 0, count = 0

  for (const t of times) {
    mixer.setTime(t)
    scene.updateMatrixWorld(true)
    inverse.copy(lamp.matrixWorld).invert()
    const sample = Number.isInteger(t * rate)
    const together = t >= 0.375 && t <= 0.625
    const markers = hands.map(hand => hand.map(local))
    for (const h of [0, 1]) {
      if (h === 0 ? t > 0.625 : t < 0.375) continue
      const [palm, , seat] = markers[h]
      const residual = palm.distanceTo(seat)
      if (keys.has(t)) saved = Math.max(saved, residual)
      if (!sample) continue
      count++
      if (residual > played) {
        played = residual
        peakTime = t
      }
      if (h === 1) {
        low = Math.min(low, palm.x)
        high = Math.max(high, palm.x)
      }
    }
    if (sample && together) gap = Math.min(gap, markers[1][1].x - markers[0][1].x)
  }

  if (count !== 962 || keys.size !== Number(density) + 1) throw Error('Incorrect sample schedule')
  rows.push({ name, density: Number(density), saved, played, peakTime, gap, low, high })
  mixer.stopAllAction()
}
console.log(JSON.stringify({
  revision: REVISION, validator: validator.version(), numErrors, numWarnings, numInfos,
  notes: [...new Set(messages.map(m => m.code))], rows,
}))
