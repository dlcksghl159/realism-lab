/** All variants are evaluated on the actual skinned mesh. Resample the imported local
 * tracks, not a line between already deformed tips. The target on disk comes from the game. */
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { booth } from '../court/booth.js'

function resample(source, hz, steps) {
  const times = Float32Array.from({ length: 1 + Math.ceil((steps * hz) / 120) }, (_, i) =>
    Math.min(i / hz, steps / 120),
  )
  const imported = source.tracks.map((track) => {
    const k = track.getValueSize(),
      it = track.createInterpolant()
    const out = track.clone()
    out.times = times
    out.values = new Float32Array(times.length * k)
    for (let i = 0; i < times.length; i++) out.values.set(it.evaluate(times[i]), k * i)
    return out
  })
  return new T.AnimationClip(source.name + '-' + hz, source.duration, imported)
}
function release(model) {
  const seen = new Set()
  model.traverse((o) => {
    if (!o.isMesh) return
    seen.add(o.geometry)
    seen.add(o.skeleton)
    seen.add(o.material)
    for (const v of Object.values(o.material)) if (v?.isTexture) seen.add(v)
  })
  for (const obj of seen) {
    obj?.dispose()
    if (obj?.isTexture) obj.image?.close?.()
  }
}
export async function create(tag, bytes, source, canvas, signal) {
  const gltf = await new GLTFLoader().parseAsync(bytes, '')
  const model = gltf.scene
  if (signal.aborted) {
    release(model)
    throw signal.reason
  }
  const names = tag === 'exchange' ? ['Heron', 'Ember'] : [tag === 'heron' ? 'Heron' : 'Ember']
  const handles = names.map((name) => {
    const matches = []
    model.traverse((o) => {
      if (o.isSkinnedMesh && o.skeleton.bones[0]?.name === name + '_hips' && o.material.name === 'Steel')
        matches.push(o)
    })
    if (matches.length !== 1 || matches[0].geometry.attributes.position.count <= 190)
      throw Error('Missing probe')
    return matches[0]
  })
  const t = new Float32Array(source)
  let offset = names.length === 2 ? 0 : (794 * 8 + 1) * 6
  const mixer = new T.AnimationMixer(model)
  const clips = gltf.animations.map((clip, i) => {
    const end = Math.round(120 * clip.duration)
    const variants = [30, 120].map((h) => resample(clip, h, end)).concat(clip)
    const from = offset
    offset += (8 * end + 1) * names.length * 3
    return {
      name: clip.name,
      end,
      from,
      actions: variants.map((c) => {
        const action = mixer.clipAction(c)
        action.setLoop(T.LoopOnce, 1)
        action.clampWhenFinished = true
        return action
      }),
    }
  })
  if (!clips.length || offset > t.length || (names.length === 1 && offset !== t.length))
    throw Error('Missing motion')
  let lighting
  try {
    const detail = matchMedia('(min-width: 900px)').matches && (navigator.deviceMemory || 8) >= 6
    lighting = booth(canvas, model, detail)
  } catch (error) {
    release(model)
    throw error
  }
  const point = new T.Vector3(),
    reference = new T.Vector3()
  let current
  function sample(index, mode, side, step) {
    const clip = clips[index],
      action = clip.actions[mode]
    if (current !== action) {
      current?.stop()
      action.reset().play()
      current = action
    }
    action.paused = false
    action.time = Math.min(action.getClip().duration, step / 960)
    mixer.update(0)
    model.updateMatrixWorld(true)
    const mesh = handles[side]
    mesh.localToWorld(mesh.getVertexPosition(190, point))
    reference.fromArray(t, clip.from + 3 * (step * names.length + side))
    return point.distanceTo(reference) * 1000
  }
  const uv = (v) => {
    const p = v.clone().project(lighting.camera)
    return [(p.x + 1) / 2, (1 - p.y) / 2, Math.abs(p.z) <= 1]
  }
  function draw(state, view) {
    const { i, mode, side, step, shadows } = state
    const error = sample(i, mode, side, step)
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    const scale = Math.min(Math.max(1.25, devicePixelRatio), 2, Math.sqrt(2304000 / (w * h)))
    lighting.show({
      ...view,
      w: Math.round(w * scale),
      h: Math.round(h * scale),
      shade: shadows ? 1 : 0,
    })
    return {
      error,
      reference: uv(reference),
      sample: uv(point),
      target: point.clone().lerp(reference, 0.5).toArray(),
    }
  }
  const dispose = () => {
    mixer.stopAllAction()
    mixer.uncacheRoot(model)
    release(model)
    lighting.renderer.resetState()
    lighting.dispose()
  }
  return {
    draw,
    dispose,
    sample,
    clips: clips.map(({ name, end, actions }) => ({
      name,
      end,
      counts: actions.map((a) => a.getClip().tracks.reduce((s, t) => s + t.times.length, 0)),
    })),
  }
}
