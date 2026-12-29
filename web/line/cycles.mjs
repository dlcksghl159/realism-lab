/** The camera makes one lap in 24 seconds. Treat each final sample separately.
 * The ordinary yard and film use the continuous shader clock. See studies/line/cycle.md.
 */
import { periodic } from '../../skills/realism-lab/scripts/periodic.mjs'
const lap = 24
const angle = (v) => periodic(v, lap, 2 * Math.PI)
const drift = (v) => periodic(-v, lap, 1, { slow: 'swing' })
const sway = [2.13, 2.13 * 0.39 + 0.36, 2.13 * 1.68 + 1.67].map(angle)
const stream = [2.89 * 0.0051, 16.35 * 0.0173, (2.89 + 2.16) * 0.0146, (16.35 + 1.97) * 0.0364].map(
  drift,
)
const crest = [-10.472, 1.52].map(angle)
const bulk = [1 / lap, 6 / lap].map(drift)
const fine = [2.34 / lap, (6 * 2.34) / lap].map(drift)
const fuzz = [4.499 / lap, (6 * 4.499) / lap].map(drift)
function sample(channel, t, cycle) {
  if (!cycle) return 0
  // Additive correction is retained as a study control.
  return cycle === 'add' ? channel.adjust(t) : channel.wrapped(t)
}
export function weather(uniforms, t, cycle) {
  const pos = (phase) => sample(phase, t, cycle)
  uniforms.seconds.value = cycle === true ? 0 : t
  uniforms.swayShift.value.set(pos(sway[0]), pos(sway[1]), pos(sway[2]))
  uniforms.streamShift.value.set(pos(stream[0]), pos(stream[1]), pos(stream[2]), pos(stream[3]))
  uniforms.crestShift.value.set(pos(crest[0]), pos(crest[1]))
}
export function vapour(uniforms, t, cycle) {
  const pos = (phase) => sample(phase, t, cycle)
  if (cycle === true) {
    uniforms.drift.value.set(0, 0, 0)
    uniforms.bulkShift.value.set(pos(bulk[0]), pos(bulk[1]))
  } else {
    uniforms.drift.value.set(t / (24 * 0.0057), (6 * t) / (24 * 0.0063), t / (24 * 0.0051))
    uniforms.bulkShift.value.set(0, 0)
  }
  uniforms.noiseShift.value.set(pos(fine[0]), pos(fine[1]), pos(fuzz[0]), pos(fuzz[1]))
}
