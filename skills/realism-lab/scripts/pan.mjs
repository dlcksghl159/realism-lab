/** Route a single mono cue through a Web Audio equal-power panner.
 * The caller owns gesture, context, bus headroom, limits and the caption.
 * Pass direction(...).pan, from -1 (left) to 1 (right).
 */
export function playMono(
  context,
  buffer,
  { pan, gain = 0.25, centered = false, at = context.currentTime, bus = context.destination },
) {
  if (!buffer || buffer.numberOfChannels !== 1) throw new TypeError('Use a mono buffer')
  if (!Number.isFinite(pan) || Math.abs(pan) > 1) throw new RangeError('Invalid pan')
  if (typeof centered !== 'boolean') throw new TypeError('Expected a boolean centered flag')
  if (!Number.isFinite(gain) || gain < 0 || gain > 1) throw new RangeError('Expected a gain from 0 to 1')
  if (!Number.isFinite(at) || at < 0) throw new RangeError('Expected a nonnegative start time')
  if (!gain) return null
  const sound = context.createBufferSource()
  const level = context.createGain()
  const stereo = context.createStereoPanner()
  sound.buffer = buffer
  level.gain.value = gain
  stereo.pan.value = centered ? 0 : pan
  sound.connect(level)
  level.connect(stereo)
  stereo.connect(bus)
  sound.onended = () => {
    sound.disconnect()
    level.disconnect()
    stereo.disconnect()
    sound.onended = null
  }
  sound.start(at)
  return sound
}
