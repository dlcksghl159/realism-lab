import { chime } from './night.js'
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

// Decorative only. A low inlaid dial identifies a live bell even under the player.
// Raise the body when clear and press the button on the same tick as the impact.
export function bellPose(age, distance, still = false) {
  const beat = (age - chime.delay) / chime.period
  const finish = chime.count - 1
  const size = ease((distance - 4.8) / 1.8) * ease((finish + 1.06 - beat) / 0.71)
  let stroke = 0
  if (!still && age >= 0 && beat >= -0.24 && beat <= finish + 0.5) {
    const t = (beat - Math.round(beat)) * chime.period
    stroke = t < 0 ? ease(1 + t / 15) : ease(1 - t / 24)
  }
  return { size: age < 0 ? 0 : size, stroke: 0.151 * stroke }
}

export function displayBell(prop, uniforms, age) {
  const { root, pieces, pivots } = prop
  const { x, y } = uniforms.insect.value
  const at = uniforms.soundAt.value
  const { size, stroke } = bellPose(age, Math.hypot(at.x - x, at.y - y), !uniforms.motion.value)
  uniforms.bellSize.value = size
  root.visible = size > 0.001
  if (!root.visible) return
  root.position.set(at.x, 0, at.y)
  root.scale.setScalar(size)
  pieces.Stem.position.y = pivots.Stem[1] - stroke
}
