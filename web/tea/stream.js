import * as T from 'three'
import { ritual, length, beat } from './ritual.mjs'
import { arm } from './poses.js'
import shine from './stream.glsl'

import { tube } from './nozzle.mjs'
const V = (...x) => new T.Vector3(...x)
const { to } = ritual
export function stream(stage, meshes, tea, meta, uniforms, shared, small) {
  const shape = tube(small ? 19 : 34, small ? 10 : 18)
  const spout = new T.Mesh(
    shape.g,
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      toneMapped: false,
      vertexShader: `attribute float flight; varying float age; varying vec3 p,direction;
        void main(){age=flight;p=position;direction=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: shared + shine,
    }),
  )
  spout.frustumCulled = false
  stage.add(spout)
  const pot = meshes.pot
  const base = V(...meta.origin).add(V(0, 44, 0))
  const pose = arm(meta)
  pot.matrixAutoUpdate = false
  function position(time) {
    pose(time, pot.matrix)
    pot.matrixWorldNeedsUpdate = true
    uniforms.potUp.value.set(0, 1, 0).transformDirection(pot.matrix)
    uniforms.potCenter.value.copy(base).applyMatrix4(pot.matrix)
  }
  function animate(time = length) {
    const frame = beat(time)
    position(time)
    spout.visible = Boolean(frame.span)
    if (spout.visible) shape.update(frame)
    const lift = frame.height - to
    const { drift, wave: a, arrived, bob: buoyancy } = frame
    uniforms.stir.value = arrived
    uniforms.wave.value = a
    uniforms.hit.value.set(...frame.at)
    uniforms.surfaceHeight.value = frame.height
    uniforms.well.value = frame.radius
    uniforms.drift.value.set(...drift)
    tea.position.y = frame.height
    tea.scale.setScalar(frame.radius + 0.57)
    for (const group of ['yuja', 'bloom', 'mint', 'pearl']) {
      meshes[group].position.set(drift[0], lift + (group === 'pearl' ? 0 : buoyancy), drift[1])
    }
    meshes.foam.scale.set(frame.radius / 40.956, 1, frame.radius / 40.956)
    meshes.foam.position.y = lift
    return frame
  }
  return {
    animate,
    dispose() {
      shape.g.dispose()
      spout.material.dispose()
    },
  }
}
