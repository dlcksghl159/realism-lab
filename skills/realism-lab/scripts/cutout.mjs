/**
 * Area calibration for an 8-bit, linear cutout mask. Assumes clamp-to-edge,
 * bilinear sampling and a fixed >= cut / 255 test. No dependencies.
 * The two-segment curve preserves black, white and rank, up to rounding.
 */
function check(data, w, h, cut, sub) {
  if (
    !Number.isSafeInteger(w) ||
    !Number.isSafeInteger(h) ||
    w <= 0 ||
    h <= 0 ||
    !(data instanceof Uint8Array) ||
    data.length !== w * h
  )
    throw new RangeError('Expected one byte per texel')
  if (!Number.isInteger(cut) || cut < 1 || cut > 254) throw new RangeError('cut must be 1..254')
  if (!Number.isInteger(sub) || sub < 1 || sub > 16) throw new RangeError('sub must be 1..16')
}

function axis(size, sub) {
  const a = new Uint32Array(size * sub),
    b = new Uint32Array(a.length),
    f = new Float64Array(a.length)
  for (let i = 0; i < a.length; i++) {
    const x = (i + 0.5) / sub - 0.5,
      l = Math.floor(x)
    a[i] = Math.max(l, 0)
    b[i] = Math.min(l + 1, size - 1)
    f[i] = x - l
  }
  return { a, b, f }
}

function sampler(w, h, cut, sub) {
  const u = axis(w, sub),
    v = axis(h, sub)
  return (data) => {
    let hit = 0
    for (let j = 0; j < v.a.length; j++) {
      const y = v.a[j] * w,
        z = v.b[j] * w,
        t = v.f[j]
      for (let i = 0; i < u.a.length; i++) {
        const a = u.a[i],
          b = u.b[i],
          s = u.f[i]
        const p = data[y + a] * (1 - s) + data[y + b] * s
        const q = data[z + a] * (1 - s) + data[z + b] * s
        if (p * (1 - t) + q * t >= cut) hit++
      }
    }
    return hit / (w * h * sub * sub)
  }
}

export function coverage(data, w, h, { cut = 128, sub = 4 } = {}) {
  check(data, w, h, cut, sub)
  return sampler(w, h, cut, sub)(data)
}

function fit(raw, measure, target, cut) {
  let lo = 1,
    hi = 254,
    pivot = cut
  let best
  // The surviving area is nonincreasing in pivot. At a plateau prefer
  // a milder correction. A one-texel mip can have only two outcomes.
  while (lo <= hi) {
    const data = raw.map((x) =>
      Math.round(x <= pivot ? (x * cut) / pivot : cut + ((x - pivot) * (255 - cut)) / (255 - pivot)),
    )
    const area = measure(data)
    const error = Math.abs(area - target)
    if (
      !best ||
      error < best.error ||
      (error === best.error && Math.abs(cut - pivot) < Math.abs(cut - best.pivot))
    )
      best = { data, area, error, pivot }
    if (area === target) break
    if (area > target) lo = pivot + 1
    else hi = pivot - 1
    pivot = (lo + hi) >> 1
  }
  return best
}

// Exact area weights, including the last row and column of odd sizes.
function box(src, w, h, width, height) {
  const out = new Uint8Array(width * height)
  for (let j = 0; j < height; j++) {
    const y = j * h,
      end = y + h
    for (let i = 0; i < width; i++) {
      const x = i * w,
        stop = x + w
      let sum = 0
      for (let a = Math.floor(y / height); a * height < end; a++) {
        const wy = Math.min(end, (a + 1) * height) - Math.max(y, a * height)
        for (let b = Math.floor(x / width); b * width < stop; b++) {
          const wx = Math.min(stop, (b + 1) * width) - Math.max(x, b * width)
          sum += src[a * w + b] * wx * wy
        }
      }
      out[j * width + i] = Math.round(sum / (w * h))
    }
  }
  return out
}

/** Keep raw for the next reduction. Feeding a corrected mip back
 * into the pyramid would silently change the filters we compare. */
export function cutoutMips(mask, w, h, { cut = 128, sub = 4 } = {}) {
  check(mask, w, h, cut, sub)
  let raw = mask.slice()
  const target = sampler(w, h, cut, sub)(raw)
  const levels = [
    {
      width: w,
      height: h,
      raw,
      data: raw.slice(),
      area: target,
      unadjusted: target,
      pivot: cut,
      error: 0,
    },
  ]
  while (w > 1 || h > 1) {
    const width = Math.max(1, Math.floor(w / 2)),
      height = Math.max(1, Math.floor(h / 2))
    raw = box(raw, w, h, width, height)
    w = width
    h = height
    const sample = sampler(w, h, cut, sub)
    levels.push({ width, height, raw, unadjusted: sample(raw), ...fit(raw, sample, target, cut) })
  }
  return levels
}
