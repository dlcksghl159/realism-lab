import { markerTrack } from '../../skills/realism-lab/scripts/playhead.mjs'
import { BEAT, TOUCH, RELEASE, behavior } from './track.mjs'
import { ENTER, EMERGE } from './waves.mjs'
export const beats = [
  { id: 'entry', at: RELEASE + ENTER },
  { id: 'exit', at: RELEASE + EMERGE },
  { id: 'perch', at: RELEASE + TOUCH },
]
// Average tip phase during the downstroke. Ignore the folded wing and
// the weak partial beat as it unfolds at the surface.
const zero = behavior(RELEASE + TOUCH).pulse
for (let cycle = Math.ceil(-BEAT * TOUCH + zero); cycle <= 0; cycle++) {
  const at = RELEASE + TOUCH + (cycle + 0.292 - zero) / BEAT
  if (behavior(at).spread >= 0.6) beats.push({ id: 'wing' + cycle, at })
}
beats.sort((a, b) => a.at - b.at)
const track = markerTrack(beats)
// One uninterrupted forward update, passed before wrapping the game clock.
// No sounds straddle the loop cut. A jump or long gap starts a new interval.
export function liveCues(from, to) {
  if (from >= to || to - from > 0.15) return []
  const log = track.between(from, to)
  // Two recent wing strokes are one audible accent on a long update.
  const last = log.findLastIndex((k) => k.id.startsWith('wing'))
  return log.filter((k, i) => !k.id.startsWith('wing') || i === last)
}
export const crossings = (from, to) => track.between(from, to)
