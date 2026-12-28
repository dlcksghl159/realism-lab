/** Bound the first animation timestamp by actual entry. Use milliseconds from
 * one monotonic time origin. Clear the previous stamp on a restart or resume.
 * Keeping the prior floor also handles a second stale callback. */
export function frameStamp(previous, stamp, entered) {
  if (!Number.isFinite(previous) || !Number.isFinite(stamp) || !Number.isFinite(previous || entered))
    throw RangeError('A frame needs a timestamp and a starting point')
  return Math.max(stamp, previous || entered)
}
