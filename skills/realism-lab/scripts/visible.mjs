/** A resolved, top-left ID image in sample units. Row pitch counts int32 samples.
 * Input 0 = gap, negatives = blocked, positives = stable item handles.
 * Output adds -2 for ambiguous and -3 for stale or invalid. Never spend a negative.
 */
export const BLOCKED = -1,
  AMBIGUOUS = -2,
  UNAVAILABLE = -3

export function visibleID(ids, width, height, pitch, x, y, reach, lead, pass, request) {
  if (
    !(ids instanceof Int32Array) ||
    pass !== request ||
    !Number.isSafeInteger(pass) ||
    pass < 0 ||
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    !Number.isInteger(pitch) ||
    width <= 0 ||
    height <= 0 ||
    pitch < width ||
    ids.length < pitch * height ||
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    x < 0 ||
    y < 0 ||
    x >= width ||
    y >= height ||
    !Number.isInteger(reach) ||
    !Number.isInteger(lead) ||
    reach < 0 ||
    lead < 0 ||
    reach > 64 ||
    lead > 64
  )
    return UNAVAILABLE
  const direct = ids[pitch * y + x]
  if (direct !== 0 || !reach) return Math.max(BLOCKED, direct)
  // A competitor can break the lead even when it is not itself eligible.
  const pad = reach + lead
  let key = 0,
    a = Infinity,
    b = Infinity
  for (let j = Math.max(0, y - pad); j <= Math.min(height - 1, y + pad); j++) {
    for (let i = Math.max(0, x - pad); i <= Math.min(width - 1, x + pad); i++) {
      const k = Math.max(BLOCKED, ids[j * pitch + i])
      if (!k) continue
      const d = (x - i) ** 2 + (y - j) ** 2
      if (d < a) {
        if (key !== k) b = a
        a = d
        key = k
      } else if (key !== k && d < b) b = d
    }
  }
  if (a > reach * reach) return 0
  if (b === Infinity) return key
  // sqrt(b) > sqrt(a) + lead. Integer comparison preserves exact ties.
  const excess = b - a - lead * lead
  return excess > 0 && excess * excess > 4 * a * lead * lead ? key : AMBIGUOUS
}
