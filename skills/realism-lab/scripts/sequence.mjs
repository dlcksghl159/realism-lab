/** Streaming comparison for matched 8-bit RGBA frames in display space.
 * Give each cut and region its own meter. Use a fixed, nonempty 1-byte mask.
 * Alpha is ignored. Frames must already be composited onto the same background.
 */
const bytes = (x) => x instanceof Uint8Array || x instanceof Uint8ClampedArray
const y = (a, i) => 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2]

export function sequence(width, height, mask = null) {
  const n = width * height
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 2 ||
    height < 2 ||
    !Number.isSafeInteger(4 * n)
  )
    throw RangeError('Need a frame at least 2 by 2')
  if (mask !== null && (!bytes(mask) || mask.length !== n))
    throw RangeError('Mask needs one byte per pixel')
  const selected = []
  for (let i = 0; i < n; i++) if (mask === null || mask[i]) selected.push(i)
  if (!selected.length) throw RangeError('Empty region')
  const past = new Float64Array(selected.length)
  let frames = 0,
    error = 0,
    change = 0,
    signal = 0,
    reference = 0,
    signed = 0,
    difference = 0,
    pairs = 0
  function push(a, b) {
    if (!bytes(a) || !bytes(b) || a.length !== n * 4 || b.length !== n * 4)
      throw RangeError('Expected aligned RGBA8 buffers')
    let spatial = 0,
      temporal = 0
    for (let j = 0; j < selected.length; j++) {
      const i = selected[j],
        offset = i * 4
      const target = y(a, offset),
        trial = y(b, offset),
        e = trial - target
      spatial += Math.abs(e)
      signed += e
      if (frames) temporal += Math.abs(e - past[j])
      past[j] = e
      for (let k = 0; k < 2; k++) {
        const to = k === 0 ? i + 1 : i + width
        if (k === 0 ? to % width === 0 : to >= n) continue
        const ref = y(a, to * 4) - target
        const value = y(b, to * 4) - trial
        reference += Math.abs(ref)
        signal += Math.abs(value)
        difference += Math.abs(value - ref)
        pairs++
      }
    }
    error += spatial
    change += temporal
    frames++
    return {
      absolute: spatial / selected.length,
      change: frames > 1 ? temporal / selected.length : null,
    }
  }
  function result() {
    const count = frames * selected.length
    return {
      frames,
      pixels: selected.length,
      absolute: count ? error / count : null,
      bias: count ? signed / count : null,
      change: frames > 1 ? change / ((frames - 1) * selected.length) : null,
      contrast: reference > 0 ? signal / reference : null,
      gradient: pairs ? difference / pairs : null,
    }
  }
  return { push, result }
}
