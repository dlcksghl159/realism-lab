/** Assemble local rigid transforms. No engine-specific resampling. */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { Matrix4, Vector3, Quaternion } from 'three'
import { Clockwork } from '../../web/moon/clockwork.js'
import { fixture } from './fixture.mjs'

export function keyframes(rig, states, layout, rate, name = 'Across') {
  const parents = {}
  if (layout === 'Chain')
    for (const { name: k } of rig.legs) {
      parents['Shin' + k] = 'Femur' + k
      parents['Foot' + k] = 'Shin' + k
    }
  const seconds = []
  const tracks = Object.keys(rig.pivots).map((name) => ({ name, translation: [], rotation: [] }))
  if (layout !== 'World') tracks.push({ name: null, translation: [], rotation: [] })
  const prev = new Map()
  for (let i = 0; i < states.length; i += 120 / rate) {
    const state = states[i]
    const t = i / 120
    seconds.push(t)
    const root = rig.pose(state, state.animation)
    root.updateMatrixWorld(true)
    for (const track of tracks) {
      const k = track.name
      const anchor = k ? rig.parts[k] : root
      const parent = parents[k]
      const mat = parent
        ? new Matrix4().copy(rig.parts[parent].matrixWorld).invert().multiply(anchor.matrixWorld)
        : layout === 'World'
          ? anchor.matrixWorld
          : anchor.matrix
      const p = new Vector3(),
        q = new Quaternion()
      mat.decompose(p, q, new Vector3())
      q.normalize()
      if (prev.has(k) && q.dot(prev.get(k)) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
      prev.set(k, q)
      track.translation.push(p.toArray())
      track.rotation.push(q.toArray())
    }
  }
  return { layout, parents, clip: { seconds, name, tracks } }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { pivots, legs } = JSON.parse(readFileSync(0))
  const model = new Clockwork(pivots, legs)
  const states = fixture(legs)
  for (const layout of ['World', 'Root', 'Chain'])
    for (const hz of [30, 60, 120]) {
      const data = keyframes(model, states, layout, hz)
      writeFileSync(join(process.argv[2], layout + hz + '.json'), JSON.stringify(data))
    }
}
