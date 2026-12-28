/** Centered projection is translation invariant. Record one pose per heading. */
import { framing, projectedBounds } from '../../skills/realism-lab/scripts/framing.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { PerspectiveCamera, Vector3 } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { unpack } from '../../web/moon/vault.js'
import assert from 'node:assert/strict'

const base = new URL('../../.local/moon/', import.meta.url)
mkdirSync(base, { recursive: true })
const stage = readFileSync(new URL('../../docs/moon/workshop/stage.bin', import.meta.url))
const sha256 = createHash('sha256').update(stage).digest('hex')
await MeshoptDecoder.ready
const data = unpack(Uint8Array.from(stage).buffer)
const meshes = []
const chunks = []
for (let [key, geo] of Object.entries(data.parts)) {
  const p = geo.getAttribute('position')
  const ix = Uint32Array.from(geo.index.array)
  meshes.push({ key, pivot: data.pivots[key], vertices: p.count, indices: ix.length })
  chunks.push(Buffer.from(p.array.buffer), Buffer.from(ix.buffer))
}
const screens = [
  [1440, 900, [0.09, 0.14, 0.91, 0.83]],
  [1024, 768, [0.09, 0.14, 0.91, 0.83]],
  [844, 390, [0.15, 0.18, 0.85, 0.72]],
  [390, 844, [0.08, 0.14, 0.92, 0.73]],
]
const poses = []
for (const [width, height, rect] of screens)
  for (const tilt of [45, 62])
    for (const minimumWidth of [0, 24]) {
      const config = { width, height, rect, vertical: 27, fov: 37, tilt, minimumWidth }
      const v = framing(config)
      const camera = new PerspectiveCamera(config.fov, width / height, 0.12, 310)
      const eye = [0, 0.75 + v.rise, v.back]
      camera.position.set(...eye)
      camera.lookAt(0, 0.75, 0)
      camera.updateMatrixWorld()
      function verify(x, y, z) {
        const q = v.project(x, y, z)
        const p = new Vector3(x, y + 0.75, z).project(camera)
        assert(Math.abs(p.x - 2 * q[0] + 1) < 1e-12)
        assert(Math.abs(p.y + 2 * q[1] - 1) < 1e-12)
        return q
      }
      const headings = []
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          c = Math.cos(a),
          s = Math.sin(a)
        const points = []
        for (const x of [-3, 3])
          for (const z of [-3.2, 3.2])
            for (const y of [-0.75, 1.75]) {
              const p = [c * x + s * z, y, c * z - s * x]
              points.push(p)
              verify(...p)
            }
        headings.push({ bounds: projectedBounds(v, points), front: verify(-s * 8.4, -0.75, -c * 8.4) })
      }
      poses.push({ ...config, eye, headings })
    }
writeFileSync(new URL('camera.raw', base), Buffer.concat(chunks))
writeFileSync(new URL('camera.json', base), JSON.stringify({ sha256, meshes, poses }))
console.log(poses.length, 'camera setups against Three.js', meshes.length, 'tabletop batches')
